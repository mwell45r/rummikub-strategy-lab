# Rummikub Strategy Lab

**What happens when everyone at the table starts hoarding?**

A free, open-source simulator that plays thousands of games of Rummikub between bots with different strategies. Pick a strategy for every seat, watch a game turn by turn, or run a batch of 1,000 games and compare the results.

▶ **Play it in your browser:** https://mwell45r.github.io/rummikub-strategy-lab/
📝 **Read the story behind it:** [Substack article](https://YOUR-SUBSTACK-LINK)

![Final scoreboards for the three lineups in the article](images/three-lineups.png)

## What you can do

- **Choose a strategy for each seat.** Use 2–5 players, and seat the same strategy more than once. Each seat keeps its own score.
- **Watch a single game unfold.** Use Step, or Start with a speed setting. The board, every rack and the turn history update as you go. Any game can be replayed by its number.
- **Run larger batches.** Turbo runs games in parallel on your own computer. Nothing is sent to a server.
- **Compare results.** For each seat the scoreboard shows win rate, a 95% range, how the wins happened, and the average points left on its rack when it loses. You can download the results as JSON or CSV.
- **Try the lineups from the article in one click,** or share any setup as a link.

| Link | Lineup |
|---|---|
| [`?lineup=H,D,A,B`](https://mwell45r.github.io/rummikub-strategy-lab/?lineup=H,D,A,B) | Mixed table: Hoarder, Dumper, Hybrid A, Hybrid B |
| [`?lineup=AH,AH,B,B`](https://mwell45r.github.io/rummikub-strategy-lab/?lineup=AH,AH,B,B) | My family's table: my cousin and me as Adaptive Hoarders, grandma and my uncle as Hybrid Bs |
| [`?lineup=H,H,H,H`](https://mwell45r.github.io/rummikub-strategy-lab/?lineup=H,H,H,H) | Four Hoarders |
| [`?lineup=AH,AH,AH,AH`](https://mwell45r.github.io/rummikub-strategy-lab/?lineup=AH,AH,AH,AH) | Four Adaptive Hoarders |
| [`?lineup=AH,H,H,H`](https://mwell45r.github.io/rummikub-strategy-lab/?lineup=AH,H,H,H) | One Adaptive Hoarder vs three Hoarders (not tested in the article — try it) |
| [`?lineup=AH,AH,AH,AH&game=6`](https://mwell45r.github.io/rummikub-strategy-lab/?lineup=AH,AH,AH,AH&game=6) | Replay Game 6 |

Other link options: `seed=…`, `jokers=0`.

## The five strategies

Every bot takes a winning move immediately if one exists. They differ in what they do when they can't win this turn.

| Strategy | Code | Opening move | After opening | Rack jokers |
|---|---|---|---|---|
| Hoarder | `H` | Fewest tiles worth 30+, then the lowest total | Draws until it can go out in one turn. Passes once the pool is empty. | Only to win |
| Dumper | `D` | Most tiles worth 30+, then the highest total | Plays as many tiles as possible, then the most points | Any legal play |
| Hybrid A | `A` | Same as Hoarder | Keeps complete sets together and plays as few loose tiles as possible. Late in the game it plays as many loose tiles as possible. | Only to win |
| Hybrid B | `B` | Same as Hoarder | Plays as many tiles as possible, complete sets included | Only to win |
| Adaptive Hoarder | `AH` | Same as Hoarder | Hoards until the pool is empty. Then it passes if its rack is below the table average. Otherwise it plays as few tiles as possible, choosing the most points on a tie. | Only to win |

Hybrid A's "late game" starts when fewer than 20 tiles are left in the pool or an opponent has five or fewer tiles. Adaptive Hoarder works out the average from public information: 788 total points (jokers count 30), minus the points on the table, divided by the number of players.

## Rules as modeled

- 106 tiles: two copies of 1–13 in four colors, plus two jokers. Each player starts with 14 tiles.
- A **group** is 3–4 tiles of the same number in different colors. A **run** is 3+ consecutive numbers in one color. 13 does not wrap around to 1.
- The **opening** play needs 30+ points from your own rack, and you can't touch the table on that turn.
- After opening, you can rearrange anything on the table, as long as every set is still valid at the end of your turn.
- If you don't play, you draw one tile. When the pool is empty, you pass instead.
- **How a game ends without a winner:** once the pool is empty, the game ends when every player passes in a row. A player may pass even when they *could* play. That choice is the whole point of the hoarding experiment. The lowest rack total wins, then the fewest tiles. If both are equal, the game is a tie.

> ⚠️ Printed rules differ by edition. The current official leaflet says that once the pool is empty, play continues until no more plays can be made. This simulator lets players pass voluntarily instead. Under a "you must play if you can" reading, an all-Hoarder table would not stall the way it does here.

No timer, no house rules, no penalties for invalid moves. The bots see only their own rack and the table.

## Results from the article

Each lineup was run on the same 1,000 numbered deals (seed `rummikub`, games 1–1,000, four players, jokers on). The 95% ranges are Wilson intervals. They only capture deal-to-deal luck.

| Lineup | Went out | Stalemates | Tied games | Mean turns | Mean loser rack points |
|---|---:|---:|---:|---:|---:|
| Hoarder, Dumper, Hybrid A, Hybrid B | 985 | 15 (1.5%) | 0 | 48.5 | 49.1 |
| Four Hoarders | 15 | 985 (98.5%, 95% range 97.5–99.1%) | 3 | 57.8 | 171.5 |
| Four Adaptive Hoarders | 681 | 319 (31.9%, 95% range 29.1–34.9%) | 10 | 106.3 | 74.4 |

| Mixed table | Wins | Win rate | 95% range | Won by going out | Won on points |
|---|---:|---:|---|---:|---:|
| Hoarder | 663 | 66.3% | 63.3–69.2% | 663 | 0 |
| Dumper | 51 | 5.1% | 3.9–6.6% | 44 | 7 |
| Hybrid A | 130 | 13.0% | 11.1–15.2% | 127 | 3 |
| Hybrid B | 156 | 15.6% | 13.5–18.0% | 151 | 5 |

Hybrid A's and Hybrid B's ranges overlap, so this sample doesn't clearly separate them.

Raw files are in [`results/`](results). `hoarder-comparison.csv` pairs the regular and adaptive outcomes game by game.

## Reproduce the numbers

**In the browser:** click a lineup button (or open its link), set Games to 1000, and press Turbo. Results depend only on the seed, game numbers, player count, joker setting and seating. Worker count and computer speed don't affect them.

**From the command line** (Node 18+, no installs):

```bash
node scripts/reproduce.mjs H,H,H,H 1000 results/hoarders-scores.json
node scripts/reproduce.mjs AH,AH,AH,AH 1000 results/adaptive-hoarders-scores.json
node scripts/reproduce.mjs H,D,A,B 1000 results/original-scores.json   # slowest: Hybrid A searches hard
```

The script loads the engine straight out of `index.html`, so it runs exactly the same code as the web page. It prints a ✔ when every total matches the saved file.

## How the bots find moves

Rummikub moves are hard to search because you can take apart and rebuild sets that are already on the table. Each turn the engine finds the **exact** best move under the bot's own preferences. It doesn't guess or sample. The engine:

1. Builds a catalog of every possible group and run shape once (65 group patterns, 264 run patterns).
2. Rules out impossible wins quickly. For example, every number tile needs partners to form a set.
3. Treats every tile already on the table as mandatory and every rack tile as optional. It tracks both physical copies so no tile is used twice.
4. Handles the most constrained tiles first. It remembers positions it has already seen, and it stops exploring a branch that can't beat the best answer so far.
5. Splits the board into independent parts when that's safe.
6. Checks every chosen move for legality again before it's played.

The search code is in `index.html`. Look for `chooseMove`, `couldGoOut`, `naturalCover`, `validMove`, `turn` and `finish`.

## Limitations

- These results are about these exact decision rules. They don't show which strategy is best against every lineup.
- The bots search one move exactly. They don't plan the whole game, read opponents, or bluff.
- Adaptive Hoarder's "pass below the average" rule is a stand-in for confidence. It isn't a model of how real people decide.
- One seed sequence and one seating order were used. No formal equilibrium analysis was done.
- Real players miss rearrangements, play with a timer, use house rules, and get bored.

## How it was built

I supplied the questions and the strategies, and I challenged behavior that looked wrong. AI coding assistants (ChatGPT and Codex) helped write, debug and test the code and run the experiments.

## License

Code: [MIT](LICENSE).

Unofficial fan project, not affiliated with or endorsed by the makers of Rummikub. Rummikub is a registered trademark of its owner.
