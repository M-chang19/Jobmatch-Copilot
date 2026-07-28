import express from 'express';
import { getDB } from '../db.js';

const router = express.Router();

// Get job alerts
router.get('/', async (req, res) => {
    try {
        const db = getDB();
        const alerts = await db.all('SELECT *, id as _id FROM job_alerts ORDER BY id DESC');
        res.json(alerts);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Create job alert
router.post('/', async (req, res) => {
    try {
        const { title, location } = req.body;
        const db = getDB();
        const result = await db.run(
            'INSERT INTO job_alerts (title, location) VALUES (?, ?)',
            [title, location]
        );
        const newAlert = await db.get('SELECT *, id as _id FROM job_alerts WHERE id = ?', [result.lastID]);
        res.json(newAlert);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Delete job alert
router.delete('/:id', async (req, res) => {
    try {
        const db = getDB();
        await db.run('DELETE FROM job_alerts WHERE id = ?', [req.params.id]);
        res.json({ message: 'Job alert removed' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

export default router;
