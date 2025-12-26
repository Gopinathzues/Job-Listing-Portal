const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");
const userRoutes = require("./routes/userRoutes");
const authRoutes = require("./routes/authRoutes");
const jobsRoutes = require("./routes/jobsRoutes");
const applicationRoutes = require("./routes/applicationRoutes");

dotenv.config();

// ✅ 1. CREATE 'app' FIRST
const app = express();

// ✅ 2. MIDDLEWARE (Must come after initializing app)
app.use(cors());
app.use(express.json());

// Health/status endpoint
app.get("/api/status", (req, res) => {
  res.json({ message: "Server is running" });
});

// ✅ 3. ACTIVATED ROUTE MIDDLEWARE (Must come after initializing app)

// User routes
app.use("/api/users", userRoutes);

// Auth routes
app.use("/api/auth", authRoutes);

// Jobs routes
app.use("/api/jobs", jobsRoutes);

// Application routes
app.use("/api/applications", applicationRoutes);

// --- END ACTIVATED ROUTE MIDDLEWARE ---

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI;

async function startServer() {
  if (!MONGO_URI) {
    console.error("MONGO_URI is not defined in environment variables");
    process.exit(1);
  }

  try {
    await mongoose.connect(MONGO_URI);
    console.log("Connected to MongoDB");

    app.listen(PORT, () => {
      console.log(`Server listening on port ${PORT}`);
    });
  } catch (err) {
    console.error("Error connecting to MongoDB:", err);
    process.exit(1);
  }
}

startServer();