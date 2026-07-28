const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
    {
        company: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true },
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
        rating: { type: Number, min: 1, max: 5, required: true },
        title: { type: String, trim: true, maxlength: 120 },
        body: { type: String, trim: true, maxlength: 3000 },
        pros: { type: String, trim: true, maxlength: 1000 },
        cons: { type: String, trim: true, maxlength: 1000 },
        employmentStatus: {
            type: String,
            enum: ['current', 'former', 'interviewed'],
            required: true,
        },
        isVerifiedApplicant: { type: Boolean, default: false },
        status: {
            type: String,
            enum: ['pending', 'published', 'flagged', 'removed'],
            default: 'pending',
        },
        helpfulCount: { type: Number, default: 0 },
    },
    { timestamps: true }
);

// One review per user per company
reviewSchema.index({ company: 1, user: 1 }, { unique: true });
reviewSchema.index({ company: 1, status: 1 });

module.exports = mongoose.model('Review', reviewSchema);