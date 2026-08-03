import express from 'express';

const router = express.Router();

// Simple in-memory rate limiter per IP for the chatbot endpoint
const rateMap = new Map();
const RATE_WINDOW_MS = parseInt(process.env.CHATBOT_RATE_LIMIT_WINDOW_MS || '60000', 10);
const RATE_MAX = parseInt(process.env.CHATBOT_RATE_LIMIT_MAX || '60', 10);

function getBotReply(message) {
    const text = message.toLowerCase();

    if (text.includes('resume') || text.includes('cv')) {
        return 'A strong resume should be tailored to the role, include measurable results, and keep the layout simple. If you share a job title, I can help you tailor your resume for it.';
    }

    if (text.includes('job') || text.includes('apply') || text.includes('application')) {
        return 'Track each application in your dashboard, customize your cover letter, and follow up within a week of applying to improve your chances.';
    }

    if (text.includes('feature') || text.includes('offer') || text.includes('platform')) {
        return 'JobMatch Copilot helps users discover jobs, manage applications, set alerts, review companies, and build resumes or cover letters.';
    }

    if (text.includes('alert') || text.includes('notification')) {
        return 'Set job alerts with the keywords and location you care about so you receive fresh opportunities automatically.';
    }

    if (text.includes('company') || text.includes('review')) {
        return 'Company reviews and trust signals can help you avoid risky employers and focus on better-fit opportunities.';
    }

    if (text.includes('hello') || text.includes('hi')) {
        return 'Hello! I can guide you through job discovery, applications, resumes, and platform features.';
    }

    return 'I can help with resume advice, job search strategy, applications, and platform features. What would you like help with?';
}

async function callOpenAI(message) {
    const key = process.env.OPENAI_API_KEY;
    if (!key) throw new Error('OpenAI API key not configured');

    const payload = {
        model: 'gpt-4o-mini',
        messages: [{ role: 'user', content: message }],
        max_tokens: 600,
        temperature: 0.6,
    };

    const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${key}`,
        },
        body: JSON.stringify(payload),
    });

    if (!res.ok) {
        const txt = await res.text().catch(() => '');
        throw new Error(`OpenAI error: ${res.status} ${txt}`);
    }

    const data = await res.json();
    const reply = data?.choices?.[0]?.message?.content;
    return reply || null;
}

router.post('/message', async (req, res) => {
    const { message } = req.body || {};

    if (!message || typeof message !== 'string' || !message.trim()) {
        return res.status(400).json({ error: 'A message is required.' });
    }

    // Rate limiting by IP
    try {
        const ip = req.ip || req.connection.remoteAddress || 'unknown';
        const now = Date.now();
        const entry = rateMap.get(ip) || { count: 0, start: now };
        if (now - entry.start > RATE_WINDOW_MS) {
            entry.count = 0;
            entry.start = now;
        }
        entry.count += 1;
        rateMap.set(ip, entry);
        if (entry.count > RATE_MAX) {
            const retryAfter = Math.ceil((RATE_WINDOW_MS - (now - entry.start)) / 1000);
            res.set('Retry-After', String(retryAfter));
            return res.status(429).json({ error: 'Rate limit exceeded. Try again later.' });
        }
    } catch (err) {
        // don't block on limiter errors
        console.warn('Rate limiter error:', err.message || err);
    }

    // If OpenAI key is configured and validated, try proxying the message for a smarter reply.
    const openaiEnabled = process.env.OPENAI_API_KEY && process.env.OPENAI_VALID !== 'false';
    if (openaiEnabled) {
        try {
            const reply = await callOpenAI(message);
            if (reply) return res.json({ reply: reply.trim() });
        } catch (err) {
            console.error('OpenAI proxy failed:', err.message);
            // fall back to canned reply
        }
    }

    // Fallback to deterministic replies when no LLM available or on error
    res.json({ reply: getBotReply(message) });
});

export default router;
