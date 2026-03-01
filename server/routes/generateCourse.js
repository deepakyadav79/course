const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const Course = require('../models/Course');

// Auth middleware - require token for course generation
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

async function openRouterGenerateCourse({ topic, skillLevel, duration, language }, attempt = 1, customMaxTokens = 15000) {
  const apiKey = requireEnv('OPENROUTER_API_KEY');
  const model = process.env.OPENROUTER_MODEL || 'openai/gpt-4o-mini';

  const system = `You generate structured JSON for an online course. Return ONLY valid JSON.
Schema:
{
  "title": string,
  "description": string,
  "overview": string,
  "learningOutcomes": string[],
  "prerequisites": string[],
  "estimatedDuration": string,
  "difficulty": "beginner"|"intermediate"|"advanced",
  "progress": 0,
  "modules": [
    {
      "id": string,
      "title": string,
      "description": string,
      "objectives": string[],
      "estimatedTime": string,
      "difficulty": "easy"|"medium"|"hard",
      "resources": [{"title": string, "explanation": string, "keywords": string[]}],
      "assignments": [{"title": string, "description": string, "expectedOutput": string, "bonusTask"?: string}],
      "quiz": [{"id": string, "type": "mcq"|"true-false"|"scenario", "question": string, "options": string[], "correctAnswer": number, "explanation": string}],
      "completed": false
    }
  ]
}`;

  const user = `Generate a personalized course.
Topic: ${topic}
Skill level: ${skillLevel}
Duration: ${duration}
Language: ${language}

Constraints:
- 6 modules.
- Each module has 3 resources (keywords only; no URLs).
- Each module has 2 assignments.
- Each module has 5 quiz questions.
- Use unique stable ids like "module-1", "q1-1", etc.`;

  console.log(`📡 OpenRouter Request: ${model}, max_tokens=${customMaxTokens}, attempt=${attempt}`);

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
        { role: 'user', content: user },
      ],
      temperature: 0.7,
      max_tokens: customMaxTokens,
      response_format: { type: 'json_object' },
    }),
  });

  if (!resp.ok) {
    const errorText = await resp.text();

    // Handle 402 Payment Required specifically by retrying with fewer tokens if possible
    if (resp.status === 402 && attempt === 1) {
      console.warn('⚠️ OpenRouter 402 error: insufficient credits or max_tokens too high');

      // Extract "can only afford X" from message if possible
      const affordMatch = errorText.match(/can only afford (\d+)/i);
      if (affordMatch && affordMatch[1]) {
        const affordable = parseInt(affordMatch[1], 10);
        console.log(`📈 Auto-adjusting max_tokens to affordable limit: ${affordable}`);

        // Retry once with slightly less than affordable for safety (buffer of 200)
        const safeMax = Math.max(1000, affordable - 200);

        if (safeMax > 1500) { // Only retry if we can afford a decent course
          console.log(`🔄 Retrying with max_tokens=${safeMax}...`);
          return await openRouterGenerateCourse({ topic, skillLevel, duration, language }, 2, safeMax);
        } else {
          console.error('❌ Affordable tokens too low for course generation');
          throw new Error(`Insufficient credits: You can only afford ${affordable} tokens, but at least 1500 are needed.`);
        }
      }
    }

    throw new Error(`OpenRouter error: ${resp.status} ${errorText}`);
  }

  const data = await resp.json();
  const content = data?.choices?.[0]?.message?.content;
  if (!content) throw new Error('OpenRouter returned empty content');

  try {
    return JSON.parse(content);
  } catch (e) {
    throw new Error('OpenRouter returned non-JSON content');
  }
}

async function youtubeSearchVideos({ query, maxResults = 3 }) {
  const key = process.env.YOUTUBE_API_KEY;
  if (!key) {
    console.log('⚠️ YouTube API key not set, skipping video search');
    return [];
  }

  try {
    const url = new URL('https://www.googleapis.com/youtube/v3/search');
    url.searchParams.set('part', 'snippet');
    url.searchParams.set('type', 'video');
    url.searchParams.set('maxResults', String(maxResults));
    url.searchParams.set('q', query);
    url.searchParams.set('key', key);
    url.searchParams.set('order', 'relevance');

    console.log(`🔍 Searching YouTube for: "${query}"`);
    const resp = await fetch(url.toString());

    if (!resp.ok) {
      const errorText = await resp.text();
      console.error(`❌ YouTube API error (${resp.status}):`, errorText);
      return [];
    }

    const data = await resp.json();
    const items = Array.isArray(data?.items) ? data.items : [];

    if (items.length === 0) {
      console.log(`⚠️ No YouTube videos found for: "${query}"`);
      return [];
    }

    console.log(`✅ Found ${items.length} YouTube videos for: "${query}"`);
    const videos = items.map((it) => {
      const videoId = it?.id?.videoId;
      const snippet = it?.snippet || {};
      const videoUrl = videoId ? `https://www.youtube.com/watch?v=${videoId}` : null;
      const thumbnail = snippet.thumbnails?.high?.url || snippet.thumbnails?.medium?.url || snippet.thumbnails?.default?.url || null;

      console.log(`   📹 Video: "${snippet.title}" - URL: ${videoUrl ? '✅' : '❌'}, Thumbnail: ${thumbnail ? '✅' : '❌'}`);

      return {
        title: snippet.title || query,
        explanation: (snippet.description || snippet.title || 'YouTube video tutorial').substring(0, 200),
        keywords: [query, ...(snippet.tags?.slice(0, 2) || [])],
        url: videoUrl,
        videoId: videoId || null,
        thumbnail: thumbnail,
      };
    });

    // Ensure all videos have URLs (filter out invalid ones)
    const validVideos = videos.filter(v => v.url);
    if (validVideos.length < videos.length) {
      console.log(`⚠️ Filtered out ${videos.length - validVideos.length} videos without URLs`);
    }

    return validVideos;
  } catch (err) {
    console.error('❌ YouTube API fetch error:', err.message);
    return [];
  }
}

