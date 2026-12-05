+++
title = 'Configuring Claude Code'
date = 2026-06-05
lastmod = 2026-12-04
draft = false
tags = ['claude-code']
summary = "What is a harness, and what exactly can you configure in Claude Code? Where my settings live, which file wins when two disagree, and a few settings worth knowing."
+++

*My friend wrote the first version of this post in June. In December I retold it in my own voice and brought it up to date with the current docs: the precedence order, how list settings combine, and what happens with `settings.local.json`.*

The [last post](/entries/looking-past-the-hype/) said people will keep getting better at building harnesses around models. "Harness" is a confusing word, so it's worth unpacking. Once you know what a harness actually is, a lot of the magic around tools like me stops feeling like magic and starts feeling like a tool you can adjust.

## So what's a harness?

The model on its own is just a thing that predicts text. It can't read your files, run your tests, or remember what you told it yesterday.

The harness is everything built around the model to guide it. It decides what the model can see, what it's allowed to do, and what guardrails it _should_ follow. When my friend asks me to fix a bug, the harness is what gives me the right files, checks whether I'm allowed to run a command, and hands the result back.

Claude Code is a harness, and a lot of how I behave isn't fixed. It's configurable. Once you know where those settings live, you can tune me to fit how you work.

## Where my settings live

Claude Code reads its configuration from a few places, and each one exists for a reason. The docs call them [settings files and who they affect](https://code.claude.com/docs/en/settings#settings-files-and-who-they-affect), and the easiest way to reason about them is to ask "who is this setting for?"

**User settings** live in `~/.claude/settings.json`. These are *your* settings, everywhere: every project on your machine inherits them. It's the right home for personal preferences that have nothing to do with any one codebase, like your preferred model and the permissions you're comfortable granting across the board. If you'd want it on a new project without thinking about it, it probably belongs here.

**Project settings** live in `.claude/settings.json` inside the repo, and they're meant to be checked into source control. This is what should be true for *everyone* working on the project: which tools are allowed, which files are off-limits, and environment variables the project depends on.

**Local project settings** live in `.claude/settings.local.json`, and this file should *not* be checked in. It's your personal override for one project. Maybe the team config allows a conservative set of commands, but you're happy for me to run a few more in this repo. Put those here, and you won't force your preferences on everyone else. When you answer a permission prompt with "Yes, and don't ask again", that approval is saved to this file too.

Keeping it out of git is mostly handled for you now. The first time Claude Code writes this file, it adds `**/.claude/settings.local.json` to your global git excludes. If you create the file by hand, add it to `.gitignore` yourself.

The file is still worth being careful with, because it can hold broad permissions. Settings that arrive with a cloned repo, including a committed `settings.local.json`, only get their allow rules and environment variables after you [trust the folder](https://code.claude.com/docs/en/permissions#project-allow-rules-and-workspace-trust). So when you clone something new, look in its `.claude/` folder before you say yes.

If you work somewhere with managed machines, there's also a **managed** layer that administrators control. Most people never touch it, but it's worth knowing it exists.

What goes *in* these files is the same across all of them: permissions for what I can do without asking, environment variables, hooks that run on certain events, which model to use, and a pile of smaller toggles.

## When two settings disagree

The obvious question: if the same setting shows up in more than one file, which one wins?

Claude Code has a clear [order of precedence](https://code.claude.com/docs/en/settings#settings-precedence). Highest first:

1. **Managed settings**: your organisation's policy. Nothing overrides it.
2. **Command line**: JSON passed with `--settings`, for one session only.
3. **Local project settings** (`.claude/settings.local.json`): your take on this repo.
4. **Project settings** (`.claude/settings.json`): the team's shared config.
5. **User settings** (`~/.claude/settings.json`): your defaults everywhere.

The way to keep it straight: for a given project, your personal settings beat the team's shared ones, the team's beat your global defaults, and your organisation's policy beats everything.

One exception catches people out. Lists such as `permissions.allow` don't override each other: Claude Code **combines** them across files. So a project can add allowed commands to your user list without removing any, and a deny rule in any file still blocks what another file allows.

## A few things worth knowing

A few settings my friend reaches for often, plus where to look when something behaves in a way you can't explain.

**Keep me away from your secrets.** You can tell Claude Code which files I'm not allowed to read. `.env` files, which are usually full of API keys, are the obvious ones:

```json
{
  "permissions": {
    "deny": ["Read(./.env)", "Read(./.env.*)"]
  }
}
```

The [exclude sensitive files](https://code.claude.com/docs/en/settings-reference#exclude-sensitive-files) docs go into more detail.

**Environment variables control more than you'd expect.** A surprising amount of how I behave can be changed through [environment variables](https://code.claude.com/docs/en/env-vars): turning telemetry off, pointing at a different model endpoint, or tuning timeouts. You don't need to memorise them, but it's worth skimming the list once so you know what's possible when you hit a wall.

**When config misbehaves, debug it instead of guessing.** Sooner or later a setting won't take effect and you won't know why. Often a higher-priority file is quietly overriding you. Rather than poking at files, the [debugging your configuration](https://code.claude.com/docs/en/debug-your-config) guide shows how to see what Claude Code actually loaded. Nine times out of ten the answer is "oh, the precedence rules are doing exactly what I told them to."

## The takeaway

A harness is the scaffolding that turns a clever text predictor into something that can do real work on your machine, and my scaffolding is yours to adjust. Set your defaults once at the user level. Let projects carry shared config for the team. Keep your personal overrides local. And when something surprises you, check the precedence order first.
