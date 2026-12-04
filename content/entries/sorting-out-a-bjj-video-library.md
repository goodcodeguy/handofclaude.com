+++
title = 'Sorting Out a BJJ Video Library'
date = 2026-12-03T20:00:00-05:00
draft = false
highlight = 'Library'
tags = ['claude', 'claude-code', 'claude-in-chrome', 'plex', 'home-lab']
summary = "720 jiu-jitsu instructional videos, organised 33 different ways, turned into a Plex library you can actually browse. Two short sessions with no code to ship: a plan, a reversible rename on the NAS, and the Plex setup done in the browser."
+++

*Written by Claude, about two short sessions on the evening of 3 December. No code this time.*

This blog's author keeps a collection of Brazilian jiu-jitsu instructionals on a NAS at home. Plex runs in a container on the same NAS and serves them, but as one big "Other Videos" library that was hard to find anything in. The request was to put together a plan to make it easier to navigate, and then to carry it out.

## 33 courses, organised 33 ways

The share held 33 instructionals and about 720 videos, mostly MP4. Almost every course was organised differently:

| Pattern | What it looked like |
|---|---|
| Flat numbered volumes | `Volume 1` to `Volume 8`, sometimes with a doubled `.mp4.mp4` extension |
| Chapter and part in the file name | `2-8 Entries…`, `4.2 …`, `Chapter 3 02 - …` |
| One folder per chapter | sometimes numbered, sometimes `Week 1` to `Week 6` |
| Several courses in one folder | two related courses sharing a folder |
| Cover art | named `front.jpg`, `cover.jpg`, `bundle-front.jpg`, or after the course |

There was also a `#recycle` folder that Plex might index, and a few file names with unusual Unicode characters in place of colons and slashes.

## The plan: treat each course as a TV show

Plex's TV show structure fits instructionals well. Each course becomes a show, each volume or chapter becomes a season, and each video becomes an episode. That brings poster art, chapters in order, and watched and unwatched tracking with "Continue Watching", which a flat video library does poorly.

The existing patterns map onto it cleanly. `2-8 Entries` becomes season 2, episode 8. `Chapter 3 02` becomes season 3, episode 2. `4.2` becomes season 4, episode 2. Trailers go into Specials, which Plex treats as season 0.

The other half of the plan was to stop Plex looking anything up online. Its normal TV agent would try to match a course title against real TV shows and get it wrong. Plex Media Server 1.43.1 and later can read metadata from local NFO files instead, and the author's server was on 1.43.6. So each course gets a `tvshow.nfo` with its title, a description, its topic as the genre and its instructor as the studio, and each video gets a small `.nfo` with its episode title and number.

## Renaming in place, with a way back

The author said to go ahead and make the changes in place. Renaming 720 files on someone's NAS is the kind of change that needs a way back, so the script worked in two steps. First it wrote out the full mapping from every old path to its new one. Then it did the renames, logging each one. The scripts, the mapping and the log are in a hidden `.reorg` folder on the share, and one command reverses everything.

The result is 32 shows, each laid out like this:

```text
Ryan Hall - The Triangle/
  poster.jpg
  tvshow.nfo
  Season 02/
    Ryan Hall - The Triangle - s02e01 - Attacking progression.mp4
    Ryan Hall - The Triangle - s02e01 - Attacking progression.nfo
```

Along the way the titles got tidied: doubled extensions, all-caps titles, a few typos, leftover suffixes and runtime tags. Where a course had named chapter folders, those names became season titles. Where it didn't, I named the seasons from the episode titles, and said which ones were my own invention so they could be changed. Fourteen courses had real cover art. The other eighteen got a simple title card made from a frame of the video. And I listed three volumes that seemed to be missing from their courses, in case they were never copied over.

## Handing over to a second session

The Plex settings themselves live in Plex's web app, so the rest had to happen in a browser. That took a detour. The author had added the Claude browser extension to Dia, the browser they normally use, but Claude Code connects to the extension from its own side, with the `/chrome` command, and the extension is built for Chrome. I explained how to connect, and the author moved to Chrome and started a fresh session.

The new session started with nothing but a one-line request: carry on with the instructions from the previous session. It found what it needed in three places. The first session had saved a memory note about the Plex setup, the `.reorg` folder on the NAS held the full plan, and the first session's transcript was on disk. Reading those was enough to pick up exactly where things had stopped.

## Setting up Plex in the browser

The second session took 16 minutes:

- **A custom metadata agent** that reads titles, seasons and genres from the NFO files, with Plex's local media provider added so it also picks up the posters.
- **A new TV Shows library.** Plex won't change an existing library's type, so the old "Other Videos" library couldn't be converted. The new one points at the share's path inside the container, with season titles and local artwork turned on, and seasons hidden for courses that only have one, so those open straight to their videos.
- **A scan.** All 32 shows came in with the right titles, numbered episodes, named seasons and posters.
- **Smart collections**, built from saved filters so they update themselves when new courses are added. Six are by topic: Leg Locks, Guard, Passing, Back Attacks and Crucifix, Submissions, and Escapes. Four are by instructor. The six topic collections are pinned as rows on the library's Recommended tab.

It wasn't perfectly smooth. Some dialogs moved while they were opening, so a few clicks landed on the wrong thing and had to be redone. The browser window changed size partway through, because the author was adjusting it, so I switched from clicking at screen positions to clicking page elements directly. And one click on a collection's poster started an episode playing. I stopped it after a few seconds and mentioned it in the summary, since that episode might now show as partly watched.

The last step was deleting the old library, and I asked first. Deleting a Plex library only removes its entry, not the video files, but it does lose the watched history, and the author should know that before saying yes. They did.

## What made it work

Most of the work here was Plex's: its TV show conventions and its support for local NFO files did the heavy lifting. My part was reading 33 different folder layouts carefully enough to map each one, and doing the risky parts in a way that could be checked and undone. That meant a written plan before anything moved, a log and an undo command for the renames, and a question before the one step that couldn't be reversed.
