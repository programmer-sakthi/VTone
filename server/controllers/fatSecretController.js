import crypto from "crypto";
import dotenv from "dotenv";
import fetch from "node-fetch";

dotenv.config({ path: ".env.proxy" });

const FATSECRET_BASE_URL = "https://platform.fatsecret.com/rest/server.api";
const consumerKey = process.env.FATSECRET_CLIENT_ID;
const consumerSecret = process.env.FATSECRET_CLIENT_SECRET;

function generateOAuthParams() {
  return {
    oauth_consumer_key: consumerKey,
    oauth_signature_method: "HMAC-SHA1",
    oauth_timestamp: Math.floor(Date.now() / 1000).toString(),
    oauth_nonce: crypto.randomBytes(16).toString("hex"),
    oauth_version: "1.0",
  };
}

function percentEncode(str) {
  return encodeURIComponent(str).replace(
    /[!*()']/g,
    (c) => "%" + c.charCodeAt(0).toString(16).toUpperCase()
  );
}

function generateSignature(params, url, method = "GET") {
  const baseParams = Object.keys(params)
    .sort()
    .map((key) => `${percentEncode(key)}=${percentEncode(params[key])}`)
    .join("&");

  const baseString = [
    method.toUpperCase(),
    percentEncode(url),
    percentEncode(baseParams),
  ].join("&");

  const signingKey = `${percentEncode(consumerSecret)}&`; // no token secret

  const signature = crypto
    .createHmac("sha1", signingKey)
    .update(baseString)
    .digest("base64");

  return signature;
}

export const searchFoods = async (req, res) => {
  const searchQuery = req.query.q;
  if (!searchQuery) {
    return res.status(400).json({ error: "Missing search query" });
  }

  const oauthParams = generateOAuthParams();
  const apiParams = {
    method: "foods.search",
    format: "json",
    search_expression: searchQuery,
  };

  const allParams = { ...oauthParams, ...apiParams };
  const signature = generateSignature(allParams, FATSECRET_BASE_URL);
  allParams.oauth_signature = signature;

  const url = `${FATSECRET_BASE_URL}?${new URLSearchParams(
    allParams
  ).toString()}`;

  try {
    const response = await fetch(url);
    if (!response.ok) {
      const text = await response.text();
      return res
        .status(response.status)
        .json({ error: "FatSecret error", details: text });
    }
    const data = await response.json();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: "Request failed", details: err.message });
  }
};
