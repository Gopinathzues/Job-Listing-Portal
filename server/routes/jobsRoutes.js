const express = require('express');
const router = express.Router();
const { 
    getAllJobs, 
    createJob, 
    getJob, 
    updateJob, 
    deleteJob, 
    getAllJobsForSeeker 
} = require('../controllers/jobsController');
const { protect } = require('../middleware/auth');

// --- 1. STATIC ROUTES (Must come first) ---

// Matches Dashboard.jsx fetch: http://localhost:5000/api/jobs/all
router.get('/all', protect, getAllJobsForSeeker);

// Matches Employer fetch: http://localhost:5000/api/jobs/myjobs
router.get('/myjobs', protect, getAllJobs);

// Create a job
router.post('/', protect, createJob);


// --- 2. DYNAMIC ROUTES (Must come last) ---

router.route('/:id')
    .get(getJob) // Public or protected view of a single job
    .put(protect, updateJob)
    .delete(protect, deleteJob);

module.exports = router;