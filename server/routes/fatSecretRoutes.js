import express from "express";
import { searchFoods } from "../controllers/fatSecretController.js";

const router = express.Router();

// Search endpoint
router.get("/search", searchFoods);

// Test endpoint
router.get("/test", (req, res) => {
  res.send("FatSecret route is working!");
});

export default router;
