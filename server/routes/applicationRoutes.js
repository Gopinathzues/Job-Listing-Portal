const express = require("express");
const router = express.Router();
const {
  applyToJob,
  applyForJob,
  getApplicationsForSeeker,
  withdrawApplication,
  getApplicationsForEmployer,
  updateApplicationStatus,
} = require("../controllers/applicationController");

const { protect } = require("../middleware/auth");

router.post('/:jobId', protect, applyToJob);
// Job seeker
router.post("/:jobId", protect, applyForJob);

router.get("/me", protect, getApplicationsForSeeker);

router.delete("/:applicationId", protect, withdrawApplication);

// Employer – note: no :id, uses req.user.id
router.get("/employer/:employerId", protect, getApplicationsForEmployer);

// Status update
router.put("/:applicationId/status", protect, updateApplicationStatus);

module.exports = router;
