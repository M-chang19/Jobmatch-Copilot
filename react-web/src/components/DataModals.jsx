const companySchema = new mongoose.Schema({
    verification: {
        status: { type: String, enum: ['unverified', 'pending', 'verified', 'rejected'], default: 'unverified' },
        method: { type: String, enum: ['domain_email', 'business_doc', 'manual_admin'] },
        documentUrl: String,
        verifiedAt: Date,
        reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' }
    }
});
const Company = mongoose.model('Company', companySchema);
const reviewSchema = new mongoose.Schema({
    company: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    rating: { type: Number, min: 1, max: 5, required: true },
    title: String,
    body: String,
    pros: String,
    cons: String,
    employmentStatus: { type: String, enum: ['current', 'former', 'interviewed'] },
    isVerifiedApplicant: { type: Boolean, default: false },
    status: { type: String, enum: ['pending', 'published', 'flagged', 'removed'], default: 'pending' },
    createdAt: { type: Date, default: Date.now }
});
const summary = await Review.aggregate([
    { $match: { company: companyId, status: 'published' } },
    { $group: { _id: null, avg: { $avg: '$rating' }, count: { $sum: 1 } } }
]);
const reportSchema = new mongoose.Schema({
    targetType: { type: String, enum: ['job', 'company', 'review'] },
    targetId: { type: mongoose.Schema.Types.ObjectId, required: true },
    reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    reason: { type: String, enum: ['fake_job', 'scam', 'spam', 'inappropriate', 'duplicate', 'other'] },
    details: String,
    status: { type: String, enum: ['open', 'reviewed', 'dismissed', 'action_taken'], default: 'open' },
    createdAt: { type: Date, default: Date.now }
});