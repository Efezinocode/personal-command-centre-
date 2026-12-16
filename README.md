# Samuel's Personal Command Centre

A mobile-first personal dashboard for tasks, calendar events, projects, reminders, daily routines, notes and goals.

## Restored workspace

This version restores the original pre-filled workspace from the supplied source: the eight projects, detailed task guides, seven-day schedule, calendar events, reminders and daily checklist. The app adds the next seven days as dates advance and checks schedule keys before inserting defaults, so refreshing does not duplicate the same entries.

The app preserves existing browser records and migrates the previous `samuelCC` local-storage key into `personalCommandCentre` when needed. User-created tasks, notes, goals and other records remain stored in that browser.

## Privacy

The pre-filled timetable and project details are included in source code. This GitHub repository is public, and the website has no sign-in screen. Anyone can inspect the repository and read those defaults. Make the repository private and add website authentication or deployment protection before treating this as confidential.

There is no account system, remote database or cross-device sync. JSON backups are unencrypted and should be kept private.

## Reminders

Browser notifications are checked while the app is open. This static deployment does not send scheduled push notifications after the app or browser is closed; that requires an authenticated backend, durable storage and a scheduler.

## Vercel

Vercel runs `npm run build` and serves the generated `dist/` directory. No environment variables or API keys are required.
