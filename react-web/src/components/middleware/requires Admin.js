// middleware/requireAdmin.js
//
// Must run AFTER requireAuth — it relies on req.user already being set
// (e.g. requireAuth decodes the JWT and does req.user = { id, role, ... }).
//
// Usage in a route:
//   router.delete('/api/jobs/:id', requireAuth, requireAdmin, jobController.deleteJob);

module.exports = function requireAdmin(req, res, next) {
    if (!req.user) {
        return res.status(401).json({ message: 'Not authenticated' });
    }

    if (req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Admin access required' });
    }

    next();
};