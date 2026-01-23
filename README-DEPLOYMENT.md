# Quick Deployment Guide

## 🚀 Fastest Deployment (5 minutes)

### Backend: Railway

1. Go to [railway.app](https://railway.app)
2. Click "New Project" → "Deploy from GitHub"
3. Select your repository
4. Set root directory to `server`
5. Add environment variables (see `server/.env.example`)
6. Deploy!

### Frontend: Vercel

1. Go to [vercel.com](https://vercel.com)
2. Click "Add New" → "Project"
3. Import your GitHub repository
4. Set build command: `npm run build`
5. Add environment variable: `VITE_API_BASE_URL` = your Railway backend URL
6. Deploy!

## 📝 Environment Variables Checklist

### Backend (Railway/Render)
- ✅ MONGO_URI
- ✅ JWT_SECRET (generate with: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`)
- ✅ OPENROUTER_API_KEY
- ✅ YOUTUBE_API_KEY
- ✅ CORS_ORIGIN (your frontend URL)
- ✅ NODE_ENV=production

### Frontend (Vercel/Netlify)
- ✅ VITE_API_BASE_URL (your backend URL + /api)

## 🔗 After Deployment

1. Update backend `CORS_ORIGIN` with your frontend URL
2. Test: Visit frontend → Register → Generate course
3. Verify YouTube videos appear

## 📚 Full Documentation

See [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed instructions.

