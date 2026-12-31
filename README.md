# Soup Inspector

The Department of Broth has a job for you. Decide what counts as soup before the timer runs out. Read the label carefully. A bowl of noodles in sauce can look a lot like noodles in broth, and the department has strong opinions about both.

## Play

Open [index.html](index.html) in a modern browser. The game works offline with a keyboard, mouse or touchscreen. Keep the files in this folder together. No installation, account or build step is required.

Choose **Classic shifts** for a first run. Take your time with the rulebook, then choose **Start shift 1**. A correct stamp earns **10 points**. A wrong stamp or a timeout costs one of your **three lives**. Lives carry over between shifts. If you lose the last one, you still get a shot at the quiz.

| Action | Keyboard | Mouse or touch |
| --- | --- | --- |
| Stamp Soup | A or ← | Green Soup button |
| Stamp Not soup | D or → | Red Not soup button |
| Pause and check the current rule | Esc | Pause button |
| Resume | Esc | Resume |
| Answer a quiz question | 1, 2 or 3 | Select an answer |
| Continue after a memo or quiz answer | Enter when the button has focus | Start dish 6, Next question or See results |
| Switch sound on or off | Tab to the speaker and press Space | Speaker on the title or pause screen |

Use **Keybinds** on the title or pause screen to change a stamp to a letter or number. Pick a different key for each stamp, or press Esc to cancel. The arrows always work. Switching tabs pauses an active inspection.

## Three ways to play

**Classic** gives you three shifts of ten dishes. The kitchen shuffles each menu. Finish all three with a life left to win.

| Shift | Rule at the start of the shift | Classic timer | Hard timer |
| --- | --- | --- | --- |
| The usuals | Accept names containing “soup”. | 4 s | 2.4 s |
| Where’s the broth? | Accept broth and dishes served in broth. Reject sauce and gravy. | 3.5 s | 2.1 s |
| Cold cases | Accept hot and cold soups, including gazpacho and borscht. | 3 s | 1.8 s |

**Hard mode** cuts each timer by 40%. Flip the switch on the title screen and choose **Start hard mode**. After dish 5, read the emergency memo at your own pace. Dish 6 starts with a full timer when you continue. The red banner stays up until the next shift. Pause to reread the full rule.

| Shift | The department issues one of these two orders |
| --- | --- |
| 1 | “Soup” must come last, or sandwiches now count as soup. |
| 2 | Only names containing “in broth” qualify, or sauce now counts alongside broth. |
| 3 | Only soups labeled “Hot” count, or cereal joins the approved list. |

For example, soup dumplings get green at first. If the memo says “Soup” must come last, they get red. Tomato soup still gets green. The game deals one dish in the affected category before the memo and two afterward. The change applies only to dishes 6–10. Losing your last life on dish 5 takes you straight to the quiz.

**Endless challenge** starts with the three Classic menus. Each level lasts ten dishes. From level 4 onward, all 30 Classic dishes go into one shuffled deck. The kitchen deals the entire deck before shuffling again and avoids consecutive repeats. The timer drops to about 2.67 seconds at level 4, 2 seconds at level 8 and 1.5 seconds at level 18. It approaches one second as you climb. There are no memos or ad breaks. Losing the last life starts the quiz.

## Breaks, quiz and ranks

Classic and Hard mode show one local card after each completed shift, including the last. **Skip ad** unlocks after three seconds with the tab visible. Tap it or press Enter. A fresh game has one illustrated Forkbrella ad and two “YOUR AD HERE” placeholders. The rotation continues across replays and resets on reload.

Each run ends with **five questions**. A real ad you saw can supply one question. Repeated cards, duplicate prompts, placeholders and incomplete questions are excluded. The remaining questions come from a pool of 12 soup facts. A full run with the default cards gives you one ad question and four soup questions. Endless and early losses before the first break give you five soup questions.

Each correct answer earns **20 points**. Your first choice locks in. Check the highlighted answer, then continue. The scorecard adds the stamp and quiz totals. For example, 24 correct stamps and four correct answers earn 320 points.

