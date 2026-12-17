# Samuel's Personal Command Centre

A mobile-first personal dashboard for tasks, calendar events, projects, reminders, daily routines, notes and goals.

## Restored workspace and local data

The restored workspace includes the original eight projects, detailed task guides, weekly timetable, calendar items, reminders and daily checklist. Personal changes remain in the browser's local storage. Export a JSON backup regularly.

## Background push notifications

The app uses a service worker and Web Push. After the backend is connected, a QStash schedule checks due reminders every two minutes and can notify subscribed devices after the website has been closed. Delivery timing is approximate and depends on the browser, network, device permission and battery settings.

### Required backend services

1. Connect Upstash Redis and Upstash QStash to this Vercel project through the Vercel Marketplace.
2. Ensure the Production environment has KV_REST_API_URL and KV_REST_API_TOKEN (or UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN), QSTASH_TOKEN, QSTASH_CURRENT_SIGNING_KEY and QSTASH_NEXT_SIGNING_KEY.
3. The project also needs PUSH_OWNER_TOKEN, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT and PUSH_DISPATCH_URL. Keep these as Vercel environment variables, not repository values.
4. Redeploy after connecting the integrations or changing environment variables.
5. Copy PUSH_OWNER_TOKEN from Vercel into Settings → Background notifications on the device.
6. Open Reminders → Set up notifications and allow notifications in Chrome.
7. Use Send test to verify delivery.

The schedule uses one two-minute QStash schedule (about 720 schedule messages each day). The current QStash Free plan lists 1,000 messages per day; retries and other messages count toward the same allowance. The Redis free tier currently lists 500,000 commands per month. Monitor provider dashboards for current usage and terms.

### Data and privacy

Workspace data stays in the browser. The backend stores subscribed device endpoints and upcoming reminder titles/details so it can deliver push notifications. It does not sync the rest of the workspace across devices. Protect the notification access token and JSON backups. Never add secrets to GitHub source code.

## Deployment

Vercel runs npm run build and serves dist/. API handlers in api/ handle configuration, subscriptions, reminder sync, test push and scheduled delivery.
