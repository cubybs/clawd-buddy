<p align="center">
  <img src="assets/banner.gif" width="720" alt="The mascot standing on a chat box, going through a session: waving, thinking, reading, editing, testing, juggling with subagents, finishing and napping">
</p>

<p align="center">
  A little pixel mascot that stands on your chat box in the Claude desktop app<br>
  and acts out what Claude is doing, live.
</p>

## Install

You need Claude Code and Git.

```
claude plugin install clawd-buddy --marketplace cubybs/clawd-buddy
```

Then start a new session in the desktop app's Code tab.

<details>
<summary>Other ways to install</summary>

**In the desktop app:** click + next to the prompt box, then Plugins, Add marketplace
with `cubybs/clawd-buddy`, then Add plugin.

**At the prompt of a terminal session:**

```
/plugin install clawd-buddy --marketplace cubybs/clawd-buddy
```

</details>

## What he does

### While Claude works

<table>
  <tr>
    <td align="center"><img src="assets/think.gif" width="168" alt="Thinking"><br>Thinking</td>
    <td align="center"><img src="assets/ponder.gif" width="168" alt="Thinking hard"><br>Thinking hard</td>
    <td align="center"><img src="assets/edit.gif" width="168" alt="Editing files"><br>Editing files</td>
  </tr>
  <tr>
    <td align="center"><img src="assets/read.gif" width="168" alt="Reading"><br>Reading</td>
    <td align="center"><img src="assets/search.gif" width="168" alt="Searching files"><br>Searching files</td>
    <td align="center"><img src="assets/web.gif" width="168" alt="Searching the web"><br>Searching the web</td>
  </tr>
  <tr>
    <td align="center"><img src="assets/browse.gif" width="168" alt="Using a browser"><br>Using a browser</td>
    <td align="center"><img src="assets/run.gif" width="168" alt="Running a command"><br>Running a command</td>
    <td align="center"><img src="assets/test.gif" width="168" alt="Running tests"><br>Running tests</td>
  </tr>
  <tr>
    <td align="center"><img src="assets/install.gif" width="168" alt="Installing"><br>Installing</td>
    <td align="center"><img src="assets/git.gif" width="168" alt="Using git"><br>Using git</td>
    <td align="center"><img src="assets/plan.gif" width="168" alt="Planning"><br>Planning</td>
  </tr>
  <tr>
    <td align="center"><img src="assets/tool.gif" width="168" alt="Using other tools"><br>Using other tools</td>
    <td align="center"><img src="assets/subagents.gif" width="168" alt="Subagents at work"><br>Subagents at work</td>
    <td align="center"><img src="assets/sweep.gif" width="168" alt="Tidying up a long chat"><br>Tidying up a long chat</td>
  </tr>
</table>

Each running subagent gets a little helper beside him, up to three.

### The rest of the time

<table>
  <tr>
    <td align="center"><img src="assets/hello.gif" width="168" alt="New session"><br>New session</td>
    <td align="center"><img src="assets/done.gif" width="168" alt="Finished"><br>Finished</td>
    <td align="center"><img src="assets/error.gif" width="168" alt="Something failed"><br>Something failed</td>
  </tr>
  <tr>
    <td align="center"><img src="assets/poke.gif" width="168" alt="You clicked him"><br>You clicked him</td>
    <td align="center"><img src="assets/idle.gif" width="168" alt="Waiting for you"><br>Waiting for you</td>
    <td align="center"><img src="assets/sleep.gif" width="168" alt="Napping"><br>Napping</td>
  </tr>
</table>

Point at him to read what he's doing. Click him to poke him and to open or fold his
usage panel.

## Give him a bow

<img src="assets/bow.gif" width="168" alt="The mascot waving with a pink bow on his head">

Type `/bow` in the chat box to put it on, and again to take it off. He remembers
your choice.

## Dress him

Unfold the panel described below and click the gear at its top right.

- **Mascot:** nine hats, nine outfits, nine pairs of shoes, and a bow, glasses, shades
  or a mustache. Click a thing to put it on, and again to take it off. One of each has
  to be won with a trophy first, and four extras come in his holiday presents.
- **Colors:** choose him, a thing he wears, his pet, the calendar or a model, then drag on the
  color wheel, pick a swatch or type a color like `#338CED`.

He keeps his clothes on in every pose, and in new sessions too.

## Give him a pet

On the page **Pets** behind the gear, pick a duck, a cat, a dog or a snail, and give it a
name. An owl, a ghost, a dragon and a unicorn wait for a trophy. The pet stands beside
him, sleeps when he sleeps, and likes to be clicked.

## Teach him a language

On the last page behind the gear, **Language**, pick English, Deutsch, Español, Français,
Italiano, Português, Türkçe or Polski. The panel, its numbers and dates, and his greeting
change, and he waves the flag. He holds it whenever his hands are free. Pick another flag
for the same language below, or none.

Claude's own answers stay in the language you write in.

To add a language, put its words in `hooks/translations.ts`, `hooks/play-words.ts`,
`hooks/feast-words.ts` and `hooks/ultra-words.ts`, a line in `LANGUAGES` in `hooks/words.ts`, and its flags in `hooks/flags.ts`.

## See your usage

