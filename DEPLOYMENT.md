# 🚀 Deployment Guide

## Option 1: Render (Recommended for Free)

### Step 1: Prepare Your Code
```bash
# Make sure your code is committed to GitHub
git add .
git commit -m "Production ready backend"
git push origin main
```

### Step 2: Create Render Account
1. Go to [render.com](https://render.com)
2. Sign up with GitHub
3. Connect your repository

### Step 3: Deploy Web Service
1. Click "New" → "Web Service"
2. Connect your GitHub repo
3. Configure:
   - **Name**: `order-management-api`
   - **Runtime**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Plan**: Free

### Step 4: Environment Variables
Add these in Render dashboard:

```
NODE_ENV=production
PORT=10000
CLIENT_URL=https://your-frontend-domain.com
SESSION_SECRET=your-super-secret-key-here
DATABASE_PATH=/tmp/database.db
LOG_LEVEL=info
```

### Step 5: Deploy
- Click "Create Web Service"
- Wait for deployment (5-10 minutes)
- Get your URL: `https://your-service-name.onrender.com`

## Option 2: Railway (Alternative Free)

### Step 1: Railway Setup
1. Go to [railway.app](https://railway.app)
2. Sign up → Connect GitHub
3. Click "Deploy from GitHub"

### Step 2: Configure
- **Service**: `order-management-api`
- **Source**: Your GitHub repo
- **Variables**:
  ```
  NODE_ENV=production
  PORT=$PORT
  CLIENT_URL=https://your-frontend-domain.com
  SESSION_SECRET=your-secret-key
  DATABASE_PATH=/app/database.db
  ```

### Step 3: Database (Optional)
Railway can provide PostgreSQL if you want to upgrade from SQLite.

## Option 3: Fly.io (Good Performance)

### Step 1: Install Fly CLI
```bash
curl -L https://fly.io/install.sh | sh
fly auth login
```

### Step 2: Deploy
```bash
fly launch
# Follow prompts, choose region
```

### Step 3: Set Environment
```bash
fly secrets set NODE_ENV=production
fly secrets set SESSION_SECRET=your-secret-key
fly secrets set CLIENT_URL=https://your-frontend-domain.com
```

## Option 4: Vercel (Serverless)

### Step 1: Install Vercel CLI
```bash
npm i -g vercel
vercel login
```

### Step 2: Deploy
```bash
vercel --prod
```

### Step 3: Configure
Add environment variables in Vercel dashboard.

## 🔧 Frontend Integration

Once deployed, update your frontend to use the deployed URL:

```javascript
// Instead of http://localhost:3000
const API_BASE_URL = 'https://your-backend.onrender.com/api';

// Example usage:
const response = await fetch(`${API_BASE_URL}/auth/login`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    username: 'admin',
    password: 'admin123'
  })
});
```

## 🧪 Testing Your Deployment

### Health Check
```bash
curl https://your-backend.onrender.com/health
```

### API Test
```bash
curl -X POST https://your-backend.onrender.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'
```

## ⚠️ Important Notes

### SQLite Limitations
- **Data Persistence**: SQLite data may reset on redeploys
- **Concurrent Access**: Limited concurrent connections
- **File Storage**: Database stored in container filesystem

### For Production Use
Consider upgrading to:
- **PostgreSQL** on Railway/Supabase
- **MongoDB** for document storage
- **Redis** for sessions

### Security
- Change default admin password
- Use strong SESSION_SECRET
- Configure CORS properly
- Enable HTTPS (automatic on these platforms)

## 📊 Free Tier Limits

| Platform | Free Tier | Limitations |
|----------|-----------|-------------|
| Render | 750 hours/month | Sleeps after 15min inactivity |
| Railway | $5/month credit | Limited resources |
| Fly.io | 3 apps, 256MB RAM | Limited bandwidth |
| Vercel | 100GB bandwidth | Cold starts |

## 🎯 Recommended: Render + Railway Combo

1. **Backend**: Render (API)
2. **Database**: Railway PostgreSQL (persistent data)

This gives you a robust, free setup for your hiring demo!