// Configuration for different environments
const config = {
  development: {
    API_BASE: 'http://localhost:8000'
  },
  production: {
    // Replace this with your Railway backend URL after deployment
    API_BASE: 'https://your-app-name.railway.app'
  }
};

// Automatically detect environment
const isDevelopment = import.meta.env.DEV;
export const API_BASE = isDevelopment ? config.development.API_BASE : config.production.API_BASE;

// For manual override during development/testing
// export const API_BASE = 'https://your-deployed-backend.railway.app';