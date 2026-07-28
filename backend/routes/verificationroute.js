const express = require('express');
const router = express.Router();
const Company = require('./models/Company'); // adjust path to your existing Company model

const requireAuth = require('./middleware/requireAuth');       // adjust path
const requireAdmin = require('./middleware/requireAdmin');     // adjust path
const requiresSignup = require('./middleware/requireSignup')
router.post('/companies/:id/verify-request', requireAuth, async (req, res) => {
    try {
        const { method, documentUrl } = req.body;
        const company = await Company.findById(req.params.id);
        if (!company) return res.status(404).json({ error: 'Company not found' });

        if (method === 'domain_email') {
            // Simple auto-verify path: check requester's email domain matches company website domain
            const userEmailDomain = req.user.email.split('@')[1];
            const companyDomain = (company.website || '')
                .replace(/^https?:\/\//, '')
                .replace(/^www\./, '')
                .split('/')[0];

            if (userEmailDomain && companyDomain && userEmailDomain === companyDomain) {
                company.verification = {
                    status: 'verified',
                    method: 'domain_email',
                    submittedAt: new Date(),
                    verifiedAt: new Date(),
                };
                await company.save();
                return res.json({ message: 'Verified automatically via company email domain', company });
            }

            return res.status(400).json({ error: 'Email domain does not match company website' });
        }

        if (method === 'business_doc') {
            if (!documentUrl) return res.status(400).json({ error: 'documentUrl is required' });
            company.verification = {
                status: 'pending',
                method: 'business_doc',
                documentUrl,
                submittedAt: new Date(),
            };
            await company.save();
            return res.json({ message: 'Submitted for manual review', company });
        }

        return res.status(400).json({ error: 'Invalid verification method' });
    } catch (err) {
        console.error('POST /verify-request failed:', err);
        res.status(500).json({ error: 'Failed to submit verification request' });
    }
});

router.get('/admin/verifications/pending', requireAdmin, async (req, res) => {
    try {
        const pending = await Company.find({ 'verification.status': 'pending' }).lean();
        res.json(pending);
    } catch (err) {
        console.error('GET /verifications/pending failed:', err);
        res.status(500).json({ error: 'Failed to load pending verifications' });
    }
});

router.patch('/admin/verifications/:id', requireAdmin, async (req, res) => {
    try {
        const { decision, rejectionReason } = req.body;
        if (!['verified', 'rejected'].includes(decision)) {
            return res.status(400).json({ error: 'decision must be verified or rejected' });
        }

        const company = await Company.findById(req.params.id);
        if (!company) return res.status(404).json({ error: 'Company not found' });

        company.verification.status = decision;
        company.verification.reviewedBy = req.user._id;
        if (decision === 'verified') company.verification.verifiedAt = new Date();
        if (decision === 'rejected') company.verification.rejectionReason = rejectionReason;

        await company.save();
        res.json({ message: `Company ${decision}`, company });
    } catch (err) {
        console.error('PATCH /verifications/:id failed:', err);
        res.status(500).json({ error: 'Failed to update verification' });
    }
});

module.exports = router;