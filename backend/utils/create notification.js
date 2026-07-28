const Notification = require('../models/Notification');

/**
 * Create a notification for a user. Call this from other routes
 * whenever something notification-worthy happens, e.g.:
 *
 *   await createNotification({
 *     user: req.user.id,
 *     type: 'application',
 *     text: `You applied to ${job.title}`,
 *     sub: job.company,
 *     link: `/jobs/${job._id}`,
 *   });
 */
async function createNotification({ user, type, text, sub, link }) {
    return Notification.create({ user, type, text, sub, link });
}

module.exports = { createNotification };