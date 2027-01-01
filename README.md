# pinillafitness

A daily check-in. Each day, tap Lift to log a workout, or Stretch to run a timed stretch routine. A calendar shows every check-in, and if a day has none by noon, the phone gets a push notification, and another at 9:30 PM.

## Set it up with Claude

Install [Claude Code](https://claude.com/claude-code), open it in an empty folder, and paste this prompt. On Windows, run Claude Code inside WSL.

```text
Set up pinillafitness from https://github.com/Pinilla/pinillafitness on this computer for me.
Read its README first. Ask me when a step needs a choice, and ask before you
install system software, change the firewall or use sudo.

1. Check that git and Node 24 or later are installed. If not, help me install them. Clone the repo.
2. Run `npm install`, then `npm test`. Stop and tell me if a test fails.
3. Ask me for a username for each person. Give me this command to run myself for each one, so the password stays out of this chat: `read -rs P && echo "$P" | node src/add-user.ts <username>; unset P`. Then start the app with `npm start`.
4. Check that http://127.0.0.1:3400 answers, and have me open it. Set PORT if something else uses 3400.
5. Ask how I want to open it, and set up only that:
   - Only on this computer. This already works.
   - From other devices on my home network. Set HOST=0.0.0.0, allow the port in the firewall for the local network only, and give me the address to open.
   - From anywhere. Keep HOST=127.0.0.1 and put a reverse proxy with HTTPS in front, on a domain I own. deploy/ has an example systemd unit and nginx block. Replace the example.com names, the certificate paths and the path to Node.
6. Ask if it should start when the computer starts, and set that up if I say yes.
7. Finish by telling me the address, how to stop, start and update it, and what to back up.

Things to know:
- Reminders, installing the app on a phone and keeping the screen on need HTTPS, except on the computer that runs the app. Tell me this before I pick how to open it.
- If I want reminders, set PUSH_CONTACT to an `https://` or `mailto:` contact of mine.
- The stretch and lift clips aren't in the repo. The app works without them. Offer to make them with the steps under "Clips".
- The lifts are in public/lifts.js, the workouts in public/workouts.js and the stretches in public/routines.js. Ask if I want to change them, and run the tests again if I do.
- What to back up: the `data` folder, or wherever FITNESS_DATA points.
```

## Accounts

Each person logs in with a username and password and has their own check-ins, stretch times and reminders. Nobody sees anyone else's. Passwords are stored as scrypt hashes in `users.json`. To add a person or change a password, pipe the password into the script, then restart the app:

```sh
echo 'their password' | FITNESS_DATA=./data node src/add-user.ts <username>
```

## Check-ins

A day holds `lift`, `stretch` or both. Check-ins saved before the routines merged hold `lower` or `upper`, and opening an account turns them into `stretch`, with each changed day logged in `changes.jsonl`. Logging a lift checks in `lift`, and "Check in without logging" on the lift page does it with no numbers. Finishing the stretch routine checks in `stretch`, and ending one early asks whether to check in anyway. Tap any past day on the calendar to change it, see its lifts, or log lifts for it.

A past day with no check-in shows as missed, but only from the first check-in ever.

## Lifts

Tap Lift to pick a workout. Full body is six lifts with free weights, logged in pounds. The other four are a 4-day push/pull plan for a cable machine that sits on the floor and shows kilograms for each side, plus a pull-up bar: Push 1, Pull 1, Push 2 and Pull 2. The menu marks the next one in that order. To log or fix a past day, tap it on the calendar and pick the workout there.

The lifts are in `public/lifts.js`, with each one's unit, sets, reps and how much it goes up. The workouts, their order, rests and length estimates are in `public/workouts.js`. Everyone gets the same list. The page saves 0.6 seconds after the last change, and also when the phone hides the page. Saving a workout replaces only that workout's lifts, so a day can hold more than one.

Each lift starts at the weight from the last day it was logged. If every set that day reached the lift's top reps, it starts one step heavier instead: 7 reps and 5 lb for the free weights, and the top of the range and 1 kg for the cable lifts. A cable lift and its free weight version keep separate histories, and pull-ups share one. Before a lift's first log the weight is blank, except pull-ups, which start at bodyweight with 0 lb added. A lift with no reps entered isn't saved.

The set boxes show last time's reps in grey, unless the weight went up. Filling in a set on today's page starts a rest countdown of 90 seconds. Each push/pull workout has a pair of lifts done back to back, so the first one starts no rest and the second starts 60 seconds. The push workouts end with crunches, which also rest 60 seconds. The countdown beeps for the last 3 seconds, beeps and vibrates at the end, and keeps the screen on while it runs.

Each push/pull lift has a "How to" button that opens a looping clip, a diagram of where the platform, bench and your feet go, the muscles it works, and the steps. The text is in `public/how-to.js` and the diagrams are in `public/setup-diagrams.js`.

## Stretch routine

There is one full body routine, and it needs only a wall. The stretches, their cues, the muscles each one targets and which ones are timed per side are in `public/routines.js`. Each stretch starts with a 10-second get-ready countdown, and the second side of a one-sided stretch gets 5 seconds to switch. Holds default to 60 seconds and can be changed on the "Change stretch times" page.

The timer counts from timestamps, so it stays right if the phone stalls the page. The screen stays on during a routine where the browser allows it.

### Clips

The stretch screen and the lift how-tos loop a short muted clip of each exercise, cut from a YouTube demo or the cable machine maker's movement library. The clips belong to the people who filmed them, so they aren't in this repo. `scripts/clip-sources.json` lists each one's YouTube video or file URL, channel, start, end and crop. `scripts/make-clips.ts` downloads them with yt-dlp or curl and cuts the clips with ffmpeg into a folder you name:

```sh
YT_DLP=/path/to/yt-dlp node scripts/make-clips.ts /tmp/clips [clip id ...]
```

Copy the clips into `clips/` in the data folder. The server sends them only to someone logged in, at `/clips/<stretch or lift id>.mp4`, and answers byte-range requests, which phones need to play video. A missing clip hides the video and leaves the rest of the screen as it was. Phones set to reduce motion show the clip's first frame without playing it.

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
| `PUSH_CONTACT` | An `https://` or `mailto:` contact for you, sent to the push services with each reminder. Default `https://example.com` |

The data folder holds `users.json`, `secret` (signs login cookies), `push-key.json` (the VAPID key), `subscriptions.json` (each phone's push endpoint and whose it is) and `reminded.json` (the last reminder date per person). Each person's own data is in `accounts/<username>/`: `checkins.json`, `times.json`, `lifts.json` (weight and reps per lift per day) and `changes.jsonl`, a log of every check-in change.

`deploy/` has an example systemd unit, nginx block and deploy script for a Linux server. They expect Node in `/opt/node`, the app in `/opt/pinillafitness` and a system user named `pinillafitness`.
