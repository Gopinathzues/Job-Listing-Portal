// server/routes/userRoutes.js

const express = require("express");
const router = express.Router();

// 1. UPDATE: Import ALL necessary functions from the controller
const {
  getProfile,
  updateProfile,
  downloadResume, // <--- NEW: Must be imported to avoid the 'not a function' error
} = require("../controllers/userController");

const { protect } = require("../middleware/auth"); // Your existing auth middleware
// 2. UPDATE: Use the correct, shared middleware name (uploadProfileFiles or just uploadMiddleware)
const uploadProfileFiles = require("../middleware/uploadMiddleware"); // Multer middleware handling both resume and logo

// PROFILE ROUTES (Protected)
router
  .route("/profile")
  .get(protect, getProfile)
  // The order matters: protect -> upload -> controller
  // 3. UPDATE: Use the shared middleware for handling multi-part form data
  .put(protect, uploadProfileFiles, updateProfile);

// APPLICATION/RESUME DOWNLOAD ROUTE (Protected - Employer Only access handled in controller)
// This is the route we added in the last step
router.get("/downloadResume/:applicationId", protect, downloadResume);

module.exports = router;
