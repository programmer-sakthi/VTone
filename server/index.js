import express from "express";
import cors from "cors";
import cloudinaryRoutes from "./routes/cloudinaryRoutes.js";

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Mount the cloudinary routes under /api
app.use("/api/cloudinary", cloudinaryRoutes);

// Test route
app.get("/api/test", (req, res) => {
  res.json({ message: "Server is running!" });
});

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
}); 