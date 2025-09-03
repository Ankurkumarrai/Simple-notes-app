# Deployment Guide

## Backend Deployment Options

### Option 1: Railway (Recommended)

1. Push your backend code to GitHub
2. Connect your GitHub repo to Railway
3. Railway will auto-detect the Python app
4. Set environment variables:
   - `SECRET_KEY`: Generate a secure random key
5. Deploy automatically

### Option 2: Render

1. Create account on Render.com
2. Connect GitHub repository
3. Create new Web Service
4. Use the render.yaml configuration
5. Set environment variables in Render dashboard

### Option 3: Fly.io

1. Install Fly CLI
2. Run `fly launch` in backend directory
3. Configure fly.toml
4. Run `fly deploy`

### Option 4: Heroku

1. Install Heroku CLI
2. Create new Heroku app
3. Add Heroku PostgreSQL addon
4. Set SECRET_KEY config var
5. Deploy via git

## Environment Variables

Required environment variables:
- `SECRET_KEY`: JWT secret key (generate with: `openssl rand -hex 32`)
- `DATABASE_URL`: Database connection string (optional, defaults to SQLite)

## Database Setup

The app uses SQLite by default for development. For production:

1. Use PostgreSQL (recommended)
2. Set DATABASE_URL environment variable
3. Tables are created automatically on first run

## CORS Configuration

Update CORS origins in main.py for production:
```python
allow_origins=["https://your-frontend-domain.com"]
```

## Security Checklist

- [ ] Change SECRET_KEY in production
- [ ] Use PostgreSQL database
- [ ] Configure proper CORS origins
- [ ] Enable HTTPS
- [ ] Set up monitoring and logging