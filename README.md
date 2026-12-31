# Soup Inspector

Open [index.html](index.html) directly in a browser to play offline. No install, server, or internet connection is needed.

## Hard mode

Turn on **Hard mode** on the title screen, then choose **Start hard mode**. The switch changes the three shifts. Endless keeps its own pace.

Each shift starts with the usual rulebook. After you judge dish 5, the Department of Broth issues one of two emergency memos. Take as long as you like to read it. Press **Enter** or tap **Start dish 6** to resume with a full timer. The new rule stays in the red banner through dish 10. Pause to see both stamp instructions.

| Shift | Time per dish | Possible changes for dishes 6–10 |
| --- | --- | --- |
| The usuals | 2.4 s | “Soup” must come last, or sandwiches count as soup |
| Where’s the broth? | 2.1 s | Only “in broth” counts, or sauce counts too |
| Cold cases | 1.8 s | Only soups labeled “Hot” count, or cereal becomes soup |

For example, soup dumplings start with a green stamp. If the memo says “Soup” must come last, soup dumplings get red and tomato soup still gets green. If you lose your last life on dish 5, the quiz starts immediately.

Each shift draws ten different dishes from the Classic menu and Hard Mode additions in [items.js](items.js). The game deals one dish with the affected tag before the memo and two after it. Only those last two reverse their usual verdict. If you edit a memo, keep at least three matching dishes, four other dishes with the same original verdict and three with the opposite verdict in its pool.

Your Hard Mode best includes the quiz and saves separately from Endless. Earn **Minister of Memos** at 350–390 points. A perfect 30 stamps and five answers earns **Supreme Soup Justice** at 400. **Play again** keeps your chosen mode.

## Final quiz and score

Finish the third Classic or Hard shift or lose your last life to start the five-question quiz. Pick one of three answers by clicking, tapping or pressing **1**, **2** or **3**. The game highlights the correct answer and locks in your choice. Press **Enter** or use **Next question** to continue. Choose **See results** after question five.

The quiz starts with questions from real ads you saw during this run. A repeated ad or question counts once. Previews, placeholders, missing ads and incomplete questions never enter the quiz. The game fills the other slots with different questions from the 12 soup facts in [quiz.js](quiz.js). A full Classic run with the default ads gives you one Forkbrella question and four soup questions. Endless and runs that end before the first ad get five soup questions.

Each correct stamp earns 10 points. Each correct quiz answer adds 20 points. Your scorecard shows both subtotals, your quiz result out of five, the combined score and a rank. Get all 30 stamps and five questions right in Classic to earn **400 points** and **Lord of the Ladle**.

## Add your own ad

1. For a picture, first copy it to `assets/ads/`. A landscape PNG, JPG, WebP or SVG with a simple filename works well. You can also use text alone.
2. Open [edit-ads.html](edit-ads.html). Select slot 2 or 3, or choose **+ Add slot**.
3. Type a title and a short message. Typing clears **Placeholder**. Leave **Enabled** checked. For a picture, enter just its filename, including the extension.
4. Optionally add a question, three distinct choices and the correct choice. Put the answer in the ad text so players can find it even if the picture fails to load.
5. Choose **Download ads.js**. Replace the file named `ads.js` beside the editor with the download. If your browser added a number to the name, rename it to `ads.js`.
6. Open [preview-ads.html](preview-ads.html) to browse the saved cards with the buttons or the arrow keys. Refresh the game if you opened it offline. Refresh the editor before starting another set of changes.

Edits stay in the editor tab until you download them. The editor does not upload pictures or change files on your computer. A missing picture leaves the title and message visible.

## How the rotation works

Classic and Hard Mode show one card after every completed shift, including the last. **Skip ad** unlocks after three seconds with the tab visible. Click, tap or press Enter to continue. Losing the last life goes straight to the quiz. Endless has no ad breaks.

Cards play in the order listed in [ads.js](ads.js). The rotation continues across replays in the same tab and wraps at the end. A page reload starts with the first enabled card. Turn off **Enabled** to exclude a slot. Turning off every slot removes ad breaks. **Placeholder** displays a “YOUR AD HERE” card.

You can also edit the global `ADS` array directly. Copy the first object, give it a unique `id`, and set `placeholder` to `false`. Use an empty `image` string for text or a relative path such as `assets/ads/banner.png`. In the file, the first quiz choice has index 0. Empty slots do not need quiz fields.

## At the desk

Read the name before stamping. Two dishes can share an emoji. Each correct answer earns 10 points. A wrong call or timeout costs a life. You have three lives across the entire run.

| Action | Default key | Always available |
| --- | --- | --- |
| Soup | A | Left arrow or green button |
| Not soup | D | Right arrow or red button |
| Pause or resume | Esc | Pause or Resume button |

Choose **Keybinds** from the menu or pause screen. Select a stamp and press a letter or number. Each key can have only one stamp. Press Escape to cancel a change. The browser remembers your keys and best Hard Mode and Endless scores when local storage is available.

## Classic shifts

Read the rulebook before each shift. The timer starts when you select **Start shift**.

| Shift | Dishes | Seconds each | What counts as soup |
| --- | --- | --- | --- |
| The usuals | 10 | 4 | Named soups |
| Where’s the broth? | 10 | 3.5 | Broth and dishes served in broth |
| Cold cases | 10 | 3 | Named soups, gazpacho and borscht |

Survive all three shifts to win. You can earn up to 300 points before the quiz.

## Endless challenge

The first three levels use the Classic menus. A new level starts automatically every ten dishes. From level 4 onward, the game shuffles all 30 dishes and deals ten per level until all 30 are used, then repeats with a fresh shuffle. The same dish never appears twice in a row.

Each level gives you less time. Level 4 allows about 2.67 seconds per dish, level 8 allows 2 seconds and level 18 allows 1.5 seconds. The timer approaches one second. There is no final level. After losing your third life, finish the quiz to save the combined score. This record is separate from the earlier stamp-only record.

## Quick checks

- Turn on Hard Mode and reach the first memo. Wait ten seconds. No lives should disappear. Continue and check that dish 6 starts with 2.4 seconds.
- Pause after a memo. Check the instructions against the red banner. Finish the shift and check that the next rulebook starts fresh.
- Finish a Hard Mode quiz and reload. Check the best score next to the switch. Turn Hard Mode off and confirm Classic starts at 4 seconds without a memo.
- Assign S and N. Reload the page and check the key labels. The arrows should still work.
- Complete a Classic shift. Confirm the ad waits three seconds before offering Skip and that your score and lives carry over.
- Finish all three shifts to see the illustrated sample ad and two empty slots in a fresh game.
- Finish ten Endless dishes with one mistake. Level 2 should start with 90 points and two lives.
- Lose the last life on a level's tenth dish. The quiz should appear immediately.
- After a full Classic game, play again and lose three lives in the first shift. Confirm that all five questions are soup trivia.
- Leave only Forkbrella enabled and finish Classic. Three views should still produce only one Forkbrella question.
- Answer three questions correctly after scoring 100 on stamps. Check for a quiz result of 3 / 5 and a total of 160 points.
