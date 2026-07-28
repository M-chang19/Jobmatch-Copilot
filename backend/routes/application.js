const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema(
    {
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
        jobId: { type: String, required: true },
        title: { type: String, required: true },
        company: { type: String, required: true },
        location: { type: String },
        status: {
            type: String,
            enum: ['Applied', 'Interviewing', 'Offer', 'Rejected'],
            default: 'Applied',
        },
    },
    { timestamps: true } // gives us createdAt (appliedAt) and updatedAt for free
);

// Prevent the same user from applying to the same job twice
applicationSchema.index({ user: 1, jobId: 1 }, { unique: true });

module.exports = mongoose.model('Application', applicationSchema);