// server/controllers/userController.js

const User = require('../models/User'); 
const Application = require('../models/ApplicationModel'); 
const path = require('path'); 
const fs = require('fs'); 

// @desc    Get current user profile (for editing)
// @route   GET /api/users/profile
// @access  Private
const getProfile = (req, res) => {
    // The req.user object is already populated by your 'auth' middleware
    res.status(200).json({
        id: req.user.id,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role,
        location: req.user.location,
        resumePath: req.user.resumePath || null,
        logoPath: req.user.logoPath || null,
    });
};

// @desc    Update user profile and optionally upload files
// @route   PUT /api/users/profile
// @access  Private
const updateProfile = async (req, res) => {
    const user = await User.findById(req.user.id);

    if (user) {
        // 1. Handle Resume upload (for seekers) + DELETE OLD FILE
        if (req.files && req.files.resume && req.files.resume[0]) {
            if (user.resumePath) {
                const oldPath = path.resolve(user.resumePath);
                if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
            }
            user.resumePath = req.files.resume[0].path; 
        }

        // 2. Handle Logo upload (for employers) + DELETE OLD FILE
        if (req.files && req.files.logo && req.files.logo[0]) {
            if (user.logoPath) {
                const oldPath = path.resolve(user.logoPath);
                if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
            }
            user.logoPath = req.files.logo[0].path; 
        }
        
        // 3. Handle form data (non-file fields)
        user.name = req.body.name || user.name;
        user.email = req.body.email || user.email; 
        user.location = req.body.location || user.location;

        // 4. Handle password change (triggers the Mongoose pre('save') hashing hook)
        if (req.body.password) {
            user.password = req.body.password; 
        }
        
        const updatedUser = await user.save();

        res.json({
            id: updatedUser.id,
            name: updatedUser.name,
            email: updatedUser.email,
            resumePath: updatedUser.resumePath,
            logoPath: updatedUser.logoPath, 
            location: updatedUser.location,
            message: 'Profile updated successfully!',
        });
    } else {
        res.status(404).json({ message: 'User not found' });
    }
};

// @desc    Download the resume file for a given application ID
// @route   GET /api/users/download-resume/:applicationId
// @access  Private (Employer Only)
const downloadResume = async (req, res) => {
    try {
        const { applicationId } = req.params;
        const employerId = req.user.id;

        // 1. Find the application and populate related data
        const application = await Application.findById(applicationId)
            .populate({ path: 'job', select: 'createdBy' })
            .populate({ path: 'seeker', select: 'name resumePath' });

        if (!application) {
            return res.status(404).json({ message: 'Application not found' });
        }
        
        // 2. Security Check: Verify the logged-in user (Employer) owns the job 
        if (!application.job || application.job.createdBy.toString() !== employerId) {
            return res.status(401).json({ message: 'Unauthorized: You do not own this job.' });
        }

        // 3. Get the seeker's resume path
        const seeker = application.seeker;

        if (!seeker || !seeker.resumePath) {
            return res.status(404).json({ message: 'Seeker or resume not found for this application.' });
        }

        const filePath = path.resolve(seeker.resumePath);

        // 4. Check if the file exists on the server
        if (!fs.existsSync(filePath)) {
            return res.status(404).json({ message: 'Resume file not found on server.' });
        }

        // 5. Stream the file back to the client securely
        const filename = `${seeker.name.replace(/\s/g, '_')}_Resume${path.extname(filePath)}`;
        res.download(filePath, filename, (err) => {
             if (err) {
                 console.error("File stream error:", err);
                 if (!res.headersSent) {
                    res.status(500).json({ message: 'Failed to stream file.' });
                 }
             }
        });

    } catch (error) {
        console.error('Error downloading resume:', error);
        res.status(500).json({ message: 'Failed to download resume due to server error.' });
    }
};

module.exports = {
    getProfile,
    updateProfile,
    downloadResume,
};