# Match elements

Elements that show the match in the overlays of
[BakingCore](https://github.com/Quillianne/BakingCore). They need the
[Overlay Editor](https://github.com/Quillianne/baking-plugin-overlay-editor) plugin, or
any other that accepts elements of the `baking.overlay-editor` contract.

![The Poster overlay during a simulated match: in play, at a goal, during its replay and at the end](docs/moments.webp)

| Element | Shows |
| --- | --- |
| Scoreboard | Both teams, their goals and the time, with logos if you want |
| Score of a team | The goals of one team: blue, orange, yours or your opponents |
| Time | Time left, or `+0:12` in overtime |
| Players | One or both teams, with the numbers you choose and the boost |
| Boost of a team | A bar for each player |
| Team boost with actions | The same lines, or a ring for each player, and what they just did: goal, assist, save, demolition, and who demolished whom |
| Team boost in columns | A column that fills up for each player |
| Boost gauge | The boost of the player on camera, as a ring or a bar, with their speed if you want |
| Player on camera | Their name, numbers and boost |
| Goal | Appears at each goal: scorer, assist, speed of the shot |
| Actions | Goals, assists, saves and demolitions as they happen |
| Transition | Crosses the screen at a goal, and around its replay |
| End of match | The result, with the numbers of all players or only yours |
| Number in passing | One number of both teams at a time, on a shared bar: possession, boost used, shots… |
| Series | The matches each team has won, with the Tournament plugin |
| Waiting screen | The title, a countdown, what comes next, and the series if there is one |
| All in one | Score, time and boost in one shape, which opens for goals and their replay |
| Banner | Your own words, in the theme of the rest, with the colour of a team if you want |

“Team boost with actions” and “Team boost in columns” are other appearances of “Boost of a
team”: place that one, then choose them under **Appearance** in the editor.

- **Appearance** decides what is shown and how it is arranged: lines, lines with the
  actions, columns.
- **Theme** decides the style: shapes, colours and font. The boost has the shape of the
  theme, whatever the appearance. “Shape of the boost” brings back a ring next to the actions.

Wherever a boost is shown, its number can be hidden to keep only the bar, ring or column.

Everything follows the size of its box, and can have its own font and colours.
Texts are in English and French.

## With other plugins

Everything works without them. When they are there:

- **Replays** gives the boost used, the average speed and the possession. The end of the
  match, “Number in passing” and “All in one” can show them. Possession
  follows the touches of the ball, and leaves out the time when neither team has it. A
  number that the game hides for one of the teams is not compared.
- **Tournament** gives the series: names and logos of the teams, matches won, and the
  numbers of the last match for the waiting screen. A match that is not part of the
  series does not show it.

The waiting screen and its countdown are chosen in the **Overlay Editor**, or with a
Stream Deck.

## Themes

Every element has the same themes, under **Style** in the editor. Colours and fonts can
still be changed. Classic, Poster and Pill
were made for this plugin. The others are adapted from open source overlays.

![The same moment in Poster, Pill, Classic, Studio, Slant, Arena, Cut, Glass, Capsule and Impact](docs/themes.webp)

| Theme | Adapted from | Licence |
| --- | --- | --- |
| Studio | [Rocket League Broadcast Studio](https://github.com/jarrettabello/rocket-league-broadcast-studio) | MIT |
| Slant | [RL Broadcast Kit](https://github.com/AliBars19/rl-broadcast-kit), by AliBars19 | MIT |
| Arena | [RL_Overlay](https://github.com/tynidev/RL_Overlay), by tynidev | LGPL 3.0 |
| Cut | [CCRS](https://github.com/AlbertPangilinan/CCRS), by Albert Pangilinan | GPL 3.0 |
| Glass | [Habiff Cast](https://github.com/vyva360-byte/habiff-cast), by Habiff | MIT |
| Capsule | [RL Stats](https://github.com/benguedj/RL_Stats), by benguedj | MIT |
| Impact | [RLO4OBS](https://github.com/Random-Luck/RLO4OBS) | GPL 3.0 or later |

No logo or picture was taken from them. When the font of the original could not be
shared, a free one replaces it.

## Ready-made overlays

**New overlay**, in the editor, offers overlays made of these elements. The
first two come in every theme. The one you choose becomes a scene of yours, where everything can be
moved, changed or removed.

| Overlay | For |
| --- | --- |
| Complete match | One look from the first countdown to the final numbers |
| Tournament | The same, with the name of the event, its logo and those of the teams |
| Poster | Ink on paper and very large letters |
| Pill | One shape at the bottom, which opens for goals and their replay |

All follow the match by themselves, and know whether you play or watch. In the first two:

| | Spectator | Player |
| --- | --- | --- |
| Match | Score, both teams, player on camera | Small score, your team |
| Goal | A transition over the whole screen | A shorter one, on a band |
| Goal replay | Score, “Replay”, scorer | “Replay”, scorer |
| End | All the numbers, over the whole screen | The result and your numbers |
| Around the matches | The waiting screen or the break | The same |
| In freeplay | The boost and the speed | The same |

Each case is a layer of the scene. In the preview, choose the moment and the viewer to
see and change what belongs to them. To change the theme of a whole overlay, select
everything with Ctrl+A, then choose it under **Style**.

## What the game hides

While you play, the game gives your own boost and may give that of your teammates.
The bars of the others then disappear instead of showing zero. Actions are known for everyone. A spectator sees everything. The boost gauge
and the player on camera are hidden when the camera follows nobody.

## Try it

You need Node.js 22 or later, the `baking` tool of BakingCore, and the Overlay
Editor plugin, already built. The game is not needed.

```sh
npm ci
npm run build
baking dev path/to/baking-plugin-overlay-editor . --scenario spectator
```

`npm test` runs the tests and `npm run check` checks the types.

## What is in here

Each file of `src/elements` is an element, listed in `baking.json` under the same
name. Never rename one: saved overlays refer to it. What they share is in
`src/lib`. Each file of `src/themes` is a theme: styles added after those of each
element, listed in `src/lib/themes.ts`.

## Licence

GPL-3.0-or-later, see [LICENSE](LICENSE). The licences of the themes and of the fonts are
in [`src/public/licenses`](src/public/licenses), and go with the package.
