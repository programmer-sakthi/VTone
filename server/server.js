import dotenv from "dotenv";
dotenv.config();
import express from "express";
import cloudinaryRoutes from "./routes/cloudinaryRoutes.js";

const app = express();
app.use(express.json());

app.use("/api/cloudinary", cloudinaryRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