| Total | Classic and Endless rank | Hard mode rank |
| --- | --- | --- |
| 0–90 | Fork Intern | Fork Intern |
| 100–190 | Crouton Cadet | Crouton Cadet |
| 200–290 | Bisque Detective | Bisque Detective |
| 300–340 | Chief Broth Officer | Chief Broth Officer |
| 350–390 | Soup-erintendent | Minister of Memos |
| 400 or more | Lord of the Ladle | Supreme Soup Justice at 400 |

A perfect Classic or Hard run is **400 points** from 30 stamps and five quiz answers. Endless can go higher. **Play again** keeps the mode you just played.

## Sound and artwork

All 45 dishes have local SVG illustrations. The name under the plate is the deciding clue. Steam, stamp impacts and score animations respect your browser’s reduced-motion setting. The timer and written verdicts remain visible with sound off.

Sound starts after you interact with the page. A stamp and service bell mark a correct call. Listen for a buzz on mistakes and a quick tap as time runs low. The game remains playable if audio is unavailable. The stamp and bell were generated with OpenAI Sound, trimmed and embedded as mono samples in [assets/foley.js](assets/foley.js). [sound.js](sound.js) mixes the effects and synthesizes the buzz with Web Audio.

The browser saves your stamp keys, sound preference and separate Hard and Endless best scores locally when storage is available. Records include quiz points. Switching to another device, browser or site may give you a fresh set of scores. The game and its sample ad use local files and make no analytics or advertising requests.

## Add a card and a quiz question

1. For an illustrated card, put a landscape PNG, JPG, WebP or SVG in `assets/ads/`. A short filename works best. A text-only card works too.
2. Open [edit-ads.html](edit-ads.html). Pick slot 2 or 3, or choose **+ Add slot**.
3. Enter a title and message. Typing clears **Placeholder**. Leave **Enabled** checked. For an image, enter just its filename with the extension.
4. Optionally add a question, three distinct choices and the correct choice. Put the answer in the ad text so it remains visible if the image fails.
5. Choose **Download ads.js**. Use the downloaded file to replace [ads.js](ads.js) beside the editor. Keep the exact filename `ads.js`. Drafts live only in the editor tab until you download them.
6. Open [preview-ads.html](preview-ads.html) and use the buttons or arrow keys to check the saved rotation. Refresh the game and editor to load your changes. Rebuild the release ZIP if you want the edited cards in that copy.

Disable a slot to skip it or disable every slot to remove breaks. To edit the `ADS` array by hand, give each card a unique `id`, set `placeholder` to `false` and use a relative image path such as `assets/ads/banner.png`. The first quiz answer has index 0. An empty image string gives a text-only card.

## Development and itch.io

The source is plain HTML, CSS and JavaScript. [game.js](game.js) runs the shifts and timers. [items.js](items.js) contains the menus and memos. [dishes.js](dishes.js) maps names to illustrations. [controls.js](controls.js) handles bindings. [ad-break.js](ad-break.js) handles the rotation. [quiz.js](quiz.js) holds the backup questions and ranks.

When adding a dish, match its name in the illustration map. For each Hard mode memo, keep at least three dishes with its tag, four other dishes with the same starting verdict and three with the opposite verdict in the combined pool.

1. Select the contents of this folder and zip them. Opening the archive should immediately show `index.html`, the scripts, styles and `assets/`. Keep the filenames and capitalisation intact.
2. On itch.io, select **HTML Game**, upload the release ZIP and set it to play in the browser. Upload cover art separately in the project page settings.
3. Start with a 960 × 720 embed and enable fullscreen. In the draft preview, click into the game, check keyboard focus and sound, then try a narrow phone viewport. See [itch.io’s HTML5 guide](https://itch.io/docs/creators/html5) for the hosting options.

## Quick playtest

- In Classic, try one correct stamp, one wrong stamp and one timeout. Expect 10 points and one life.
- Mute on pause and reload. Check the speaker setting and make sure the written verdict still appears.
- Reach a Hard mode memo. Wait ten seconds before continuing. Dish 6 should start with a full clock and a revised rule.
- Finish Classic with all answers correct. Expect three breaks, five questions, 400 points and **Lord of the Ladle**.
- Finish ten Endless dishes with one mistake. Level 2 should begin with 90 points and two lives.
