import express from 'express';
import { getDB } from '../db.js';

const router = express.Router();

// Get applications
router.get('/', async (req, res) => {
    try {
        const db = getDB();
        const apps = await db.all('SELECT *, id as _id FROM applications ORDER BY id DESC');
        res.json(apps);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Create application
router.post('/', async (req, res) => {
    try {
        const { jobId, title, company, location } = req.body;
        const db = getDB();

        const result = await db.run(
            'INSERT INTO applications (job_id, title, company, location) VALUES (?, ?, ?, ?)',
            [jobId, title, company, location]
        );

        const newApp = await db.get('SELECT *, id as _id FROM applications WHERE id = ?', [result.lastID]);
        res.json(newApp);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Update application status
router.patch('/:id', async (req, res) => {
    try {
        const { status } = req.body;
        const db = getDB();

        await db.run('UPDATE applications SET status = ? WHERE id = ?', [status, req.params.id]);
        res.json({ message: 'Status updated' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Delete application
router.delete('/:id', async (req, res) => {
    try {
        const db = getDB();
        await db.run('DELETE FROM applications WHERE id = ?', [req.params.id]);
        res.json({ message: 'Application removed' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

export default router;
