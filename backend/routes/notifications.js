import express from 'express';
import { getDB } from '../db.js';

const router = express.Router();

// Get all notifications
router.get('/', async (req, res) => {
    try {
        const db = getDB();
        const notifications = await db.all('SELECT *, id as _id, created_at as createdAt FROM notifications ORDER BY id DESC');
        res.json(notifications.map(n => ({ ...n, read: Boolean(n.read) })));
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Mark all read
router.patch('/read-all', async (req, res) => {
    try {
        const db = getDB();
        await db.run('UPDATE notifications SET read = 1');
        res.json({ message: 'All marked read' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Toggle read state for single notification
router.patch('/:id/read', async (req, res) => {
    try {
        const { read } = req.body;
        const db = getDB();
        await db.run('UPDATE notifications SET read = ? WHERE id = ?', [read ? 1 : 0, req.params.id]);
        res.json({ message: 'Read status updated' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Delete single notification
router.delete('/:id', async (req, res) => {
    try {
        const db = getDB();
        await db.run('DELETE FROM notifications WHERE id = ?', [req.params.id]);
        res.json({ message: 'Notification deleted' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Delete all notifications
router.delete('/', async (req, res) => {
    try {
        const db = getDB();
        await db.run('DELETE FROM notifications');
        res.json({ message: 'All notifications cleared' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

export default router;
