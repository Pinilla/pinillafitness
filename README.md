# pinillafitness

A daily check-in at fitness.pinillaweb.org. Each day, tap Lift to log a workout, or Stretch to run a timed stretch routine. A calendar shows every check-in, and if a day has none by noon, the phone gets a push notification, and another at 9:30 PM.

## Accounts

Each person logs in with a username and password and has their own check-ins, stretch times and reminders. Nobody sees anyone else's. Passwords are stored as scrypt hashes in `users.json`. To add a person or change a password, pipe the password into the script, then restart the app:

```sh
echo 'their password' | FITNESS_DATA=./data node src/add-user.ts <username>
```

## Check-ins

A day holds any of three activities: `lift`, `lower` (lower body stretch) and `upper` (upper body stretch). Logging a lift checks in `lift`, and "Check in without logging" on the lift page does it with no numbers. Finishing a stretch routine checks in that routine, and ending one early asks whether to check in anyway. Tap any past day on the calendar to change it, see its lifts, or log lifts for it.

A past day with no check-in shows as missed, but only from the first check-in ever.

## Lifts

The lifts, their order and how much each goes up are in `public/lifts.js`. Everyone gets the same list. Each lift has a weight and three sets of reps. The page saves 0.6 seconds after the last change, and also when the phone hides the page.

Each lift starts at the weight from the last day it was logged. If that day had 7 or more reps on all three sets, it starts 5 lb higher instead. Before a lift's first log the weight is blank, except pull-ups, which start at bodyweight with 0 lb added. A lift with no reps entered isn't saved. To start from an old log, log it on its past day from the calendar.

The set boxes show last time's reps in grey, unless the weight went up. Filling in a set on today's page starts a 90-second rest countdown. It beeps for the last 3 seconds, beeps and vibrates at the end, and keeps the screen on while it runs.

## Stretch routines

The stretches, their cues and which ones are timed per side are in `public/routines.js`. Each stretch starts with a 10-second get-ready countdown, and the second side of a one-sided stretch gets 5 seconds to switch. Holds default to 60 seconds and can be changed on the "Change stretch times" page.

The timer counts from timestamps, so it stays right if the phone stalls the page. The screen stays on during a routine where the browser allows it.

## Reminder

Each phone turns reminders on from the home page, which subscribes it to web push. A phone's reminders belong to whoever is logged in on it. Each phone also sends its time zone, so the reminders come at noon and 9:30 PM where the phone is. A phone that hasn't sent one follows the server's clock. The server checks every minute. Once a reminder time has passed on a phone, and its person has no check-in for that day, the phone gets one reminder for that time. A lift and a stretch both count as a check-in. If the server was down at noon and comes back after 9:30 PM, the phone gets one reminder, not two. The push carries no data, and the service worker shows a fixed notification. The server drops subscriptions the push service reports gone and logs each one. When Chrome replaces a phone's subscription, the service worker sends the new one to the server.

## Running

Node 24 runs the TypeScript directly. The app has no runtime dependencies. oxlint and Prettier are dev dependencies for formatting only.

```sh
npm start
npm test
npm run format
```

`npm install` also turns on a pre-commit hook, `.githooks/pre-commit`. It runs `npm run format`, stages the fixes in files you staged in full, and stops the commit if `npm run check-format` still fails.

| Variable       | Meaning                                                     |
| -------------- | ----------------------------------------------------------- |
| `FITNESS_DATA` | Data folder, default `./data`                               |
| `PORT`, `HOST` | Default `3400` on `127.0.0.1`                               |
| `PUSH_CONTACT` | The VAPID contact, default `https://fitness.pinillaweb.org` |

The data folder holds `users.json`, `secret` (signs login cookies), `push-key.json` (the VAPID key), `subscriptions.json` (each phone's push endpoint and whose it is) and `reminded.json` (the last reminder date per person). Each person's own data is in `accounts/<username>/`: `checkins.json`, `times.json`, `lifts.json` (weight and reps per lift per day) and `changes.jsonl`, a log of every check-in change.
