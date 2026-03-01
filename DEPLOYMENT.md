# Deployment Guide

This guide covers deploying the Intellipath Learning Platform to production.

## 📋 Prerequisites

- Node.js 18+ and npm installed
- MongoDB Atlas account (or MongoDB instance)
- OpenRouter API key
- YouTube API key (optional)
- Domain name (for production)
- Server/hosting provider (Vercel, Netlify, Railway, Render, etc.)

## 🏗️ Architecture

- **Frontend**: React + Vite (deploy to Vercel/Netlify)
- **Backend**: Express.js + Node.js (deploy to Railway/Render/Heroku)
- **Database**: MongoDB Atlas

## 📦 Step 1: Prepare Environment Variables

### Backend Environment Variables

Create `server/.env` with:

```env
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/intellipath?retryWrites=true&w=majority
JWT_SECRET=generate-a-strong-random-secret-here
PORT=5000
CORS_ORIGIN=https://your-frontend-domain.com
OPENROUTER_API_KEY=sk-or-v1-your-key
OPENROUTER_MODEL=openai/gpt-4o-mini
YOUTUBE_API_KEY=your-youtube-key
NODE_ENV=production
```

**Generate JWT Secret:**
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Frontend Environment Variables

Create `.env.production` with:

```env
VITE_API_BASE_URL=https://your-backend-api.com/api
```

## 🚀 Step 2: Deploy Backend

### Option A: Railway (Recommended)

1. **Install Railway CLI:**
   ```bash
   npm i -g @railway/cli
   railway login
   ```

2. **Initialize Railway:**
   ```bash
   cd server
   railway init
   ```

3. **Add Environment Variables:**
   ```bash`
   railway variables set MONGO_URI="your-mongo-uri"
   railway variables set JWT_SECRET="your-jwt-secret"
   railway variables set OPENROUTER_API_KEY="your-key"
   railway variables set YOUTUBE_API_KEY="your-key"
   railway variables set NODE_ENV="production"
   railway variables set PORT="5000"
   ```

4. **Deploy:**
   ```bash
   railway up
   ```

5. **Get your backend URL:**
   ```bash
   railway domain
   ```

### Option B: Render

1. **Create New Web Service:**
   - Go to [Render Dashboard](https://dashboard.render.com)
   - Click "New +" → "Web Service"
   - Connect your GitHub repository

2. **Configure:**
   - **Root Directory**: `server`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Environment**: Node

3. **Add Environment Variables:**
   - MONGO_URI
   - JWT_SECRET
   - OPENROUTER_API_KEY
   - YOUTUBE_API_KEY
   - NODE_ENV=production
   - PORT=5000

4. **Deploy:**
   - Click "Create Web Service"
   - Render will automatically deploy

### Option C: Heroku

1. **Install Heroku CLI:**
   ```bash
   npm i -g heroku
   heroku login
   ```

2. **Create App:**
   ```bash
   cd server
   heroku create your-app-name
   ```

3. **Add Environment Variables:**
   ```bash
   heroku config:set MONGO_URI="your-mongo-uri"
   heroku config:set JWT_SECRET="your-jwt-secret"
   heroku config:set OPENROUTER_API_KEY="your-key"
   heroku config:set YOUTUBE_API_KEY="your-key"
   heroku config:set NODE_ENV="production"
   ```

4. **Deploy:**
   ```bash
   git push heroku main
   ```

## 🎨 Step 3: Deploy Frontend

### Option A: Vercel (Recommended)

1. **Install Vercel CLI:**
   ```bash
   npm i -g vercel
   ```

2. **Deploy:**
   ```bash
   vercel
   ```

3. **Add Environment Variables:**
   - Go to Vercel Dashboard → Your Project → Settings → Environment Variables
   - Add: `VITE_API_BASE_URL` = `https://your-backend-url.com/api`

4. **Redeploy:**
   ```bash
   vercel --prod
   ```

### Option B: Netlify

1. **Install Netlify CLI:**
   ```bash
   npm i -g netlify-cli
   ```

2. **Build:**
   ```bash
   npm run build
   ```

3. **Deploy:**
   ```bash
   netlify deploy --prod --dir=dist
   ```

4. **Add Environment Variables:**
   - Go to Netlify Dashboard → Site Settings → Environment Variables
   - Add: `VITE_API_BASE_URL`

### Option C: Manual Build & Deploy

1. **Build:**
   ```bash
   npm run build
   ```

2. **Upload `dist/` folder** to your hosting provider (cPanel, FTP, etc.)

## 🔧 Step 4: Update CORS Settings

After deploying frontend, update backend CORS:

```env
CORS_ORIGIN=https://your-frontend-domain.com,https://www.your-frontend-domain.com
```

## ✅ Step 5: Verify Deployment

1. **Test Backend:**
   ```bash
   curl https://your-backend-url.com/health
   # Should return: {"status":"ok"}
   ```

2. **Test Frontend:**
   - Visit your frontend URL
   - Try registering a user
   - Generate a course
   - Verify YouTube videos appear

## 🔒 Step 6: Security Checklist

- [ ] JWT_SECRET is strong and unique
- [ ] MongoDB connection uses strong password
- [ ] CORS is configured for your domain only
- [ ] Environment variables are not in git
- [ ] HTTPS is enabled
- [ ] API keys are secured

## 📊 Step 7: Monitoring

### Add Health Check Endpoint

Backend already has `/health` endpoint.

### Set Up Logging

Consider adding:
- Winston for structured logging
- Sentry for error tracking
- PM2 for process management

## 🐳 Docker Deployment (Optional)

### Backend Dockerfile

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY server/package*.json ./
RUN npm ci --only=production
COPY server/ .
EXPOSE 5000
CMD ["node", "index.js"]
```

### Frontend Dockerfile

```dockerfile
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

## 🚨 Troubleshooting

### Backend Issues

- **MongoDB Connection Failed**: Check MONGO_URI and network access
- **CORS Errors**: Verify CORS_ORIGIN matches frontend URL
- **Port Issues**: Ensure PORT is set correctly

### Frontend Issues

- **API Calls Fail**: Check VITE_API_BASE_URL
- **Build Errors**: Run `npm run build` locally first
- **Environment Variables**: Ensure they start with `VITE_`

## 📝 Production Checklist

- [ ] All environment variables configured
- [ ] Backend deployed and accessible
- [ ] Frontend deployed and accessible
- [ ] CORS configured correctly
- [ ] MongoDB connection working
- [ ] API keys valid and working
- [ ] HTTPS enabled
- [ ] Domain configured
- [ ] Error monitoring set up

## 🔄 Continuous Deployment

### GitHub Actions Example

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy
on:
  push:
    branches: [main]
jobs:
  deploy-backend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: railway-app/railway-action@v1
        with:
          service: backend
  deploy-frontend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: amondnet/vercel-action@v20
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.ORG_ID }}
          vercel-project-id: ${{ secrets.PROJECT_ID }}
```

## 📞 Support

For issues, check:
- Backend logs in your hosting provider dashboard
- Frontend console errors in browser DevTools
- Network tab for API call failures

