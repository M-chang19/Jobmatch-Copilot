const express = require('express');
const router = express.Router();
const Category = require('./models/Category');
const Job = require('./models/Job'); // adjust path to your existing Job model


router.get('/categories', async (req, res) => {
    try {
        const categories = await Category.find({ parent: null }).sort({ name: 1 }).lean();
        res.json(categories);
    } catch (err) {
        console.error('GET /categories failed:', err);
        res.status(500).json({ error: 'Failed to load categories' });
    }
});

router.get('/categories/:slug/jobs', async (req, res) => {
    try {
        const { slug } = req.params;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;

        const category = await Category.findOne({ slug });
        if (!category) return res.status(404).json({ error: 'Category not found' });

        const jobs = await Job.find({ category: category._id })
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(limit)
            .lean();

        const total = await Job.countDocuments({ category: category._id });

        res.json({ category, jobs, total, page, pages: Math.ceil(total / limit) });
    } catch (err) {
        console.error('GET /categories/:slug/jobs failed:', err);
        res.status(500).json({ error: 'Failed to load jobs for category' });
    }
});

async function recalculateJobCount(categoryId) {
    const count = await Job.countDocuments({ category: categoryId });
    await Category.findByIdAndUpdate(categoryId, { jobCount: count });
}

module.exports = router;
module.exports.recalculateJobCount = recalculateJobCount;