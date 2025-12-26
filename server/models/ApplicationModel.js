// server/models/ApplicationModel.js

const mongoose = require('mongoose');

const applicationSchema = mongoose.Schema(
    {
        // Reference to the Job Seeker (the user who applied)
        applicant: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true, // Must be supplied
        },
        // Reference to the Job listing they applied for
        job: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Job',
            required: true, // Must be supplied
        },
        // Status of the application, managed by the employer
        status: {
            type: String,
            // REQUIRED: true is removed because DEFAULT is set
            enum: ['pending', 'reviewed', 'interview', 'rejected', 'hired'],
            default: 'pending', 
        },
        // Future use: Could hold a short cover letter or resume link
        coverLetter: {
            type: String,
            default: 'N/A', // Default is fine, no action needed here
        },
    },
    {
        timestamps: true, // Adds createdAt and updatedAt fields
    }
);

const Application = mongoose.model('Application', applicationSchema);

module.exports = Application;