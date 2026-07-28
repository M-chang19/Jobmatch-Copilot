const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema(
    {
        targetType: { type: String, enum: ['job', 'company', 'review'], required: true },
        targetId: { type: mongoose.Schema.Types.ObjectId, required: true },
        reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
        reason: {
            type: String,
            enum: ['fake_job', 'scam', 'spam', 'inappropriate', 'duplicate', 'other'],
            required: true,
        },
        details: { type: String, trim: true, maxlength: 1000 },
        status: {
            type: String,
            enum: ['open', 'reviewed', 'dismissed', 'action_taken'],
            default: 'open',
        },
        reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
        reviewedAt: Date,
    },
    { timestamps: true }
);

reportSchema.index({ targetType: 1, targetId: 1 });
reportSchema.index({ status: 1 });

module.exports = mongoose.model('Report', reportSchema);