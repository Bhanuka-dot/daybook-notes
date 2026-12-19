# Daybook Notes (offline)

My own notes app for work and personal lists. Works with no internet after the first open. Data stays on the phone.

## Notes and how they work
**Work**
| Note | How it works |
|---|---|
| Team briefing | Checklist. Ticked points move down. Only the last 5 ticked stay. |
| New tasks | Checklist. Ticked tasks wait at the bottom. When 10 are ticked, they move to Completed works, by the date each was ticked. |
| Completed works | Done tasks grouped by date, newest first. |
| OXA & OSL | Normal points under two headings, OXA and OSL. |
| Purchasing list | Checklist for this month. Ticked items stay in place. **Done · start next month** keeps this month below as a record and carries only the not-ticked items to the new month. |
| Meeting note | Normal points, no ticks. |
| My reminder | Free note: switch any line between tick, point and text. |

**Personal**: Shopping list, To do list (checklists).

Add your own: **New note** card → Checklist, List or Free note. Long-press a card to rename, move to Work/Personal, reorder or delete (Undo).

## Adding fast
Tap **+** → type one item per line → tap the note. For OXA & OSL tap **OXA** or **OSL**.

iPhone Shortcut link: `…/daybook-notes/#add=Your text&to=team`
- `to` = any word of a note's name (`team`, `tasks`, `purchasing`, `meeting`, `reminder`, `shopping`), or `oxa` / `osl`.

## Install
1. GitHub → this repo → Settings → Pages → branch `main`, folder `/ (root)` → Save.
2. On the iPhone open `https://bhanuka-dot.github.io/daybook-notes/` in **Safari** → Share → **Add to Home Screen**.

## Backup
⋯ on the home screen → **Save backup file** (Work and Personal, Work only, or Personal only) → Save to Files / iCloud Drive. Every Friday the app reminds you.
New phone: ⋯ → **Restore from file**. Restore merges: the newest edit of each note wins.
Deleting the Home Screen icon or clearing Safari data deletes the notes, so keep backups.

## Releasing a change
Edit the files, change `VERSION` in `sw.js` (e.g. `notes-v2`) and in `app.js`, push to `main`. Phones update the next time they open online.

No real notes are in this code; they live only on the phone and in your backup files.
