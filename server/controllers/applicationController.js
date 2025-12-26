const asyncHandler = require("express-async-handler");
const Application = require("../models/ApplicationModel");
const Job = require("../models/Job");
const User = require("../models/User");

// @desc    Apply for a job
// @route   POST /api/applications/:jobId
// @access  Private (Job Seeker only)
const applyToJob = async (req, res) => {
    try {
        const jobId = req.params.jobId;
        const seekerId = req.user.id;

        // 1. Check if job exists
        const job = await Job.findById(jobId);
        if (!job) {
            return res.status(404).json({ message: "Job mission not found." });
        }

        // 2. Prevent Employers from applying to jobs
        if (req.user.role !== 'seeker') {
            return res.status(401).json({ message: "Only professional seekers can deploy applications." });
        }

        // 3. Check for existing application (Prevent duplicates)
        const alreadyApplied = await Application.findOne({
            job: jobId,
            seeker: seekerId
        });

        if (alreadyApplied) {
            return res.status(400).json({ message: "You have already deployed a resume for this mission." });
        }

        // 4. Create the application
        const application = await Application.create({
            job: jobId,
            seeker: seekerId,
            status: 'pending' // Default status
        });

        res.status(201).json({
            message: "Application Deployed Successfully!",
            application
        });
    } catch (error) {
        res.status(500).json({ message: "System error during deployment." });
    }
};
const applyForJob = asyncHandler(async (req, res) => {
  if (req.user.role.toLowerCase() !== "jobseeker") {
    res.status(403);
    throw new Error("Only job seekers can apply for jobs.");
  }

  const jobId = req.params.jobId;
  const applicantId = req.user.id;

  const job = await Job.findById(jobId);
  if (!job) {
    res.status(404);
    throw new Error("Job not found.");
  }

  const existingApplication = await Application.findOne({
    applicant: applicantId,
    job: jobId,
  });

  if (existingApplication) {
    res.status(400);
    throw new Error("You have already applied for this job.");
  }

  const application = await Application.create({
    applicant: applicantId,
    job: jobId,
  });

  res.status(201).json({
    message: "Application submitted successfully!",
    application,
  });
});

// @desc    Get all applications submitted by the logged-in seeker
// @route   GET /api/applications/me
// @access  Private (Job Seeker only)
const getApplicationsForSeeker = asyncHandler(async (req, res) => {
  // ✅ Allow both "seeker" and "jobseeker" to be safe
  const userRole = req.user.role.toLowerCase();
  
  if (req.user.role.toLowerCase() !== "seeker") { 
    res.status(403);
    throw new Error("Only job seekers can view their applications.");
  }

  const applications = await Application.find({
    applicant: req.user.id,
  }).populate("job", "position company jobType");

  res.status(200).json(applications);
});

// @desc    Withdraw/Delete an application
// @route   DELETE /api/applications/:applicationId
// @access  Private (Job Seeker only)
const withdrawApplication = asyncHandler(async (req, res) => {
  if (req.user.role.toLowerCase() !== "seeker") {
  res.status(403);
  throw new Error("Only job seekers can apply for jobs.");
}

  const application = await Application.findById(req.params.applicationId);

  if (!application) {
    res.status(404);
    throw new Error("Application not found.");
  }

  if (application.applicant.toString() !== req.user.id) {
    res.status(401);
    throw new Error("Not authorized to withdraw this application.");
  }

  await application.deleteOne();

  res.status(200).json({ message: "Application withdrawn successfully!" });
});

// @desc    Get all applications for jobs posted by the employer
// @route   GET /api/applications/employer
// @access  Private (Employer only)
const getEmployerApplications = async (req, res) => {
    try {
        const employerId = req.user.id;

        // 1. Find jobs created by this employer
        const jobs = await Job.find({ employer: employerId });
        const jobIds = jobs.map(job => job._id);

        // 2. Find applications for those jobs and populate seeker/job details
        const applications = await Application.find({ job: { $in: jobIds } })
            .populate('seeker', 'name email resumePath location')
            .populate('job', 'position');

        res.status(200).json(applications);
    } catch (error) {
        res.status(500).json({ message: "Failed to retrieve applications." });
    }
};
const getApplicationsForEmployer = asyncHandler(async (req, res) => {
  if (req.user.role.toLowerCase() !== "employer") {
    res.status(403);
    throw new Error("Only employers can view job applications.");
  }

  // Jobs posted by this employer; adjust field if your Job model uses createdBy instead of user
  const employerJobs = await Job.find({ user: req.user.id }).select("_id");
  const jobIds = employerJobs.map((job) => job._id);

  if (jobIds.length === 0) {
    return res.status(200).json([]);
  }

  const applications = await Application.find({ job: { $in: jobIds } })
    .populate({
      path: "job",
      select: "position company jobType",
    })
    .populate({
      path: "applicant",
      select: "email role",
    })
    .sort({ createdAt: -1 });

  res.status(200).json(applications);
});

// @desc    Update application status
// @route   PUT /api/applications/:applicationId/status
// @access  Private (Employer only)
const updateApplicationStatus = asyncHandler(async (req, res) => {
  if (req.user.role.toLowerCase() !== "employer") {
    res.status(403);
    throw new Error("Only employers can update application status.");
  }

  const { status } = req.body;
  const applicationId = req.params.applicationId;

  const application = await Application.findById(applicationId).populate(
    "job",
    "user"
  );

  if (!application) {
    res.status(404);
    throw new Error("Application not found.");
  }

  if (application.job.user.toString() !== req.user.id) {
    res.status(401);
    throw new Error("Not authorized to manage this application.");
  }

  const allowedStatuses = ["reviewed", "interview", "rejected", "hired"];
  const newStatus = status ? status.toLowerCase() : null;

  if (!newStatus || !allowedStatuses.includes(newStatus)) {
    res.status(400);
    throw new Error(
      `Invalid status provided. Must be one of: ${allowedStatuses.join(", ")}`
    );
  }

  application.status = newStatus;
  await application.save();

  res.status(200).json({
    message: `Application status updated to ${newStatus}.`,
    application,
  });
});

module.exports = {
  applyToJob,
  applyForJob,
  getApplicationsForSeeker,
  withdrawApplication,
  getEmployerApplications,
  getApplicationsForEmployer,
  updateApplicationStatus,
};
