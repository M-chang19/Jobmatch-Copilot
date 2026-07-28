import express from 'express';
import { getDB } from '../db.js';

const router = express.Router();

// Get all jobs
router.get('/', async (req, res) => {
    try {
        const db = getDB();
        const jobs = await db.all('SELECT * FROM jobs ORDER BY id DESC');
        res.json(jobs);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get single job
router.get('/:id', async (req, res) => {
    try {
        const db = getDB();
        const job = await db.get('SELECT * FROM jobs WHERE id = ?', [req.params.id]);
        if (!job) {
            return res.status(404).json({ error: 'Job not found' });
        }
        res.json(job);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Create job (admin only)
router.post('/', async (req, res) => {
    try {
        const { title, company, location, type, level, salary, description } = req.body;
        const db = getDB();

        const result = await db.run(
            'INSERT INTO jobs (title, company, location, type, level, salary, description) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [title, company, location, type, level, salary, description]
        );

        res.json({ id: result.lastID, ...req.body });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Report listing
router.post('/:id/report', async (req, res) => {
    try {
        const { reason, details } = req.body;
        const db = getDB();

        const result = await db.run(
            'INSERT INTO reports (job_id, reason, details) VALUES (?, ?, ?)',
            [req.params.id, reason, details]
        );

        res.json({ message: 'Report submitted successfully', reportId: result.lastID });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

export default router;

