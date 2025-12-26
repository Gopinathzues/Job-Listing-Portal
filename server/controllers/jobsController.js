const Job = require("../models/Job");

// Get all jobs for the logged-in user (EMPLOYER'S OWN JOBS)
const getAllJobs = async (req, res) => {
    try {
        // Use req.user._id or req.user.id depending on your auth middleware
        const userId = req.user._id || req.user.id;
        const jobs = await Job.find({ createdBy: userId }).sort("-createdAt");
        return res.json(jobs);
    } catch (error) {
        console.error("Error fetching employer jobs:", error);
        return res.status(500).json({ message: "Failed to fetch jobs" });
    }
};

// Jobs for seeker with filters
const getAllJobsForSeeker = async (req, res) => {
    try {
        const { location, jobType, minSalary } = req.query;
        let filter = {};

        // ✅ DEFENSIVE CHECK: Ensure we don't query for the string "undefined"
        if (location && location !== "undefined" && location.trim() !== "") {
            filter.location = { $regex: location, $options: 'i' }; 
        }

        if (jobType && jobType !== "undefined" && jobType !== "All Types") {
            filter.jobType = jobType; 
        }

        if (minSalary && minSalary !== "undefined" && !isNaN(parseInt(minSalary))) {
            filter.salary = { $gte: parseInt(minSalary) }; 
        }
        
        const jobs = await Job.find(filter).sort({ createdAt: -1 });
        res.status(200).json(jobs);
    } catch (error) {
        console.error("Error fetching jobs for seeker:", error);
        res.status(400).json({ message: "Invalid query parameters" });
    }
};

// Create a new job
const createJob = async (req, res) => {
  try {
    const { position, company, location, salary, jobType, description } = req.body;

    if (!position || !company || !location || !salary || !jobType || !description) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const job = await Job.create({
      position,
      company,
      location,
      salary: parseInt(salary),
      jobType,
      description,
      createdBy: req.user._id || req.user.id,
    });

    return res.status(201).json(job);
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

// Get single, Update, and Delete remain the same but use req.user._id/id check
const getJob = async (req, res) => {
    try {
        const job = await Job.findById(req.params.id);
        if (!job) return res.status(404).json({ message: "Job not found" });
        return res.json(job);
    } catch (error) {
        return res.status(400).json({ message: "Failed to fetch job" });
    }
};

const updateJob = async (req, res) => {
    try {
        const job = await Job.findById(req.params.id);
        const userId = req.user._id || req.user.id;
        if (!job) return res.status(404).json({ message: "Job not found" });
        if (job.createdBy.toString() !== userId.toString()) {
            return res.status(401).json({ message: "Unauthorized" });
        }
        const updatedJob = await Job.findByIdAndUpdate(req.params.id, req.body, { new: true });
        return res.json(updatedJob);
    } catch (error) {
        return res.status(400).json({ message: "Failed to update job" });
    }
};

const deleteJob = async (req, res) => {
    try {
        const job = await Job.findById(req.params.id);
        const userId = req.user._id || req.user.id;
        if (!job) return res.status(404).json({ message: "Job not found" });
        if (job.createdBy.toString() !== userId.toString()) {
            return res.status(401).json({ message: "Unauthorized" });
        }
        await job.deleteOne(); 
        return res.json({ message: "Job deleted successfully" });
    } catch (error) {
        return res.status(400).json({ message: "Failed to delete job" });
    }
};

module.exports = {
    getAllJobs,
    createJob,
    getJob,
    updateJob,
    deleteJob,
    getAllJobsForSeeker,
};