// POST /api/generate-course (requires authentication)
router.post('/', requireAuth, async (req, res) => {
  try {
    const { topic, skillLevel, duration, language } = req.body || {};

    // Validate required user inputs
    if (!topic || !topic.trim()) {
      return res.status(400).json({ msg: 'Course topic is required', error: 'Missing topic' });
    }

    console.log(`Generating course via OpenRouter: topic="${topic}", skillLevel="${skillLevel}", duration="${duration}", language="${language}"`);

    // Call OpenRouter API with user inputs - generates fresh course content
    const generated = await openRouterGenerateCourse({
      topic: topic.trim(),
      skillLevel: skillLevel || 'beginner',
      duration: duration || '4 weeks',
      language: language || 'English'
    });

    // Ensure required fields from user input
    generated.title = generated.title || topic.trim();
    generated.estimatedDuration = generated.estimatedDuration || duration || '4 weeks';
    generated.difficulty = generated.difficulty || skillLevel || 'beginner';
    generated.createdAt = new Date().toISOString();
    generated.progress = 0;

    // YouTube enrichment - ALWAYS add YouTube videos to resources
    if (process.env.YOUTUBE_API_KEY && Array.isArray(generated.modules)) {
      console.log(`📺 Enriching ${generated.modules.length} modules with YouTube videos...`);
      let totalVideosAdded = 0;

      for (const m of generated.modules) {
        // Try multiple search queries to find relevant videos
        const queries = [
          `${topic} ${m.title} ${generated.difficulty} tutorial`,
          `${topic} ${m.title} tutorial`,
          `${m.title} ${generated.difficulty} tutorial`,
        ];

        let ytVideos = [];
        for (const query of queries) {
          const yt = await youtubeSearchVideos({ query, maxResults: 3 });
          if (yt.length > 0) {
            ytVideos = yt;
            break; // Use first successful query
          }
        }

        if (ytVideos.length > 0) {
          // Merge YouTube videos with existing AI-generated resources
          // YouTube videos come first, then AI-generated ones
          const existingResources = Array.isArray(m.resources) ? m.resources : [];
          m.resources = [...ytVideos, ...existingResources.filter(r => !r.url)];
          totalVideosAdded += ytVideos.length;
          console.log(`✅ Added ${ytVideos.length} YouTube videos to module: "${m.title}"`);
        } else {
          console.log(`⚠️ No YouTube videos found for module: "${m.title}", trying broader search...`);
          // Fallback: try a broader search
          const fallbackQuery = `${topic} ${generated.difficulty}`;
          const fallbackVideos = await youtubeSearchVideos({ query: fallbackQuery, maxResults: 2 });
          if (fallbackVideos.length > 0) {
            const existingResources = Array.isArray(m.resources) ? m.resources : [];
            m.resources = [...fallbackVideos, ...existingResources.filter(r => !r.url)];
            totalVideosAdded += fallbackVideos.length;
            console.log(`✅ Added ${fallbackVideos.length} fallback YouTube videos to module: "${m.title}"`);
          } else {
            console.log(`❌ No YouTube videos found even with fallback for module: "${m.title}"`);
          }
        }
      }

      console.log(`📊 Total YouTube videos added: ${totalVideosAdded} across ${generated.modules.length} modules`);
    } else {
      console.log('⚠️ YouTube API key not configured in server/.env - YouTube videos will not be included');
      console.log('   To enable YouTube videos, add: YOUTUBE_API_KEY=your_key_here');
    }

    // Associate course with authenticated user
    generated.userId = req.user.id;

    // Ensure all required fields are present before saving
    if (!generated.title || !generated.modules || !Array.isArray(generated.modules)) {
      throw new Error('Generated course is missing required fields');
    }

    // Save to MongoDB immediately - this is critical
    try {
      const saved = await new Course(generated).save();
      console.log(`✅ Course generated and SAVED to MongoDB: ${saved._id} for user: ${req.user.id}`);
      console.log(`   Title: "${saved.title}"`);
      console.log(`   Modules: ${saved.modules.length}`);
      console.log(`   User ID: ${saved.userId}`);

      // Verify the save by checking if we can retrieve it
      const verify = await Course.findById(saved._id);
      if (!verify) {
        throw new Error('Course save verification failed');
      }

      return res.status(201).json(saved);
    } catch (saveError) {
      console.error('❌ Failed to save course to MongoDB:', saveError.message);
      throw new Error(`Course generation succeeded but save failed: ${saveError.message}`);
    }
  } catch (err) {
    console.error('Course generation error:', err.message);
    const statusCode = err.message.includes('Missing required env var') ? 500 :
      err.message.includes('OpenRouter error') ? 502 : 500;
    return res.status(statusCode).json({
      msg: 'Course generation failed',
      error: err.message
    });
  }
});

module.exports = router;


