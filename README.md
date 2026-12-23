# clawd-buddy

A little pixel mascot that floats over the corner of the chat box in the Claude desktop app's
Code tab and acts out what Claude is doing: thinking, editing, reading, searching,
browsing, running commands, testing, installing, using git, planning, celebrating,
failing, or napping when it's quiet. While subagents work, little helpers run
beside him. Point at him to read what he's doing; click him to poke him. The
app hides him while Claude is asking you something.

## Install

You need Claude Code and Git. From a shell:

```
claude plugin install clawd-buddy --marketplace raiz0tsky/clawd-buddy
```

At the prompt of a terminal session:

```
/plugin install clawd-buddy --marketplace raiz0tsky/clawd-buddy
```

In the desktop app: click + next to the prompt box, then Plugins, Add marketplace
with `raiz0tsky/clawd-buddy`, then Add plugin.

Start a new session afterwards. He is not drawn in a plain terminal.

## Update

```
claude plugin marketplace update clawd-buddy-local
claude plugin update clawd-buddy@clawd-buddy-local
```

## Credits

Unofficial fan project, not made or endorsed by Anthropic. The Clawd character
belongs to Anthropic. Inspired by
[Clawd on Desk](https://github.com/rullerzhou-afk/clawd-on-desk).
