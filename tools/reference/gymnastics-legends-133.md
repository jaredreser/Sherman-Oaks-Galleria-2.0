# Gymnastics legends board, release 133

The existing playful high-score board retains **Major William Kim Goodwin** in first place with **10,000** points. Its ten other names now honor a curated selection of artistic-gymnastics greats. These are fictional game points and positions, not a historical ranking or real competition results. The same tribute is present in all three developed eras, including athletes whose careers came later.

| Name | Reason for inclusion |
| --- | --- |
| Simone Biles | Olympic all-around champion in 2016 and 2024. |
| Nadia Comaneci | First Olympic perfect 10 in modern gymnastics, Montreal 1976. |
| Larisa Latynina | Eighteen Olympic medals, including nine golds. |
| Vera Caslavska | Olympic all-around champion in 1964 and 1968. |
| Olga Korbut | Transformative, innovative performances at Munich 1972. |
| Kohei Uchimura | Six consecutive World all-around titles. |
| Nikolai Andrianov | Fifteen Olympic medals. |
| Sawao Kato | Twelve Olympic medals, including eight golds. |
| Boris Shakhlin | A leading World and Olympic champion from 1954 to 1966. |
| Vitaly Scherbo | Six gold medals at Barcelona 1992. |

## Primary sources

- [World Gymnastics: All Time Greats](https://www.gymnastics.sport/site/athletes/atg_view.php) supplies the historical profiles for Comaneci, Caslavska, Korbut and the five chosen men. [Men's artistic subset](https://www.gymnastics.sport/site/athletes/atg_view.php?discipline=2).
- [IOC: Record-breaking gymnast Latynina](https://www.olympics.com/ioc/news/record-breaking-gymnast-latynina-certain-she-was-born-a-winner) documents her eighteen Olympic medals.
- [USA Gymnastics: Simone Biles athlete profile](https://members.usagym.org/pages/athletes/athleteListDetailPrint2.html?id=164887) documents her Olympic all-around titles in 2016 and 2024.

The older federation profiles contain some time-sensitive wording. This board uses the names and the completed historical achievements above, not their outdated statements about current records or future plans.

## Implementation and verification

The original 9.4 by 3.7 metre board and 1536 by 608 pixel texture allocation are retained. William's gold first-place row spans the panel; ten legends occupy two columns of five, keeping complete names readable. The visible footer labels the scores fictional.

`node tools/check-gymnastics-scoreboard.mjs` runs the actual production painter with a native Canvas context, checks all eleven names, authentic text measurements, clipping and overlap. The optional `--baseline=<full commit SHA>` checks that the entire geometry and walking plan match the earlier release. `--out=<directory>` writes the rendered board and a JSON receipt for visual review.
