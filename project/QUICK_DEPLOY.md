# Quick Deployment Steps

## 🚀 Backend Deployment on Railway (5 minutes)

### 1. Create GitHub Repository for Backend
```bash
# Create a new folder and copy backend files
mkdir notes-backend
cp -r backend/* notes-backend/
cd notes-backend

# Initialize git
git init
git add .
git commit -m "Initial backend setup"
```

### 2. Push to GitHub
- Create new repository on GitHub called `notes-backend`
- Push your code:
```bash
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/notes-backend.git
git push -u origin main
```

### 3. Deploy on Railway
1. Go to [Railway.app](https://railway.app)
2. Sign up with GitHub
3. Click "New Project" → "Deploy from GitHub repo"
4. Select your `notes-backend` repository
5. Railway auto-detects Python and deploys automatically!

### 4. Add Database
1. In Railway project dashboard, click "New Service"
2. Select "Database" → "PostgreSQL"
3. Database URL is automatically added to environment variables

### 5. Set Secret Key
1. Go to "Variables" tab in Railway
2. Add: `SECRET_KEY` = `your-super-secret-key-at-least-32-characters-long`

### 6. Get Your Backend URL
- Copy the URL from Railway dashboard (e.g., `https://notes-backend-production.railway.app`)

---

## 🌐 Frontend Deployment on Vercel (3 minutes)

### 1. Update API Configuration
1. Open `src/config.ts`
2. Replace `https://your-app-name.railway.app` with your actual Railway URL
3. Save the file

### 2. Deploy to Vercel

#### Option A: Vercel CLI (Fastest)
```bash
# Install Vercel CLI
npm install -g vercel

# Login
vercel login

# Deploy
vercel --prod
```

#### Option B: GitHub Integration
1. Push frontend to GitHub repository
2. Go to [Vercel.com](https://vercel.com)
3. Sign up with GitHub
4. Click "New Project"
5. Import your frontend repository
6. Click "Deploy"

---

## ✅ Testing Your Live App

1. **Backend API**: Visit `https://your-railway-url.railway.app/docs`
2. **Frontend**: Visit your Vercel URL
3. **Test Flow**:
   - Register new account
   - Create notes
   - Edit notes
   - Share notes (test public links)
   - Delete notes

---

## 🔧 Quick Fixes

### CORS Issues
If you get CORS errors, update backend `main.py`:
```python
allow_origins=["https://your-vercel-app.vercel.app"]
```

### API Connection Issues
Double-check the API_BASE URL in `src/config.ts` matches your Railway URL exactly.

---

## 💰 Cost
- **Railway**: Free tier (500 hours/month)
- **Vercel**: Free tier (100GB bandwidth/month)
- **Total**: $0 for testing and small usage

Your Notes App will be live and accessible worldwide! 🎉