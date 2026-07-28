import express from 'express';
import { getDB } from '../db.js';

const router = express.Router();

// Get company verification status
router.get('/:name/verification', async (req, res) => {
    try {
        const db = getDB();
        const row = await db.get('SELECT * FROM company_verifications WHERE company = ?', [req.params.name]);
        if (!row) {
            return res.json({ company: req.params.name, verified: true }); // Default to verified if not listed
        }
        res.json({ company: row.company, verified: row.status === 'verified' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get company reviews
router.get('/:name/reviews', async (req, res) => {
    try {
        const db = getDB();
        const reviews = await db.all('SELECT *, id as _id FROM company_reviews WHERE company = ? ORDER BY id DESC', [req.params.name]);
        res.json(reviews);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Submit company review
router.post('/:name/reviews', async (req, res) => {
    try {
        const { rating, text } = req.body;
        const db = getDB();

        const result = await db.run(
            'INSERT INTO company_reviews (company, rating, text) VALUES (?, ?, ?)',
            [req.params.name, rating, text]
        );

        res.json({ id: result.lastID, company: req.params.name, rating, text });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

export default router;
