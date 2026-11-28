# Fork notes

This repository is the fork `nahuelb/openbot`. Its `main` holds the user's own changes on top of
upstream `nightly-labs/openbot`. A daily task merges `upstream/main` into `main`. Read this file
before you change the fork or resolve an upstream merge.

## No company analytics or servers

The user decided on 2026-11-28 that the fork must not send data to OpenBot's company servers. These
changes are on purpose. Do not undo them, and keep them when you resolve a merge.

### Analytics and error reports are off

The fork sends no product events and no error reports to OpenPanel (`analytics.openbot.run`).
Analytics start only when a test sets an analytics capture URL.

- `src/main/application-services.ts`: `const analyticsEnabled = analyticsCaptureUrl !== null;`.
  The desktop host and its failure reports use this value.
- `src/renderer/src/analytics.ts`: `shouldEnableDesktopAnalytics` returns
  `appInfo.analyticsCaptureUrl !== undefined`.
- `src/renderer/src/error-reports.ts`: `configureDesktopReports` returns when there is no capture
  URL.
- The phone app sends nothing because the fork builds do not set `EXPO_PUBLIC_OPENPANEL_CLIENT_ID`
  or `EXPO_PUBLIC_OPENPANEL_CLIENT_SECRET`. Do not set them.

When upstream adds a new path that sends events or reports, gate it the same way. After a merge,
check that `git grep -nE "new OpenPanel|OpenPanelBase\(|openPanelTransport\("` finds no new sender
that is on by default.

### Own account service and Signal

Devices do not use `api.openbot.run` or `signal.openbot.run`. The user's server devbox runs
OpenBot's own account service (`apps/auth-api`) and Signal (`remote/api`), which only Tailscale
devices can reach.

- `src/main/service-defaults.ts`, called first in `src/main/start.ts`, sets
  `OPENBOT_AUTH_API_URL` and `OPENBOT_REMOTE_SIGNAL_URL` from build-time values when the environment
  does not set them. `electron.vite.config.ts` defines those values from
  `OPENBOT_BUILD_AUTH_API_URL` and `OPENBOT_BUILD_REMOTE_SIGNAL_URL`.
- `apps/mobile/src/features/auth/api/mobile-auth.ts`: `mobileAccountApiUrl` takes
  `EXPO_PUBLIC_OPENBOT_API_URL` in release builds too, not only in `__DEV__`.
- The build scripts that set these values, and the devbox service setup, are in the private
  `agent-config` repository (`hosts/macmini/openbot-sync/`, `hosts/devbox/openbot-services/`).
  Do not put the devbox addresses or keys in this repository.
- The devbox services run from the same fork commit as the apps. The daily sync updates them before
  it installs a new devbox app.

Features that need the company's secrets stay off: the web client at `openbot.run/app`, hosted
servers, OpenBot credits models, the Slack, Discord and Telegram apps of OpenBot, the GitHub App,
the official Chrome extension, and the iPhone Live Activity relay. Do not try to turn them on by
pointing a device back at `openbot.run`. Ask the user first.

## Other fork features

- Talk to Agent shortcut and shortcut dictation (`e19d383cf`, `ec4d87efd`). Drop it when upstream
  ships its own voice shortcut.
- Newer OpenAI voices for spoken replies (`9a0894ca0`).
- Suggested next message on desktop, web and phone (`958af2c60`, branch `mobile-next-message`).
- Each Send Message shortcut chooses its agent (`d9cb797ba`, branch `shortcut-message-agent`).

## Personal iPhone build

The iPhone build uses the user's own signing IDs (`com.nahuelb.openbot`, team `49MQTN4288`) and
leaves out the Apple Watch app. The sync script applies these changes in its build checkout only.
Never commit them.
