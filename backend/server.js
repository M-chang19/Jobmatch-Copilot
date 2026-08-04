import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { initDB } from './db.js';
import authRoutes from './routes/auth.js';
import jobRoutes from './routes/jobs.js';
import applicationRoutes from './routes/applications.js';
import notificationRoutes from './routes/notifications.js';
import jobAlertRoutes from './routes/job-alerts.js';
import companyRoutes from './routes/companies.js';
import chatbotRoutes from './routes/chatbot.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize database
await initDB();

// OpenAI proxy checks
const openaiKey = process.env.OPENAI_API_KEY;
const openaiRequiredRaw = String(process.env.OPENAI_REQUIRED || 'false').toLowerCase();
const openaiRequired = openaiRequiredRaw === '1' || openaiRequiredRaw === 'true';

if (openaiRequired) {
    if (!openaiKey || !/^sk-/.test(openaiKey)) {
        console.error('ERROR: OPENAI_REQUIRED is set but OPENAI_API_KEY is missing or invalid. Exiting.');
        process.exit(1);
    }
}

if (openaiKey) {
    if (!/^sk-/.test(openaiKey)) {
        console.warn('OpenAI proxy: OPENAI_API_KEY is present but does not match expected pattern. Proxy enabled but key may be invalid.');
    } else {
        console.log('OpenAI proxy: ENABLED (requests to /api/chatbot will be forwarded to OpenAI)');
    }
} else {
    console.log('OpenAI proxy: disabled (set OPENAI_API_KEY in .env to enable)');
}

// Optional validation: check OpenAI key by calling models endpoint when requested
const openaiValidateRaw = String(process.env.OPENAI_VALIDATE || 'false').toLowerCase();
const openaiValidate = openaiValidateRaw === '1' || openaiValidateRaw === 'true';
if (openaiValidate && openaiKey) {
    (async () => {
        try {
            const res = await fetch('https://api.openai.com/v1/models', {
                headers: { Authorization: `Bearer ${openaiKey}` },
            });
            if (res.ok) {
                process.env.OPENAI_VALID = 'true';
                console.log('OpenAI validation: OK');
            } else {
                process.env.OPENAI_VALID = 'false';
                const txt = await res.text().catch(() => '');
                console.warn('OpenAI validation failed:', res.status, txt.slice(0, 200));
            }
        } catch (err) {
            process.env.OPENAI_VALID = 'false';
            console.warn('OpenAI validation error:', err.message || err);
        }
    })();
} else if (!openaiKey) {
    process.env.OPENAI_VALID = 'false';
} else {
    // not validating; assume valid-looking key
    process.env.OPENAI_VALID = process.env.OPENAI_VALID || 'true';
}

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/job-alerts', jobAlertRoutes);
app.use('/api/companies', companyRoutes);
app.use('/api/chatbot', chatbotRoutes);

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', message: 'JobMatch Copilot backend is running' });
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`API: http://localhost:${PORT}/api`);
});
