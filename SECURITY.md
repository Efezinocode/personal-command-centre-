# Security and privacy notes

- The original personal timetable, project descriptions, reminders and checklist are included in the application source as requested.
- The linked GitHub repository is public. Anyone can inspect its source and read those defaults. Make the repository private and add website authentication or Vercel deployment protection before using it for confidential information.
- The hosted URL is publicly accessible. Do not use a shared device for confidential notes.
- User-created workspace data is stored locally in each browser. It is not synced to a server or other devices.
- JSON backups are unencrypted exports; protect them.
- Closed-app push notification endpoints are intentionally not included. This static version only checks reminders while open.
