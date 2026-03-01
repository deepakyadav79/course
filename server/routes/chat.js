const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');

// Auth middleware - require token for chat interaction
const requireAuth = (req, res, next) => {
    const token = req.header('x-auth-token');
    if (!token) {
        return res.status(401).json({ msg: 'No token, authorization denied', error: 'Authentication required' });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
        req.user = decoded.user;
        next();
    } catch (err) {
        return res.status(401).json({ msg: 'Token is not valid', error: 'Invalid token' });
    }
};

const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';

function requireEnv(name) {
    const value = process.env[name];
    if (!value) throw new Error(`Missing required env var: ${name}`);
    return value;
}

router.post('/', requireAuth, async (req, res) => {
    try {
        const { message, context } = req.body;

        if (!message || !message.trim()) {
            return res.status(400).json({ msg: 'Message is required', error: 'Missing message' });
        }

        const apiKey = requireEnv('OPENROUTER_API_KEY');
        const model = process.env.OPENROUTER_MODEL || 'openai/gpt-4o-mini';

        const system = `You are a helpful AI learning mentor. Your job is to help users understand complex educational concepts.
    
When explaining concepts, try to use this structure if appropriate:
1. **Simple Explanation** - Easy to understand overview
2. **Technical Details** - Deeper mechanics (if it's a technical topic)
3. **Real-World Analogy** - Relatable comparison
4. **Common Mistakes** - What to avoid

Format your response in Markdown. Use bolding for emphasis and bullet points for lists.

User is currently learning: ${context ? JSON.stringify(context) : 'General Topics'}.`;

        console.log('[AI Mentor] Calling OpenRouter for chat completion...');

        const resp = await fetch(OPENROUTER_API_URL, {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${apiKey}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                model,
                messages: [
                    { role: 'system', content: system },
                    { role: 'user', content: message },
                ],
                temperature: 0.7,
                max_tokens: 1500,
            }),
        });

        if (!resp.ok) {
            const text = await resp.text();
            console.error('[AI Mentor] OpenRouter error:', resp.status, text);
            throw new Error(`OpenRouter error: ${resp.status}`);
        }

        const data = await resp.json();
        const reply = data?.choices?.[0]?.message?.content;

        if (!reply) {
            throw new Error('OpenRouter returned empty content');
        }

        return res.json({ reply });

    } catch (err) {
        console.error('[AI Mentor] Chat error:', err.message);
        const statusCode = err.message.includes('Missing required env var') ? 500 :
            err.message.includes('OpenRouter error') ? 502 : 500;
        return res.status(statusCode).json({
            msg: 'Chat response failed',
            error: err.message
        });
    }
});

module.exports = router;
