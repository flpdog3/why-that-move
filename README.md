# Why that move?

Chess practice for young children. It shows why a move is a blunder, a mistake or well played, with arrows and the moves that follow. It also has puzzles from easy to hard, openings, a computer opponent and saved games.

It is a plain website: there is no account, no server and no tracking. Progress stays on the device it is used on.

## Put it online with GitHub Pages

1. Make a public repository and put all of these files at its top level.
2. In the repository, open Settings, then Pages. Under "Build and deployment", choose "Deploy from a branch", then `main` and `/ (root)`, and save.
3. After a few minutes the site is at `https://<your GitHub name>.github.io/<repository name>/`.

## Put it on an iPad

1. Open that address in Safari.
2. Tap Share, then "Add to Home Screen".
3. Open it from the new icon and leave it open for a minute while online. After that it works without internet.
4. Optional: on the menu, open "For grown-ups" and press "Download all puzzles" to have the puzzles by theme without internet too.

Progress is kept with the icon. Deleting the icon deletes the progress, so save a backup from "For grown-ups" now and then.

## Credits and licenses

- Chess engine: [Stockfish 19, JavaScript build](https://github.com/nmrugg/stockfish.js), GPLv3. The license is in `engine/COPYING.txt` and the source is at that link.
- Chess rules: [chess.js](https://github.com/jhlywa/chess.js), BSD 2-Clause, in `lib/chess-LICENSE.txt`.
- Pieces: by Colin M.L. Burnett, GPLv2 or later, from [Lichess](https://github.com/lichess-org/lila).
- Puzzles and opening names: [Lichess open database](https://database.lichess.org), CC0.
- Fonts: Fredoka and Nunito, SIL Open Font License, in `fonts/`.
