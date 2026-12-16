# STRATA phone checklist (Phase 19.7)

Do these on your own phone, in order, on the live site: **https://binayak-sahu.github.io/Mining-2024/**. It takes about 15 minutes. Use Chrome on Android (or Safari on iPhone).

If a step fails: open the top-bar **T** button → **Inspector Mode** → **Report this screen**, type what went wrong, then Profile → **Export reports** and upload the file to `reports/inbox/` on GitHub (Add file → Upload files). The next /phase19 run picks it up.

Before you start, if you want to keep your current progress safe: **T → Export progress** (step 15 tests this anyway).

| # | Do this | Pass looks like |
|---|---|---|
| 1 | Open the live site in the browser. | Home shows the current unit's title, the unit carousel and a green **Start** button, all on the first screen. No sideways scrolling. |
| 2 | Browser menu → **Install app** (Android) or Share → **Add to Home Screen** (iPhone). | A STRATA icon appears on the home screen. |
| 3 | Open STRATA from that icon. Wait about 30 seconds on Wi-Fi or data. | It opens full screen (no browser address bar), the same Home screen as step 1. |
| 4 | Tap **Start**. | A lesson opens with a question and option tiles; the **Check** button is visible at the bottom without scrolling. |
| 5 | Pick a wrong option, tap **Check**. | A short strip appears at the bottom with the reason. The options do not jump. No "Try again" button: you can tap another option straight away. |
| 6 | Tap the right option, then **Check**. | A green strip with the explanation; the button now says Continue. One heart was lost for the wrong answer, none for the right one. |
| 7 | Play to a sim screen (a drawing with a slider or tiles) and move the slider. | Labels on the drawing are readable without zooming; the readout changes as you drag; the page does not scroll sideways. |
| 8 | Tap **Exit lesson**, then the bottom **Path** tab. | Back on Home; the lesson you were in shows progress. |
| 9 | Home → **Law books** → **Coal Mines Regulations, 2017** → any open stop. | The stop opens with a question, regulation numbers under the title and a **Check** button. |
| 10 | Answer it, then tap **More: notes**. | A sheet slides up with notes; it closes by swiping down or tapping outside. |
| 11 | Back to the law books → **Numbers drill · CMR 2017** → **The whole book** → **Start drill**. Answer two questions. | Each answer shows right or wrong straight away; no blank or cut-off option. |
| 12 | Bottom **Exam** tab → **Start mock exam** (or a DGMS paper → **Start paper (a)**). Answer one question, then leave. | The timer runs; the question and options fit the screen. (Exam bugs go to Phase 18.) |
| 13 | Turn on **aeroplane mode**. Close STRATA fully and reopen it from the icon. | Home opens normally. |
| 14 | Still offline: open a lesson you have **not** opened before, a law stop and the **Codex** tab. | All three open. No "Something went wrong" or offline dinosaur. Turn aeroplane mode off. |
| 15 | **T** (top bar) → **Export progress**. | A file `strata-progress-<date>.json` is saved to Downloads. |
| 16 | **T** → **Restore from backup** → pick that file. | A message says "Imported (merge): … XP, … lessons, … Codex sheets"; your XP and finished lessons are the same as before (merging your own backup adds nothing). |
| 17 | **T** → **Repair app**. | It says "Repairing…", then the app reloads (stay online for this one: it re-downloads the offline files); your progress is still there (check Home and Profile). |
| 18 | **T** → **Profile and settings** → switch **Daylight / Shift mode** (theme), and flip the sound switch off and on. | The theme changes at once and every screen stays readable; the switch track moves and shows on/off by its colour and thumb. |
| 19 | Open any screen in **Shift mode** (dark) and tap through one lesson screen. | No white flashes, no text that is hard to read. |
| 20 | Profile → **Inspector Mode** on → Profile shows **Export reports**. If any auto reports are listed, export them and upload to `reports/inbox/`. Turn Inspector Mode off. | Usually "no reports". An entry starting `auto: Minified React error #418` is the known rare start-up glitch (harmless, logged so it can be traced). |

When done: tell the next run "phone check passed", or upload the reports. Write the phone model and browser in the report note.
