import dotenv from "dotenv";
import express from "express";
import os from "os";
import cloudinaryRoutes from "./routes/cloudinaryRoutes.js";
import fatSecretRoutes from "./routes/fatSecretRoutes.js";
dotenv.config();

const app = express();
app.use(express.json());

// Add a test endpoint
app.get("/", (req, res) => {
  res.json({ message: "Server is running!" });
});

app.use("/api/cloudinary", cloudinaryRoutes);
app.use("/api/fatsecret", fatSecretRoutes);

const PORT = process.env.PORT || 5000;

// Get all network interfaces
const networkInterfaces = os.networkInterfaces();
console.log("Available network interfaces:");
Object.keys(networkInterfaces).forEach((interfaceName) => {
  const addresses = networkInterfaces[interfaceName];
  addresses.forEach((addr) => {
    if (addr.family === "IPv4") {
      console.log(`${interfaceName}: ${addr.address}`);
    }
  });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on port ${PORT}`);
  console.log("Server is listening on all network interfaces");
});
