/* Opening lessons. Every line starts from the normal starting board.
   you = the colour the child learns, moves = [move, why] for both sides. Names follow lichess-org/chess-openings (CC0). */
globalThis.OPENINGS = [
{ name: 'Italian Game', you: 'w', idea: 'Get your pieces out fast and point a bishop at f7, the weakest spot next to Black\'s king.', moves: [
 ['e4', 'Put a pawn in the middle. It also opens the door for your bishop and queen.'],
 ['e5', 'Black wants the middle too.'],
 ['Nf3', 'Your knight jumps out and attacks the pawn on e5.'],
 ['Nc6', 'Black\'s knight guards that pawn.'],
 ['Bc4', 'This is the Italian move! The bishop points at f7, right next to Black\'s king.'],
 ['Bc5', 'Black does the same thing and points at f2, next to your king.'],
 ['d3', 'A small pawn step. It guards e4 and lets your other bishop out.'],
 ['Nf6', 'Black\'s second knight comes out and looks at e4.'],
 ['Nc3', 'Your second knight comes out and guards e4 again.'],
 ['d6', 'Black guards e5 and lets the other bishop out.'],
 ['O-O', 'Castle! Your king is safe and your rook wakes up. You are ready to play.'] ] },
{ name: 'Four Knights Game', you: 'w', idea: 'All four knights come out first. It is easy to remember and very safe.', moves: [
 ['e4', 'Put a pawn in the middle.'], ['e5', 'Black does the same.'],
 ['Nf3', 'Knight number one comes out and attacks e5.'], ['Nc6', 'Knight number two guards e5.'],
 ['Nc3', 'Knight number three comes out and guards your pawn on e4.'], ['Nf6', 'Knight number four! Now all the knights are out.'],
 ['Bb5', 'Your bishop bothers the knight that guards e5.'], ['Bb4', 'Black copies you.'],
 ['O-O', 'Castle, so your king is safe.'], ['O-O', 'Black castles too.'],
 ['d3', 'Guard e4 and let your last bishop out.'] ] },
{ name: 'Ruy Lopez', you: 'w', idea: 'Your bishop bothers the knight that guards Black\'s middle pawn. It is also called the Spanish Game.', moves: [
 ['e4', 'Put a pawn in the middle.'], ['e5', 'Black does the same.'],
 ['Nf3', 'Your knight attacks the pawn on e5.'], ['Nc6', 'Black\'s knight guards it.'],
 ['Bb5', 'This is the Ruy Lopez move! The bishop attacks the knight that is guarding e5.'], ['a6', 'Black\'s little pawn says "go away" to your bishop.'],
 ['Ba4', 'Step back, but keep looking at the knight.'], ['Nf6', 'Black brings out a knight and attacks e4.'],
 ['O-O', 'Castle first. Your king is safe now.'], ['Be7', 'Black gets ready to castle.'],
 ['Re1', 'Your rook comes to guard the pawn on e4.'], ['b5', 'Black\'s pawn attacks your bishop again.'],
 ['Bb3', 'The bishop finds a good home. It points at f7, next to Black\'s king.'] ] },
{ name: 'London System', you: 'w', idea: 'You can play almost the same moves every time, so there is less to remember.', moves: [
 ['d4', 'Put the queen\'s pawn in the middle.'], ['d5', 'Black takes some of the middle too.'],
 ['Bf4', 'This is the London move! The bishop comes out before the pawns lock it in.'], ['Nf6', 'Black brings out a knight.'],
 ['e3', 'This pawn guards d4 and lets your other bishop out.'], ['e6', 'Black makes a strong wall and lets a bishop out.'],
 ['Nf3', 'Your knight comes out toward the middle.'], ['Bd6', 'Black\'s bishop wants to swap with yours.'],
 ['Bg3', 'Step back. If Black takes, your pawn takes back.'], ['O-O', 'Black castles.'],
 ['Bd3', 'This bishop points at h7, near Black\'s king. Now you can castle next.'] ] },
{ name: "Queen's Gambit", you: 'w', idea: 'Offer a side pawn to pull Black away from the middle.', moves: [
 ['d4', 'Put the queen\'s pawn in the middle.'], ['d5', 'Black does the same.'],
 ['c4', 'This is the gambit! You offer a pawn. If Black takes it, you get more of the middle, and you can usually win the pawn back.'], ['e6', 'Black says no thank you and guards d5.'],
 ['Nc3', 'Your knight comes out and attacks d5 too.'], ['Nf6', 'Black\'s knight guards d5.'],
 ['Bg5', 'Your bishop pins the knight. If it moves, you could take the queen!'], ['Be7', 'Black puts a bishop in between, so the knight can move again.'],
 ['e3', 'Guard your middle and let the other bishop out.'], ['O-O', 'Black castles.'],
 ['Nf3', 'Your last knight comes out. Next, move the bishop and castle.'] ] },
{ name: 'Stop the quick checkmate', you: 'b', idea: 'Some players bring the queen out right away and try to win in four moves. Here is how to stop it.', moves: [
 ['e4', 'White starts in the middle.'], ['e5', 'You take some of the middle too.'],
 ['Qh5', 'The queen comes out early! It attacks your pawn on e5.'], ['Nc6', 'Guard the pawn with your knight.'],
 ['Bc4', 'Watch out! The queen and the bishop both point at f7. White wants checkmate.'], ['g6', 'Your pawn blocks the queen and attacks it.'],
 ['Qf3', 'The queen looks at f7 again. White still wants checkmate.'], ['Nf6', 'Your knight blocks the road to f7. You are safe!'],
 ['Ne2', 'White finally brings out a knight.'], ['Bg7', 'Your bishop has a great home, and you can castle next.'] ] },
{ name: 'Caro-Kann Defense', you: 'b', idea: 'A strong little wall for Black. Your bishop gets out before the wall closes.', moves: [
 ['e4', 'White starts in the middle.'], ['c6', 'This is the Caro-Kann! A small step that gets ready for d5.'],
 ['d4', 'White takes even more of the middle.'], ['d5', 'Now you push back! Your c6 pawn is right behind to help.'],
 ['Nc3', 'White\'s knight guards e4.'], ['dxe4', 'Take the pawn.'],
 ['Nxe4', 'White takes back.'], ['Bf5', 'Your bishop comes out and attacks the knight.'],
 ['Ng3', 'The knight runs and attacks your bishop.'], ['Bg6', 'Step back to a safe square.'],
 ['Nf3', 'White brings out the other knight.'], ['Nd7', 'Your knight comes out and gets ready to help the other one.'] ] },
{ name: 'French Defense', you: 'b', idea: 'Start with a small step, then hit back in the middle.', moves: [
 ['e4', 'White starts in the middle.'], ['e6', 'This is the French move! A small step that gets ready for d5.'],
 ['d4', 'White takes more of the middle.'], ['d5', 'Push back and attack the pawn on e4.'],
 ['exd5', 'White takes your pawn.'], ['exd5', 'You take back. Now your bishop has an open road.'],
 ['Nf3', 'White brings out a knight.'], ['Nf6', 'You bring one out too.'],
 ['Bd3', 'White gets ready to castle.'], ['Bd6', 'So do you!'],
 ['O-O', 'White castles.'], ['O-O', 'You castle too. Everything is safe and even.'] ] },
{ name: 'Scandinavian Defense', you: 'b', idea: 'Hit the middle pawn on the very first move.', moves: [
 ['e4', 'White starts in the middle.'], ['d5', 'This is the Scandinavian! You attack that pawn right away.'],
 ['exd5', 'White takes it.'], ['Qxd5', 'Your queen takes back.'],
 ['Nc3', 'White\'s knight comes out and attacks your queen.'], ['Qa5', 'Move the queen to the side, where she is safe.'],
 ['d4', 'White takes the middle.'], ['Nf6', 'Bring out a knight.'],
 ['Nf3', 'White does the same.'], ['c6', 'This little pawn makes a hole for your queen to come home if she needs to.'] ] },
];
/* Defenses that a second opening also leads to, by another order of moves in the list from Lichess (tools/also.js) */
globalThis.ALSO = { 'Benoni Defense': ['English Opening'], 'London System': ['Indian Defense: Knights Variation'], 'Semi-Slav Defense': ['Indian Defense: Anti-Nimzo-Indian', "Queen's Pawn Game: Zukertort Variation"], 'Semi-Slav Defense Accepted': ['Indian Defense: Anti-Nimzo-Indian'] };
