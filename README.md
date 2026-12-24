<p align="center">
  <img src="assets/banner.gif" width="720" alt="The mascot standing on a chat box, going through a session: waving, thinking, reading, editing, testing, juggling with subagents, finishing and napping">
</p>

<p align="center">
  A little pixel mascot that stands on your chat box in the Claude desktop app<br>
  and acts out what Claude is doing, live. He counts your tokens, wears what you give him,<br>
  keeps a pet, and turns into a boss at the press of a button.
</p>

<p align="center">
  <img src="assets/panel.png" width="720" alt="The usage panel above the chat box: sessions, messages, tokens, active days, peak hour, favorite model and a calendar. The mascot sits on it in a top hat and a suit, with a gray cat and a flame that says 24">
</p>

- **[Acts it out](#what-he-does):** thinking, reading, editing, testing, juggling subagents
- **[Counts your usage](#see-your-usage):** tokens by day and model, folded away when you like
- **[Dresses up](#dress-him):** hats, outfits, shoes, extras, and any color
- **[Has company](#give-him-a-pet):** eight pets, and [a flame](#keep-the-flame-burning) for your streak
- **[Speaks eight languages](#teach-him-a-language)** and waves the flag
- **[Celebrates](#celebrate-with-him)** eight holidays, and [your year](#look-back-on-your-year)
- **[Plays](#play-with-him)** two games, for [twenty trophies](#win-trophies) and ten ranks
- **[Goes Ultra](#go-ultra):** a boss with music

The pictures of the panel are drawn from its own code, with made-up numbers. In the app, sizes
and fonts can differ a little.

## Install

You need Claude Code and Git.

```
claude plugin install clawd-buddy --marketplace cubybs/clawd-buddy
```

Then start a new session in the desktop app's Code tab. He says hi, and the line below him
opens the panel.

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

## See your usage

A line above the chat box tells today's tokens and those of the last 7 days. Click it,
click him, or type `/buddy-usage` to unfold the panel; he sits down on it. It stays as
you left it, in new sessions too.

- **Overview:** sessions, messages, tokens, active days, peak hour, the model used most
  and a calendar of the last weeks.
- **Days:** tokens by day, stacked by model. Point at a day to read it.
- **Models:** each model's share, with input, output and cache.

Pick all time, 30 days or 7 days at the right. The panel is the same size on every tab.

<p align="center">
  <img src="assets/days.png" width="720" alt="The tab Days: a bar for each day, stacked by model, with the average and the biggest day">
</p>

It counts the session logs Claude Code keeps on this computer, with Node.js, which must
be installed. Only times, models and token counts are read, and nothing leaves the
computer. Tokens include cache and subagents, and each reply counts once, though the
logs hold it several times; tools that count every line show more.

## Dress him

Click the gear at the panel's top right.

<p align="center">
  <img src="assets/wardrobe.png" width="720" alt="The page Mascot behind the gear: him in a top hat, suit and sneakers, beside rows of hats, outfits, shoes and extras">
</p>

- **Mascot:** nine hats, nine outfits, nine pairs of shoes, and a bow, glasses, shades
  or a mustache. Click a thing to put it on, and again to take it off. One of each has
  to be won with a trophy first, and four extras come in his holiday presents.
- **Colors:** choose him, a thing he wears, his pet, the calendar or a model, then drag on the
  color wheel, pick a swatch or type a color like `#338CED`.

He keeps his clothes on in every pose, and in new sessions too. For a bow alone, type `/bow` in
the chat box; type it again to take it off.

<img src="assets/bow.gif" width="168" alt="The mascot waving with a pink bow on his head">

## Give him a pet

<p align="center">
  <img src="assets/pets.png" width="720" alt="Him beside each of his pets: duck, cat, dog, snail, owl, ghost, dragon and unicorn">
</p>

On the page **Pets** behind the gear, pick a duck, a cat, a dog or a snail, and give it a
name. An owl, a ghost, a dragon and a unicorn wait for a trophy. The pet stands beside
him, sleeps when he sleeps, and likes to be clicked.

## Teach him a language

<p align="center">
  <img src="assets/languages.png" width="720" alt="Him with a flag, saying hello in English, German, Spanish, French, Italian, Portuguese, Turkish and Polish">
</p>

On the last page behind the gear, **Language**, pick English, Deutsch, Español, Français,
Italiano, Português, Türkçe or Polski. The panel, its numbers and dates, and his greeting
change, and he waves the flag. He holds it whenever his hands are free. Pick another flag
for the same language below, or none.

Claude's own answers stay in the language you write in.

To add a language, put its words in `hooks/translations.ts`, `hooks/play-words.ts`,
`hooks/feast-words.ts` and `hooks/ultra-words.ts`, a line in `LANGUAGES` in
`hooks/words.ts`, and its flags in `hooks/flags.ts`.

## Keep the flame burning

Beside him burns a flame, and the number below it says how many days in a row you have
asked Claude something. Your first question of a day lights it; until then it is gray, and
a day without one puts it out. It turns violet after 30 days and blue after 100. Click it
to see the days it counts. A long streak stays known, even once old logs are gone.

## Celebrate with him

<p align="center">
  <img src="assets/holidays.png" width="720" alt="Him on eight holidays: Christmas, New Year, Valentine's Day, Claude's birthday, April Fools', Easter, Halloween and your birthday">
</p>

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

<p align="center">
  <img src="assets/year.png" width="720" alt="A page of the year in pictures: You and Claude got through 8.3B tokens, as much text as 63,510 novels, while coins rain on him">
</p>

Click **✦ 2026** beside the panel's ranges for the year in pictures: your tokens, your biggest
day, your longest streak, your favorite hour and models, and what type of Claude user you
are. It goes on by itself; click on the right to go on faster, on the left to go back. In
January it still shows the year before. It knows the days whose logs are still on this
computer, and says since when.

## Win trophies

<p align="center">
  <img src="assets/trophies.png" width="720" alt="The tab Trophies: the rank Emerald, twelve of twenty trophies, and how far the trophy for 30 days in a row is">
</p>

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

<p align="center">
  <img src="assets/jump.png" width="720" alt="The game Jump: he leaps over a little Gemini, and his cat runs along">
</p>

The panel's tab **Games** has two:

- **Jump:** he runs, and other chatbots come his way: ChatGPT, Gemini, Copilot, Grok and
  DeepSeek. Click or press space to jump over them, and catch tokens for 5 points each.
  If he has a pet, it runs along.
- **Tic-tac-toe:** you against Claude. He can be beaten.

Your best score and your wins are kept, and count for four of the trophies.

## Go Ultra

<p align="center">
  <img src="assets/boss.gif" width="420" alt="He grows into a boss with horns, a cape and fire around him, then attacks with a laser, a stomp and a roar">
</p>

Click **⚡ Ultra** at the top of the panel, and he grows into a boss up to three times his size,
with horns, a cape, fire around him and a health bar. Click him to attack: laser, stomp and roar take
turns. His level, health, power and stamina come from your usage. Click **⚡ Ultra** again, and he
shrinks back.

His music plays as long as he is a boss. Drag the steps beside the speaker to set how loud,
or click the speaker to mute it; both stay at hand on every tab, and with the panel folded.

<p align="center">
  <img src="assets/ultra.png" width="720" alt="The page Ultra below the boss: level, health, power and stamina, the volume, and three songs with Claude's Plan picked">
</p>

Three songs to pick from:

- **Claude's Plan** by [JeffGwoah](https://www.youtube.com/watch?v=gFx-NjTw3sM), which plays
  unless you pick another.
- **Boss theme**, ours; `scripts/theme.mjs` holds its notes.
- **Your own**: type the path of an mp3, m4a or wav file in the field below. On Windows,
  right-click the file and pick *Copy as path*. The file stays where it is, and only its
  path is kept.

## Where to find it

| You want to | Do this |
| --- | --- |
| Open or fold the panel | Click the line above the chat box, click him, or type `/buddy-usage` |
| Change his clothes, pet, colors, holidays or language | Click the gear at the panel's top right |
| See your year | Click **✦ 2026** beside the ranges |
| Play, or see your trophies | Open the tab **Games** or **Trophies** |
| Turn him into a boss, and back | Click **⚡ Ultra** |
| Set the volume, or mute it | Drag the steps beside the speaker, or click the speaker |
| Put a bow on him | Type `/bow` |

## Good to know

- He shows in the Claude desktop app's Code tab, not in a plain terminal.
- The app hides him while Claude is asking you something.
- He holds still if you've asked for reduced motion.
- He sends nothing anywhere. What you choose is kept on this computer.
- If the panel cannot count, install [Node.js](https://nodejs.org) and click **Refresh**.
- Made and tried on Windows. Mac and remote sessions are untested, and so is the music there.

## Update

```
claude plugin marketplace update clawd-buddy-local
claude plugin update clawd-buddy@clawd-buddy-local
```

Restart Claude afterwards. The marketplace keeps the name `clawd-buddy-local`, wherever it was
added from.

<details>
<summary>What is new</summary>

| Version | |
| --- | --- |
| 0.14 | "Claude's Plan" plays in Ultra, one of three songs to pick from |
| 0.13 | Ultra: he grows into a boss, with music and a volume slider |
| 0.12 | The flame for your streak, eight holidays, and your year in pictures |
| 0.11 | Pets, ranks, trophies and two games |
| Before | Eight languages with flags, the wardrobe, the color wheel and the usage panel |

</details>

To take him off again:

```
claude plugin uninstall clawd-buddy@clawd-buddy-local
```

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
