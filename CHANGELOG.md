Setly: offline workout tracker (installable web app) with templates, rest timers, history and an exercise library.

Repo:   setly
Remote: git@github.com:IBZMAN/setly.git

---

## Patch Set 10
Warning sound when the rest timer reaches 10 seconds.

- 2027-01-02T20:36:00Z — js/core/device.js — new restWarning sound (two short 740 Hz beeps)
- 2027-01-02T20:36:00Z — js/core/rest-timer.js — play the warning once per countdown at 10 seconds left; re-armed when the timer is pushed back above 10 seconds
- 2027-01-02T20:36:00Z — service-worker.js — cache version v12

## Patch Set 9
Fix buttons that stopped responding and remove the confirmation when cancelling a workout.

- 2026-12-30T14:20:00Z — js/ui/navigation.js, js/main.js — redraw the tabs whenever a screen closes so cards never point at replaced data
- 2026-12-30T14:20:00Z — js/main.js — mini workout bar updated in place instead of rebuilt every second; reset page scroll after the keyboard closes; re-request wake lock on return
- 2026-12-30T14:20:00Z — js/workout/workout-actions.js — Cancel Workout no longer asks for confirmation
- 2026-12-30T14:20:00Z — css/base.css, css/tabs.css — touch-action manipulation; index rail no longer overlaps the picker select marks
- 2026-12-30T14:20:00Z — service-worker.js — cache version v11

## Patch Set 8
Uniform spacing and control sizes across every screen.

- 2026-12-30T14:00:00Z — css/base.css — spacing scale, control heights and radii as shared variables; equal 20px page padding on headers and content
- 2026-12-30T14:00:00Z — css/components.css, css/workout.css, css/tabs.css — rewritten to use the shared variables (44px controls, 50px buttons, 36px small pills, 12px gaps, one card radius), dead Profile and Store styles removed
- 2026-12-30T14:00:00Z — service-worker.js — cache version v10

## Patch Set 7
Stop the page drawing under the iPhone status bar (the blur over the top buttons) and add backup and restore.

- 2026-12-30T13:45:00Z — index.html — opaque black status bar instead of translucent, so content starts below the Dynamic Island area
- 2026-12-30T13:45:00Z — css/base.css — removed the minimum top inset workaround
- 2026-12-30T13:45:00Z — js/data/backup.js, js/exercises/exercises-tab.js — Export Backup and Import Backup in the Exercises menu
- 2026-12-30T13:45:00Z — service-worker.js — cache version v9 and new file in the cache list

## Patch Set 6
Violet theme.

- 2026-12-30T13:30:00Z — css/base.css, css/components.css, css/tabs.css, css/workout.css — violet palette, white text on filled buttons, violet exercise art
- 2026-12-30T13:30:00Z — icons/, index.html, manifest.webmanifest — violet app icon and theme colors
- 2026-12-30T13:30:00Z — service-worker.js — cache version v8

## Patch Set 5
Sound effects for starting a workout and completing or unchecking a set.

- 2026-12-30T13:15:00Z — js/core/device.js — named sound patterns (workout start, set complete, set undone, rest finished) played with WebAudio
- 2026-12-30T13:15:00Z — js/workout/set-row.js, js/workout/workout-session.js, js/core/rest-timer.js — play the sounds on check, uncheck and workout start
- 2026-12-30T13:15:00Z — service-worker.js — cache version v7

## Patch Set 4
Move the tab bar closer to the bottom edge of the screen.

- 2026-12-30T13:05:00Z — css/base.css — tab bar reserves 40 percent of the bottom safe area instead of all of it
- 2026-12-30T13:05:00Z — service-worker.js — cache version v6

## Patch Set 3
Add the 5-day home workout templates and fix buttons under the Dynamic Island being untappable.

- 2026-12-30T12:55:00Z — js/data/home-program.js — new folder with five templates (Monday to Friday) and rep targets as notes
- 2026-12-30T12:55:00Z — js/data/migrations.js, js/core/store.js — upgrade saved data once (version 2) to add the folder, templates and missing exercises
- 2026-12-30T12:55:00Z — js/data/library-extra-lifting.js, js/data/seed-data.js — added Wall Push Up, Counter Push Up, Single Arm Bicep Curl (Dumbbell); seed includes the program
- 2026-12-30T12:55:00Z — css/base.css — reserve a minimum top inset on touch devices and raise header z-index
- 2026-12-30T12:55:00Z — service-worker.js — cache version v5 and new files in the cache list

## Patch Set 2
Remove the Profile and Store tabs and the example templates.

- 2026-12-30T12:40:00Z — js/constants.js, js/main.js — tab bar reduced to History, Start Workout, Exercises
- 2026-12-30T12:40:00Z — js/profile/ — deleted Profile and Store tabs
- 2026-12-30T12:40:00Z — js/data/example-templates.js, js/templates/start-tab.js, js/templates/template-card.js — deleted example templates and their menu branch
- 2026-12-30T12:40:00Z — js/core/icons.js, js/history/share.js, js/core/workout-factory.js — removed unused icons, import and property
- 2026-12-30T12:40:00Z — service-worker.js — updated cached file list, cache version v3

## Patch Set 1
Initial version of the app.

- 2026-12-30T12:15:00Z — index.html, manifest.webmanifest, service-worker.js, icons/ — installable shell with offline cache
- 2026-12-30T12:15:00Z — js/core/ — state store, formatting, set field rules, stats and PR counting, rest timer
- 2026-12-30T12:15:00Z — js/data/ — exercise library (about 530 lifting exercises), generated exercise art, seed data, example templates
- 2026-12-30T12:15:00Z — js/workout/ — active workout screen, set rows, exercise menu, warm-ups, supersets, finish flow
- 2026-12-30T12:15:00Z — js/templates/, js/history/, js/exercises/, js/profile/ — Start Workout, History, Exercises, Profile and Store tabs
- 2026-12-30T12:15:00Z — css/ — dark theme styles
