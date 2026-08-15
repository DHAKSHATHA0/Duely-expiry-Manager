Google OAuth setup for Duely

1. Go to https://console.cloud.google.com/
2. Create a Google Cloud project.
3. Enable the Google+ OAuth API or use Google Identity Services.
4. Create OAuth Client ID for a Web application.
5. Add these authorized redirect URIs:
   - http://localhost:8000/api/auth/google/callback
6. Copy the Client ID and Client Secret.
7. Set these environment variables before starting the backend:
   - GOOGLE_CLIENT_ID=your_client_id
   - GOOGLE_CLIENT_SECRET=your_client_secret
   - GOOGLE_REDIRECT_URI=http://localhost:8000/api/auth/google/callback
8. Restart the backend.
9. Open the app and click Continue with Google.
