# Complete Deployment Guide

## Backend Deployment on Railway

### Step 1: Prepare Your Backend Code

1. **Create a GitHub Repository**
   - Go to [GitHub.com](https://github.com) and create a new repository
   - Name it something like `notes-app-backend`
   - Make it public or private (your choice)

2. **Upload Backend Code to GitHub**
   - Create a new folder on your computer called `notes-app-backend`
   - Copy all files from the `backend/` folder in this project to your new folder
   - Initialize git and push to GitHub:
   ```bash
   cd notes-app-backend
   git init
   git add .
   git commit -m "Initial backend setup"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/notes-app-backend.git
   git push -u origin main
   ```

### Step 2: Deploy on Railway

1. **Sign Up for Railway**
   - Go to [Railway.app](https://railway.app)
   - Sign up using your GitHub account

2. **Create New Project**
   - Click "New Project"
   - Select "Deploy from GitHub repo"
   - Choose your `notes-app-backend` repository

3. **Configure Environment Variables**
   - In your Railway project dashboard, go to "Variables" tab
   - Add these environment variables:
     ```
     SECRET_KEY=your-super-secret-key-make-it-long-and-random-at-least-32-characters
     DATABASE_URL=postgresql://username:password@hostname:port/database
     ```
   - Railway will automatically provide a PostgreSQL database URL

4. **Add PostgreSQL Database**
   - In your Railway project, click "New Service"
   - Select "Database" → "PostgreSQL"
   - Railway will automatically set the DATABASE_URL environment variable

5. **Deploy**
   - Railway will automatically deploy your backend
   - Wait for deployment to complete (usually 2-3 minutes)
   - Copy your backend URL (something like `https://your-app-name.railway.app`)

### Step 3: Update Frontend Configuration

Once your backend is deployed, you need to update the frontend to use the deployed backend URL instead of localhost.

## Frontend Deployment on Vercel

### Step 1: Prepare Frontend for Production

1. **Update API Base URL**
   - Replace `http://localhost:8000` with your Railway backend URL in the frontend code

2. **Build the Project**
   ```bash
   npm run build
   ```

### Step 2: Deploy on Vercel

#### Option A: Deploy via Vercel CLI (Recommended)

1. **Install Vercel CLI**
   ```bash
   npm install -g vercel
   ```

2. **Login to Vercel**
   ```bash
   vercel login
   ```

3. **Deploy**
   ```bash
   vercel --prod
   ```

#### Option B: Deploy via GitHub

1. **Create GitHub Repository for Frontend**
   - Create another repository called `notes-app-frontend`
   - Push your frontend code to this repository

2. **Connect to Vercel**
   - Go to [Vercel.com](https://vercel.com)
   - Sign up/login with GitHub
   - Click "New Project"
   - Import your `notes-app-frontend` repository

3. **Configure Build Settings**
   - Framework Preset: Vite
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Install Command: `npm install`

4. **Deploy**
   - Click "Deploy"
   - Wait for deployment to complete

## Important Configuration Updates

### Update Frontend API URL

After deploying your backend to Railway, you'll need to update the frontend to use the production API URL.

### Environment Variables for Production

For the backend on Railway, make sure to set:
- `SECRET_KEY`: A secure random string (at least 32 characters)
- `DATABASE_URL`: Will be automatically provided by Railway's PostgreSQL service

### CORS Configuration

Make sure your backend CORS settings allow your Vercel frontend domain:

```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://your-vercel-app.vercel.app"],  # Replace with your Vercel URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

## Testing Your Deployed App

1. **Test Backend API**
   - Visit `https://your-railway-app.railway.app/docs`
   - This will show the FastAPI interactive documentation
   - Test the health endpoint: `https://your-railway-app.railway.app/health`

2. **Test Frontend**
   - Visit your Vercel URL
   - Register a new account
   - Create, edit, and share notes
   - Test all CRUD operations

## Troubleshooting

### Common Issues:

1. **CORS Errors**
   - Update the `allow_origins` in your backend to include your Vercel domain

2. **Database Connection Issues**
   - Check that Railway's PostgreSQL service is running
   - Verify the DATABASE_URL environment variable is set correctly

3. **Authentication Issues**
   - Ensure SECRET_KEY is set and consistent
   - Check that JWT tokens are being sent correctly from frontend

4. **Build Failures**
   - Check that all dependencies are listed in requirements.txt (backend) or package.json (frontend)
   - Verify build commands are correct

### Monitoring and Logs

- **Railway**: Check logs in the Railway dashboard under "Deployments"
- **Vercel**: Check function logs and build logs in Vercel dashboard

## Security Checklist for Production

- [ ] Change SECRET_KEY to a secure random value
- [ ] Use PostgreSQL instead of SQLite
- [ ] Configure proper CORS origins (not "*")
- [ ] Enable HTTPS (automatic on Railway and Vercel)
- [ ] Set up monitoring and error tracking
- [ ] Configure rate limiting for API endpoints
- [ ] Set up database backups

## Cost Considerations

- **Railway**: Free tier includes 500 hours/month, $5/month for hobby plan
- **Vercel**: Free tier includes 100GB bandwidth, hobby plan $20/month
- Both platforms offer generous free tiers perfect for testing and small applications

Your Notes App will be fully functional and accessible worldwide once deployed!