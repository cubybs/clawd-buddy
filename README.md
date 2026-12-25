<p align="center">
  <img src="assets/banner.gif" width="720" alt="The mascot standing on a chat box, going through a session: waving, thinking, reading, editing, testing, juggling with subagents, finishing and napping">
</p>

<p align="center">
  A little pixel mascot that stands on your chat box in the Claude desktop app<br>
  and acts out what Claude is doing, live. Click him, and his room opens: with your usage on the<br>
  wall, his wardrobe, a pet in its basket, and a red button better left alone.
</p>

<p align="center">
  <img src="assets/panel.png" width="720" alt="His room above the chat box: a globe by the window, a wardrobe, a calendar over a desk, a fireplace with trophies on it and a flame that says 24, an arcade machine and a red button. The mascot stands on a rug in a top hat and a suit, his gray cat sits in its basket">
</p>

- **[Acts it out](#what-he-does):** thinking, reading, editing, testing, juggling subagents
- **[Runs along your list](#keep-him-in-sight):** a flag for each step, and a cup at the end
- **[Has a room](#visit-his-room)** that changes with the hour, your rank and the holidays
- **[Counts your usage](#see-your-usage):** tokens by day and model
- **[Shows the work](#look-over-his-shoulder):** he at his desk, his helpers at theirs
- **[Dresses up](#dress-him):** hats, outfits, shoes, extras, and any color
- **[Has company](#give-him-a-pet):** eight pets, and [a flame](#keep-the-flame-burning) for your streak
- **[Speaks eight languages](#teach-him-a-language)** and waves the flag
- **[Celebrates](#celebrate-with-him)** eight holidays, and [your year](#look-back-on-your-year)
- **[Plays](#play-with-him)** two games, for [twenty trophies](#win-trophies) and ten ranks
- **[Goes Ultra](#go-ultra):** a boss with music

The pictures of the room are drawn from its own code, with made-up numbers. In the app, sizes
and fonts can differ a little.

## Install

You need Claude Code and Git.

```
claude plugin install clawd-buddy --marketplace cubybs/clawd-buddy
```

Then start a new session in the desktop app's Code tab. He says hi, and a click on him opens
his room.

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

The first question of a day he greets, before he gets down to it. Point at him to read what
he's doing. Click him to poke him and to open his room.

## Keep him in sight

While his room is folded, he lives in a strip above the chat box.

<p align="center">
  <img src="assets/strip.png" width="720" alt="Four strips: he naps between his flame and his cat beside today's tokens; he runs along four flags, two of them green, with his cat and two helpers behind him, at step 3 of 4; he holds up a cup, 4 steps in 6 minutes; at night his flame is gray, 2 hours left">
</p>

- **At rest** it tells today's tokens and those of the last 7 days.
- **While Claude works through a list**, each step has a flag: green is done, yellow is on, gray
  comes next. He runs along them, with his pet and a helper for each subagent behind him.
- **Done**, he holds up a cup, with what it took beside him, until you click him or ask the
  next question.
- **In the evening**, if you have not asked anything that day, it tells how long
  [your streak](#keep-the-flame-burning) has left.

Click it anywhere and his room opens. The flame, a present and his pet have something of their
own to do. **–** makes it a single line, with him small beside the chat box; **+** brings it
back.

## Visit his room

Click the strip above the chat box, or type `/buddy-usage`, and his room unfolds; he is in it
then. Everything in it can be clicked, and he walks there:

| Click | For |
| --- | --- |
| The calendar | [Your usage](#see-your-usage), and [the holidays](#celebrate-with-him) |
| The desk | [What Claude is working on](#look-over-his-shoulder) |
| The wardrobe | [His clothes and all colors](#dress-him) |
| The basket | [His pet](#give-him-a-pet) |
| The globe | [His language and flag](#teach-him-a-language) |
| The fire | [Your streak](#keep-the-flame-burning) |
| The mantelpiece | [Your rank and trophies](#win-trophies) |
| The arcade machine | [Two games](#play-with-him) |
| The poster | [Your year](#look-back-on-your-year) |
| The red button | [See for yourself](#go-ultra) |
| The floor | He goes there |

**‹** leads back to the room. **Names** at the top puts the names of things away or back; in a
narrow window they are buttons below the picture. The arrow at the right end opens it all and
folds it again; it stays as you left it, in new sessions too.

The room lives along: morning, day, evening and night, when he sleeps by the fire; his pet has
a nap at noon; your last four trophies on the mantelpiece, your best score on the arcade
machine. As your rank rises, a moving box and a bowl of fire become a wardrobe and a chimney,
bare walls get curtains and gold, and a legend's window looks out on something else.

## See your usage

Click the calendar on the wall.

- **Overview:** sessions, messages, tokens, active days, peak hour, the model used most
  and a calendar of the last weeks.
- **Days:** tokens by day, stacked by model. Point at a day to read it.
- **Models:** each model's share, with input, output and cache.

Pick all time, 30 days or 7 days beside them.

<p align="center">
  <img src="assets/days.png" width="720" alt="Him in front of the calendar, and beside him a bar for each day, stacked by model, with the average and the biggest day">
</p>

It counts the session logs Claude Code keeps on this computer, with Node.js, which must
be installed. Only times, models and token counts are read, and nothing leaves the
computer. Tokens include cache and subagents, and each reply counts once, though the
logs hold it several times; tools that count every line show more.

## Look over his shoulder

<p align="center">
  <img src="assets/work.png" width="720" alt="The room while Claude works: he types at his desk, a list on the wall has two steps done and one on, and two helpers sit on the floor with their own little screens, one searching and one reading">
</p>

While Claude works, he sits at his desk. Up to three subagents have a little one of their own,
with what they are doing below, and Claude's steps hang on the wall.

Click his desk or the list to see what Claude is doing right now, how many subagents help, and
all of its steps: what is done, what is on, and what comes next. It is the list Claude keeps for longer
tasks; without one, there is none to show.

## Dress him

Click the wardrobe.

<p align="center">
  <img src="assets/wardrobe.png" width="720" alt="Him in front of his wardrobe, and eight looks to pick from: gentleman, wizard, winter, sailor, cowboy, beach, hero and astronaut">
</p>

- **Looks:** eight of them, from gentleman to astronaut, put on with one click.
- **Pieces:** nine hats, nine outfits, nine pairs of shoes, and a bow, glasses, shades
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

Click the basket and pick a duck, a cat, a dog or a snail, and give it a name. An owl, a
ghost, a dragon and a unicorn wait for a trophy. The pet lies in its basket with its name
over it, stands beside him when the room is folded, and sleeps when he sleeps.

Stroke it three times and feed it twice, and its five hearts are full for the day: it then
catches tokens for you in [Jump](#play-with-him).

## Teach him a language

<p align="center">
  <img src="assets/languages.png" width="720" alt="Him with a flag, saying hello in English, German, Spanish, French, Italian, Portuguese, Turkish and Polish">
</p>

Click the globe and pick English, Deutsch, Español, Français, Italiano, Português, Türkçe or
Polski. The room, its numbers and dates, and his greeting change, and he waves the flag. He holds it whenever his hands are free. Pick another flag
for the same language below, or none.

Claude's own answers stay in the language you write in.

To add a language, put its words in `hooks/translations.ts`, `hooks/play-words.ts`,
`hooks/feast-words.ts`, `hooks/ultra-words.ts` and `hooks/room-words.ts`, a line in `LANGUAGES` in
`hooks/words.ts`, and its flags in `hooks/flags.ts`.

## Keep the flame burning

In his fireplace, or beside him in the strip when the room is folded, burns a flame, and the number below
it says how many days in a row you have asked Claude something. Your first question of a day
lights it; until then it is gray, and a day without one puts it out. It turns violet after 30
days and blue after 100. Click it to see the last seven days and your longest streak, or to
turn it off. A long streak stays known, even once old logs are gone.

## Celebrate with him

<p align="center">
  <img src="assets/holidays.png" width="720" alt="Him on eight holidays: Christmas, New Year, Valentine's Day, Claude's birthday, April Fools', Easter, Halloween and your birthday">
</p>

On holidays he dresses up, his room is decorated, and there is something in the air:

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

Click a present to open it: it holds something for him to wear, which he keeps. Click the
calendar, then **Holidays**, to try each of them out, type your birthday, which stays on this
computer, or turn the holidays off.

## Look back on your year

<p align="center">
  <img src="assets/year.png" width="720" alt="A page of the year in pictures: You and Claude got through 8.3B tokens, as much text as 63,510 novels, while coins rain on him">
</p>

Click the poster that says 2026 for the year in pictures: your tokens, your biggest
day, your longest streak, your favorite hour and models, and what type of Claude user you
are. It goes on by itself; click on the right to go on faster, on the left to go back. In
January it still shows the year before. It knows the days whose logs are still on this
computer, and says since when.

## Win trophies

<p align="center">
  <img src="assets/trophies.png" width="720" alt="Him at the fireplace with four trophies on it, and beside him the rank Emerald, twelve of twenty trophies, and how far the trophy for 30 days in a row is">
</p>

Click the mantelpiece, or your rank at the top, for your rank and twenty trophies. The rank goes by all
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

Click the arcade machine. It has two:

- **Jump:** he runs, and other chatbots come his way: ChatGPT, Gemini, Copilot, Grok and
  DeepSeek. Click or press space to jump over them, and catch tokens for 5 points each.
  If he has a pet, it runs along, and catches tokens too on days it is well cared for.
- **Tic-tac-toe:** you against Claude. He can be beaten.

Your best score and your wins are kept, and count for four of the trophies.

## Go Ultra

<p align="center">
  <img src="assets/boss.gif" width="420" alt="He grows into a boss with horns, a cape and fire around him, then attacks with a laser, a stomp and a roar">
</p>

Click the red button, and he grows into a boss with horns, a cape, fire around him and a health
bar, and his room turns red. Click him, or **Attack** beside him: laser, stomp and roar take
turns. His level, health, power and stamina come from your usage. Click **⚡ Ultra ✕** at the top, and he shrinks
back.

His music plays as long as he is a boss. Drag the steps beside the speaker to set how loud,
or click the speaker to mute it; both stay at hand wherever you go, and with the room folded,
when he stands on the chat box up to three times his size.

<p align="center">
  <img src="assets/ultra.png" width="720" alt="The boss before a red wall, and beside him level, health, power and stamina, the volume, a button to attack, and three songs with Claude's Plan picked">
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
| Open or fold his room | Click the line above the chat box, click him, or type `/buddy-usage` |
| Go anywhere in it, and back | Click the thing, then **‹** |
| Change any color | The wardrobe, then **Colors** |
| Try or turn off the holidays | The calendar, then **Holidays** |
| End the boss | Click **⚡ Ultra ✕** at the top |
| Set the volume, or mute it | Drag the steps beside the speaker, or click the speaker |
| Put a bow on him | Type `/bow` |

## Good to know

- He shows in the Claude desktop app's Code tab, not in a plain terminal.
- The app hides him while Claude is asking you something.
- The app gives him half the window at most. In a low one the pages get closer to fit; one lower
  than about 540 pixels still scrolls.
- He holds still if you've asked for reduced motion, and for a few seconds when the computer is
  too busy to draw him.
- He sends nothing anywhere. What you choose is kept on this computer.
- If it cannot count, install [Node.js](https://nodejs.org) and click **↻** at the top.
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
| 0.16 | Folded, he lives in a strip and runs along a flag for each of Claude's steps. In his room he works at his desk and his helpers at theirs. A button for the boss's attacks |
| 0.15 | His room, in place of the panel: every tab is a thing in it now. Whole looks, Claude's steps on his desk, and pets to care for. All of it fits without scrolling |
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