A line above the chat box tells today's tokens and those of the last 7 days. Click it,
click him, or type `/buddy-usage` to unfold the panel; he sits down on it. It stays as
you left it, in new sessions too.

- **Overview:** sessions, messages, tokens, active days, peak hour, the model used most
  and a calendar of the last weeks.
- **Days:** tokens by day, stacked by model. Point at a day to read it.
- **Models:** each model's share, with input, output and cache.

It counts the session logs Claude Code keeps on this computer, with Node.js, which must
be installed. Only times, models and token counts are read, and nothing leaves the
computer. Tokens include cache and subagents, and each reply counts once, though the
logs hold it several times; tools that count every line show more.

## Keep the flame burning

Beside him burns a flame, and the number below it says how many days in a row you have
asked Claude something. Your first question of a day lights it; until then it is gray, and
a day without one puts it out. It turns violet after 30 days and blue after 100. Click it
to see the days it counts. A long streak stays known, even once old logs are gone.

## Celebrate with him

On holidays he dresses up, something stands beside him, and there is something in the air:

| Holiday | Days | What happens |
| --- | --- | --- |
| Christmas | December 24 to 26 | Snow, a Santa hat, and a present |
| New Year | December 31 and January 1 | Fireworks, a party hat, and a present |
| Valentine's Day | February 14 | Hearts |
| Claude's birthday | March 14 | Cake, confetti and a crown |
| April Fools' | April 1 | He says he is ChatGPT |
| Easter | Good Friday to Easter Monday | A nest, bunny ears, and a present |
| Halloween | October 29 to 31 | Bats, a wizard hat, and a present |
| Your birthday | You say when | Cake, confetti and a party hat |

Click a present to open it: it holds something for him to wear, which he keeps. On the page
**Holidays** behind the gear you can try each of them out, type your birthday, which stays on
this computer, and turn the holidays or the flame off.

## Look back on your year

Click **✦ 2026** beside the panel's ranges for the year in pictures: your tokens, your biggest
day, your longest streak, your favorite hour and models, and what type of Claude user you
are. It goes on by itself; click on the right to go on faster, on the left to go back. In
January it still shows the year before. It knows the days whose logs are still on this
computer, and says since when.

## Win trophies

The panel's tab **Trophies** shows your rank and twenty trophies. The rank goes by all
tokens ever counted on this computer:

| Rank | Tokens | Rank | Tokens |
| --- | --- | --- | --- |
| Rookie | 0 | Emerald | 5 billion |
| Bronze | 10 million | Diamond | 10 billion |
| Silver | 100 million | Master | 25 billion |
| Gold | 500 million | Grandmaster | 50 billion |
| Platinum | 2 billion | Legend | 100 billion |

Click a trophy to see how to win it, how far you are and what it unlocks. He cheers when
you win one. Ranks and trophies stay yours, even once old logs are gone.

## Play with him

The panel's tab **Games** has two:

- **Jump:** he runs, and other chatbots come his way: ChatGPT, Gemini, Copilot, Grok and
  DeepSeek. Click or press space to jump over them, and catch tokens for 5 points each.
  If he has a pet, it runs along.
- **Tic-tac-toe:** you against Claude. He can be beaten.

Your best score and your wins are kept, and count for four of the trophies.

## Go Ultra

Click **⚡ Ultra** at the top of the panel, and he grows into a boss three times his size, with
horns, a cape, fire around him and a health bar. Click him to attack: laser, stomp and roar take
turns. His level, health, power and stamina come from your usage. Click **⚡ Ultra** again, and he
shrinks back.

His music plays as long as he is a boss. Drag the steps beside the speaker to set how loud,
or click the speaker to mute it; both stay at hand on every tab, and with the panel folded.

Three songs to pick from:

- **Claude's Plan** by [JeffGwoah](https://www.youtube.com/watch?v=gFx-NjTw3sM), which plays
  unless you pick another.
- **Boss theme**, ours; `scripts/theme.mjs` holds its notes.
- **Your own**: type the path of an mp3, m4a or wav file in the field below. On Windows,
  right-click the file and pick *Copy as path*. The file stays where it is, and only its
  path is kept.

## Good to know

- He shows in the Claude desktop app's Code tab, not in a plain terminal.
- The app hides him while Claude is asking you something.
- He holds still if you've asked for reduced motion.
- Made and tried on Windows. Mac and remote sessions are untested.

## Update

```
claude plugin marketplace update clawd-buddy-local
claude plugin update clawd-buddy@clawd-buddy-local
```

Restart Claude afterwards.

## Credits

Built on [clawd-buddy](https://github.com/raiz0tsky/clawd-buddy) by raiz0tsky, who made the
mascot and what he acts out.

"Claude's Plan" (`assets/claudes-plan.mp3`) is by
[JeffGwoah](https://www.youtube.com/@JeffGwoah) and included with permission. It remains the
property of its makers: ask them before you use it anywhere else.

Unofficial fan project, not made or endorsed by Anthropic. The Clawd character
belongs to Anthropic. The chatbots in Jump are drawings of our own, not logos; their names
belong to their makers, who have nothing to do with this either. Inspired by
[Clawd on Desk](https://github.com/rullerzhou-afk/clawd-on-desk).
