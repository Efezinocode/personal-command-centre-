# Personal Command Centre

A mobile-first personal productivity dashboard for tasks, calendar events, projects, reminders, daily routines, notes and goals.

## Deployment

This repository contains the static application source bundle in `site-source.tar.gz`. Vercel runs `npm run build`; the build script unpacks the static files into `dist/`.

- Build command: `npm run build`
- Output directory: `dist`
- No environment variables or API keys are required.

## Data and privacy

Workspace information is saved in the browser's local storage on the current device. There is no account system, remote database, or cross-device sync. Exported JSON backups contain workspace information and should be kept private.

This is a public website because the linked GitHub repository is public. Anyone with the URL can open the app. Do not enter confidential or sensitive information on shared devices.

## Reminder limits

The app checks reminders while it is open. This version does not send scheduled push notifications after the app or browser is closed. That would require a separately authenticated backend, durable storage and a scheduler.
