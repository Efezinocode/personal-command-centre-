# Security and privacy notes

- The original personal timetable, project descriptions, reminders and checklist are included in the application source as requested.
- The linked GitHub repository is public. Anyone can inspect its source and read those defaults. Make the repository private and add website authentication or Vercel deployment protection before using it for confidential information.
- The hosted URL is publicly accessible. Do not use a shared device for confidential notes.
- User-created workspace data is stored locally in each browser. It is not synced to a server or other devices.
- JSON backups are unencrypted exports; protect them.
- The push backend stores subscribed device endpoints and upcoming reminder titles/details in Redis. Treat these as private data.
- Browser-facing push endpoints require the workspace access token. The dispatch endpoint verifies QStash signatures. Keep Redis, QStash and VAPID credentials in Vercel environment variables; never commit secrets.
- Push delivery is best-effort. Browser/device permission, connectivity, battery restrictions, and push-provider availability can delay or prevent alerts.
