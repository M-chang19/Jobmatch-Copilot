const express = require('express');
const router = express.Router();
const Review = require('./models/Review');
const Application = require('./models/Application'); // adjust path to your existing Application model
const requireAuth = require('./middleware/requireAuth'); // adjust path

router.post('/companies/:id/reviews', requireAuth, async (req, res) => {
    try {
        const companyId = req.params.id;
        const { rating, title, body, pros, cons, employmentStatus } = req.body;

        if (!rating || rating < 1 || rating > 5) {
            return res.status(400).json({ error: 'rating must be between 1 and 5' });
        }
        if (!employmentStatus) {
            return res.status(400).json({ error: 'employmentStatus is required' });
        }

        const hasApplied = await Application.exists({
            user: req.user._id,
            company: companyId,
        });

        const review = await Review.create({
            company: companyId,
            user: req.user._id,
            rating,
            title,
            body,
            pros,
            cons,
            employmentStatus,
            isVerifiedApplicant: !!hasApplied,
            status: 'pending', // route through moderation before publishing
        });

        res.status(201).json({ message: 'Review submitted for moderation', review });
    } catch (err) {
        if (err.code === 11000) {
            return res.status(409).json({ error: 'You already reviewed this company' });
        }
        console.error('POST /reviews failed:', err);
        res.status(500).json({ error: 'Failed to submit review' });
    }
});

router.get('/companies/:id/reviews', async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;

        const reviews = await Review.find({ company: req.params.id, status: 'published' })
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(limit)
            .populate('user', 'name') // adjust to whatever public fields you want shown
            .lean();

        const total = await Review.countDocuments({ company: req.params.id, status: 'published' });

        res.json({ reviews, total, page, pages: Math.ceil(total / limit) });
    } catch (err) {
        console.error('GET /reviews failed:', err);
        res.status(500).json({ error: 'Failed to load reviews' });
    }
});

router.get('/companies/:id/rating-summary', async (req, res) => {
    try {
        const summary = await Review.aggregate([
            { $match: { company: new (require('mongoose').Types.ObjectId)(req.params.id), status: 'published' } },
            {
                $group: {
                    _id: null,
                    average: { $avg: '$rating' },
                    count: { $sum: 1 },
                    distribution: { $push: '$rating' },
                },
            },
        ]);

        if (!summary.length) {
            return res.json({ average: 0, count: 0, distribution: [0, 0, 0, 0, 0] });
        }

        const buckets = [0, 0, 0, 0, 0]; // index 0 = 1-star ... index 4 = 5-star
        summary[0].distribution.forEach((r) => buckets[r - 1]++);

        res.json({
            average: Math.round(summary[0].average * 10) / 10,
            count: summary[0].count,
            distribution: buckets,
        });
    } catch (err) {
        console.error('GET /rating-summary failed:', err);
        res.status(500).json({ error: 'Failed to load rating summary' });
    }
});

module.exports = router;