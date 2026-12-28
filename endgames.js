/* The endgame lessons. Our own boards, checked move by move (tools/eg/check.js): up to four pieces against solved endgame tables (Syzygy), the rest with Stockfish.
   you: the colour the child plays. goal: 'mate', 'queen' (a pawn becomes a queen and stays), 'take' (win the last piece or pawn, named in prize) or 'draw'.
   moves: [move, why, { box: [corner, corner], rings: [squares] } to draw on the board while this move is asked for].
   slip: what to remember after a move that spoils it. boards: other starts for "Try a new board". theme: puzzles of the same kind */
const ENDINGS = [
  { id: 'rooks', name: 'Two rooks checkmate', you: 'w', goal: 'mate', fen: '8/8/8/4k3/8/8/1R6/R5K1 w - - 0 1', theme: 'rookEndgame',
    idea: 'One rook guards a row. The other rook checks on the next row. The king gets pushed to the edge, like mowing a lawn.', start: 'Black has only a king. Your two rooks can checkmate him without any help.',
    slip: 'Keep your rooks far away from the king, and never leave one where he can take it.',
    moves: [['Ra4', 'Your rook guards all of row 4. Now the king can never walk down past it.', { box: ['a4', 'h4'] }], ['Kd5', 'The king stays close to your rooks. He wants to take one.'],
      ['Rb5+', 'Check on the next row! Row 4 is guarded too, so the king has to go up.', { box: ['a4', 'h5'] }], ['Kc6', 'The king steps up and attacks your rook.'],
      ['Rh5', 'Your rook runs far away along the same row. It is safe there, and it still guards row 5.', { box: ['a5', 'h5'] }], ['Kb6', 'The king walks toward your other rook.'],
      ['Rg4', 'This rook moves away from the king too. Now it has a clear road to row 6.'], ['Kc6', 'The king has to move. He still can\'t go down.'],
      ['Rg6+', 'Check on row 6! Your other rook guards row 5, so he has to go up again.', { box: ['a5', 'h6'] }], ['Kd7', 'Up he goes. Only two rows are left.'],
      ['Rh7+', 'Check on row 7! The rooks take turns, row after row.', { box: ['a6', 'h7'] }], ['Ke8', 'The king is on the last row. There is nowhere further to go.'],
      ['Rg8#', 'Checkmate! One rook checks on row 8 and the other guards row 7.', { box: ['a7', 'h8'] }]],
    boards: ['8/8/3k4/8/8/8/6R1/K6R w - - 0 1', '8/8/8/8/4k3/8/R7/1R4K1 w - - 0 1', '8/2k5/8/8/8/8/5RR1/K7 w - - 0 1'] },
  { id: 'queen', name: 'Queen checkmate', you: 'w', goal: 'mate', fen: '8/8/8/3k4/8/4K3/1Q6/8 w - - 0 1', theme: 'queenEndgame',
    idea: 'Your queen makes a box around the king and makes it smaller. Then your own king walks over to help.', start: 'Black has only a king. Your queen can\'t checkmate him alone, so your king has to help.',
    slip: 'Watch out for two things: a queen that the king can take, and a king with no moves who is not in check. That is a draw!',
    moves: [['Qc3', 'Your queen stands one knight\'s jump away from the king. She is safe there, and the king\'s box gets small.'], ['Kd6', 'The king has to back up.'],
      ['Qc4', 'Your queen copies the king: he went up one, so she goes up one.'], ['Kd7', 'The king backs up again.'],
      ['Qc5', 'Copy him again! She is still a knight\'s jump away.'], ['Ke8', 'The king is on the last row now.'],
      ['Qc7', 'Now your queen guards all of row 7. The king is stuck on the last row, but he can still move, so it is not a draw.', { box: ['a7', 'h7'] }], ['Kf8', 'All he can do is step side to side.'],
      ['Kf4', 'Your queen holds him there, so your king can come and help.'], ['Ke8', 'Step.'],
      ['Kf5', 'Closer!'], ['Kf8', 'Step.'],
      ['Kf6', 'Your king is close enough. He guards e7, f7 and g7.', { rings: ['e7', 'f7', 'g7'] }], ['Ke8', 'The king steps back.'],
      ['Qe7#', 'Checkmate! The queen checks from right in front, and your king guards her, so she can\'t be taken.']],
    boards: ['8/8/8/4k3/8/8/8/K6Q w - - 0 1', '8/8/2k5/8/8/8/3Q4/6K1 w - - 0 1', '7K/8/8/8/3k4/8/8/1Q6 w - - 0 1'] },
  { id: 'rook', name: 'Rook checkmate', you: 'w', goal: 'mate', fen: '8/3k4/8/3K4/8/8/8/R7 w - - 0 1', theme: 'rookEndgame',
    idea: 'When the two kings stand face to face, check from the side with your rook. The king has to step back.', start: 'The kings stand face to face, with one square between them. Your king guards three squares in front of the other king.',
    slip: 'Keep your rook where the king can\'t take it, and use your king to stand in front of him.',
    moves: [['Ra7+', 'Check from the side! Your king guards c6, d6 and e6, so the king has to go back to the last row.', { rings: ['c6', 'd6', 'e6'] }], ['Kd8', 'Now your rook guards row 7, so he is stuck on the last row.'],
      ['Kd6', 'Face to face again. But this time it is his turn, so he has to step to the side.'], ['Ke8', 'He steps away.'],
      ['Ke6', 'Follow him! Face to face again.'], ['Kf8', 'He steps away again.'],
      ['Kf6', 'Keep following. He is running out of squares.'], ['Kg8', 'He is almost in the corner.'],
      ['Kg6', 'Face to face once more.'], ['Kh8', 'He is in the corner now, with nowhere left to run.'],
      ['Ra8#', 'Checkmate! The rook checks along the last row, and your king guards g7 and h7.', { rings: ['g7', 'h7'] }]],
    boards: ['4k3/8/8/4K3/8/8/8/R7 w - - 0 1', '8/8/8/4k3/8/4K3/8/7R w - - 0 1', '2k5/8/8/3K4/8/8/8/7R w - - 0 1'] },

  { id: 'race', name: 'Can he catch the pawn?', you: 'w', goal: 'queen', fen: '8/8/8/5k2/P7/8/8/6K1 w - - 0 1', theme: 'pawnEndgame',
    idea: 'Draw a square from your pawn to the last row. If the other king can\'t step into it, nobody can catch the pawn.', start: 'Look at the box. It is as wide as the pawn\'s road is long. The king is outside, and it is your turn. Run!',
    slip: 'Don\'t wait! Every move counts in a race.',
    moves: [['a5', 'Run! The box gets smaller with every step, and the king is still outside.', { box: ['a4', 'e8'] }], ['Ke6', 'He chases the pawn.'],
      ['a6', 'Keep running. Don\'t stop to move your king.', { box: ['a5', 'd8'] }], ['Kd7', 'He is one step too late.'],
      ['a7', 'One more step to go!', { box: ['a6', 'c8'] }], ['Kc7', 'He is close, but he can\'t stop it.'],
      ['a8=Q', 'A new queen! The king can\'t take her. Now you can win with the queen checkmate.']],
    boards: ['8/8/8/8/7P/2k5/8/K7 w - - 0 1', '8/2k5/8/8/7P/8/8/3K4 w - - 0 1', '8/8/8/1P3k2/8/8/8/7K w - - 0 1'] },
  { id: 'first', name: 'King first, pawn second', you: 'w', goal: 'queen', fen: '4k3/8/8/4K3/4P3/8/8/8 w - - 0 1', theme: 'pawnEndgame',
    idea: 'Don\'t push the pawn right away. Your king walks in front and clears the road.', start: 'Black\'s king stands on the pawn\'s road. Who should go first, your king or your pawn?',
    slip: 'Let your king go first. He pushes the other king off the road, and then the pawn can run.',
    moves: [['Ke6', 'The king goes first! He guards d7, e7 and f7, the squares in front of him.', { rings: ['d7', 'e7', 'f7'] }], ['Kd8', 'Black\'s king has to step to the side.'],
      ['Kf7', 'Your king guards e6, e7 and e8. That is the pawn\'s whole road at the end!', { rings: ['e6', 'e7', 'e8'] }], ['Kd7', 'Black\'s king waits beside the road.'],
      ['e5', 'Now the pawn can come.'], ['Kd8', 'He can\'t get in front of the pawn any more.'],
      ['e6', 'Your king guards the pawn here.'], ['Kc7', 'Black\'s king has no good move.'],
      ['e7', 'One more step, and your king guards the last square.', { rings: ['e8'] }], ['Kd7', 'He attacks e8, but so does your king.'],
      ['e8=Q+', 'A new queen, and it\'s check! Your king guards her, so she is safe.']],
    boards: ['3k4/8/8/3K4/3P4/8/8/8 w - - 0 1', '5k2/8/8/5K2/8/5P2/8/8 w - - 0 1', '2k5/8/8/2K5/2P5/8/8/8 w - - 0 1'] },
  { id: 'face', name: 'The face-off', you: 'w', goal: 'queen', fen: '8/3k4/8/8/2KP4/8/8/8 w - - 0 1', theme: 'pawnEndgame',
    idea: 'Stand face to face with the other king when it is his turn. He has to step aside, and your king walks in. Grown-ups call it the opposition.', start: 'Both kings want the squares in front of the pawn. Only one move wins here!',
    slip: 'Try to stand face to face with the other king, with one square between you, when it is his turn.',
    moves: [['Kd5', 'Face to face! It is Black\'s turn, so he has to step aside. This is the only move that wins.'], ['Kc7', 'He steps to one side.'],
      ['Ke6', 'So your king goes past him on the other side.'], ['Kd8', 'He hurries back in front of the pawn.'],
      ['Kd6', 'Face to face again, and it is his turn again.'], ['Kc8', 'He has to step aside once more.'],
      ['Ke7', 'Now your king guards d6, d7 and d8, the pawn\'s last three squares.', { rings: ['d6', 'd7', 'd8'] }], ['Kc7', 'Black\'s king waits beside the road.'],
      ['d5', 'The road is safe, so the pawn can run.'], ['Kc8', 'He can only watch.'],
      ['d6', 'Run! Your king guards the pawn.'], ['Kb7', 'He can\'t stop it.'],
      ['d7', 'One more step to go!'], ['Kc7', 'He attacks d8, but your king guards it.'],
      ['d8=Q+', 'A new queen, and it\'s check! Your king guards her.']],
    boards: ['8/4k3/8/8/3KP3/8/8/8 w - - 0 1', '8/5k2/8/8/4KP2/8/8/8 w - - 0 1', '8/8/4k3/8/8/3KP3/8/8 w - - 0 1'] },

  { id: 'back', name: 'Stop the pawn', you: 'b', goal: 'draw', fen: '8/8/4k3/4P3/4K3/8/8/8 b - - 0 1', theme: 'pawnEndgame',
    idea: 'Stay in front of the pawn. When you have to go back, go straight back. Then stand face to face with the other king.', start: 'You are Black, and White has one more pawn. You can\'t win, but you can stop the pawn. A draw is half a point!',
    slip: 'Stay in front of the pawn, go straight back, and meet the other king face to face.',
    moves: [['Ke7', 'Straight back! You are still in front of the pawn, ready to go left or right.'], ['Kd5', 'White\'s king comes closer.'],
      ['Kd7', 'Face to face! White\'s king can\'t get past you.'], ['e6+', 'The pawn pushes you with a check.'],
      ['Ke7', 'Stand right in front of the pawn again. A pawn can\'t take straight ahead.'], ['Ke5', 'White\'s king guards the pawn.'],
      ['Ke8', 'Straight back! This is the most important move. Going to the side loses.'], ['Kd6', 'White\'s king steps up.'],
      ['Kd8', 'Face to face again.'], ['e7+', 'The pawn takes its last step.'],
      ['Ke8', 'Stand in front of the pawn. It is stuck!'], ['Ke6', 'White has to guard the pawn. But now you have no moves, and you are not in check. That is a stalemate, so it\'s a draw!']],
    boards: ['8/8/3k4/3P4/3K4/8/8/8 b - - 0 1', '8/8/8/2k5/2P5/2K5/8/8 b - - 0 1', '8/5k2/8/5P2/4K3/8/8/8 b - - 0 1'] },
  { id: 'corner', name: 'Run to the corner', you: 'b', goal: 'draw', fen: '8/3k4/1K6/P7/8/8/8/8 b - - 0 1', theme: 'pawnEndgame',
    idea: 'A pawn on the edge of the board is special. If your king gets to the corner in front of it, nobody can chase you out.', start: 'You are Black. White\'s pawn is on the edge of the board. Hurry toward the corner on a8!',
    slip: 'Stay close to the corner in front of the pawn, or keep White\'s king shut in there.',
    moves: [['Kc8', 'Run toward the corner! Every other move loses.', { rings: ['a8'] }], ['Ka7', 'White\'s king tries to keep you out of the corner. But now he stands in the way of his own pawn!'],
      ['Kc7', 'Shut him in! He can\'t come out past you, and the pawn can\'t get past him.', { rings: ['b6', 'b7', 'b8'] }], ['a6', 'The pawn comes up behind him.'],
      ['Kc8', 'You still guard b7 and b8, so he can\'t get past you there. If he goes back down, the corner is yours.', { rings: ['b7', 'b8'] }], ['Kb6', 'White\'s king comes back out.'],
      ['Kb8', 'Stand next to the corner. The pawn can\'t come through.', { rings: ['a8'] }], ['a7+', 'The pawn checks you.'],
      ['Ka8', 'Into the corner! The pawn is stuck.'], ['Ka6', 'White has to guard the pawn. You have no moves, and you are not in check. That is a stalemate, so it\'s a draw!']],
    boards: ['8/4k3/6K1/7P/8/8/8/8 b - - 0 1', '8/8/8/7P/3k4/6K1/8/8 b - - 0 1', '5k2/8/7K/7P/8/8/8/8 b - - 0 1'] },

  { id: 'break3', name: 'The pawn breakthrough', you: 'w', goal: 'queen', fen: '7k/ppp5/8/PPP5/8/8/8/7K w - - 0 1', theme: 'pawnEndgame',
    idea: 'Three pawns against three pawns. Give away two of them, and the last one runs through.', start: 'Black\'s king is far away. One of your pawns is going to get through. Which one goes first?',
    slip: 'Start with the pawn in the middle, and be quick. The other king is far away now, but not for long.',
    moves: [['b6', 'The middle pawn goes first! It attacks two pawns at once.'], ['axb6', 'Black takes it.'],
      ['c6', 'Give another one! If Black doesn\'t take it, your pawn takes on b7.'], ['bxc6', 'Black takes again. But look: nobody guards the a-file any more.'],
      ['a6', 'Now run! There is nobody in front of this pawn.'], ['b5', 'Black\'s pawn runs too, but it is too far behind.'],
      ['a7', 'One more step to go!'], ['b4', 'Black is too late.'],
      ['a8=Q+', 'A new queen, and it\'s check! You gave two pawns and got a queen.']],
    boards: ['k7/5ppp/8/5PPP/8/8/8/K7 w - - 0 1', '7k/ppp5/8/PPP5/8/8/6K1/8 w - - 0 1', '8/ppp4k/8/PPP5/8/8/8/6K1 w - - 0 1'] },
  { id: 'decoy', name: 'The faraway pawn', you: 'w', goal: 'queen', fen: '8/8/3k4/6p1/P2K2P1/8/8/8 w - - 0 1', theme: 'pawnEndgame',
    idea: 'A pawn far away from the others is a great trick. The other king has to chase it, and your king eats what he leaves behind.', start: 'Your a-pawn is all alone, far from the other pawns. Use it to pull Black\'s king away!',
    slip: 'Let the faraway pawn pull the king to one side, while your king goes to the other side.',
    moves: [['a5', 'Run! Black\'s king has to go and stop this pawn.'], ['Kc6', 'He goes after it.'],
      ['Ke5', 'He went left, so your king goes right.'], ['Kb5', 'He is going to take the pawn. That\'s fine!'],
      ['Kf5', 'Your king attacks the pawn on g5, and nobody guards it.', { rings: ['g5'] }], ['Kxa5', 'He takes your faraway pawn. Now he is far from everything else.'],
      ['Kxg5', 'Your king takes the last black pawn.'], ['Kb6', 'He hurries back.'],
      ['Kf6', 'Your king clears the road. He guards g5, g6 and g7.', { rings: ['g5', 'g6', 'g7'] }], ['Kc7', 'He is still too far away.'],
      ['g5', 'Now the pawn can run.'], ['Kd7', 'He comes closer.'],
      ['g6', 'Keep going! Your king guards the pawn.'], ['Ke8', 'He is nearly there.'],
      ['g7', 'Too late for him! Your king guards the pawn and f7.', { rings: ['f7'] }], ['Kd7', 'He can\'t stop it.'],
      ['g8=Q', 'A new queen! The faraway pawn did its job.']],
    boards: ['8/8/4k3/1p6/1P2K2P/8/8/8 w - - 0 1', '8/8/2k5/5p2/P1K2P2/8/8/8 w - - 0 1', '8/8/5k2/2p5/2P2K1P/8/8/8 w - - 0 1'] },

  { id: 'wall', name: 'The rook wall', you: 'b', goal: 'draw', fen: '3k4/R7/1r6/3PK3/8/8/8/8 b - - 0 1', theme: 'rookEndgame',
    idea: 'Your rook guards a row like a wall. When the pawn steps onto that row, your rook goes far away and checks from behind. Grown-ups call it the Philidor position.', start: 'You are Black, one pawn down. Your king stands in front of the pawn, and your rook keeps White\'s king off row 6.',
    slip: 'Keep your rook on row 6 until the pawn steps there. Then go far away and give checks from behind.',
    moves: [['Rg6', 'Just wait! Your rook stays on row 6, so White\'s king can\'t come closer.', { box: ['a6', 'h6'] }], ['d6', 'The pawn steps onto the wall. Now White\'s king has nobody to hide behind!'],
      ['Rg1', 'Time to go far away, to the other end of the board.'], ['Ke6', 'White\'s king wants to checkmate you.'],
      ['Re1+', 'Check from behind! White\'s pawn can\'t hide him any more.'], ['Kd5', 'He has to move.'],
      ['Rd1+', 'Check again!'], ['Kc6', 'He tries the other side.'],
      ['Rc1+', 'And check again. Your rook is too far away to be chased.'], ['Kb7', 'He steps away from his pawn.'],
      ['Rb1+', 'Still check! White\'s king can\'t hide from the checks and keep his pawn too, so this is a draw.']],
    boards: ['4k3/R7/7r/4PK2/8/8/8/8 b - - 0 1', '2k5/7R/r7/2PK4/8/8/8/8 b - - 0 1', '3k4/7R/r7/3PK3/8/8/8/8 b - - 0 1'] },
  { id: 'bridge', name: 'Build a bridge', you: 'w', goal: 'queen', fen: '6K1/4k1P1/8/8/8/8/7r/5R2 w - - 0 1', theme: 'rookEndgame',
    idea: 'Your king stands in front of his own pawn and has to come out. Your rook builds a bridge to hide him from the checks. Grown-ups call it the Lucena position.', start: 'Your pawn is one step from the end, but your own king is in the way. Black\'s king and rook guard the way out.',
    slip: 'Put your rook on row 4 first. Then walk your king out and down toward it.',
    moves: [['Re1+', 'Check! Black\'s king has to step further away from your pawn.'], ['Kd7', 'He steps away.'],
      ['Re4', 'Your rook goes to row 4. That is the start of the bridge. Soon you will see why.', { box: ['a4', 'h4'] }], ['Rh1', 'Black waits.'],
      ['Kf7', 'Now your king comes out, and the pawn wants to become a queen.'], ['Rf1+', 'Black has to give check.'],
      ['Kg6', 'Walk down, and stay next to your pawn.'], ['Rg1+', 'Check again.'],
      ['Kf6', 'Keep walking. You still guard the pawn.'], ['Rf1+', 'And again.'],
      ['Kg5', 'One more step. Now look at your rook on row 4.', { box: ['a4', 'h4'] }], ['Rg1+', 'Black gives one more check.'],
      ['Rg4', 'The bridge! Your rook jumps in between, and your king guards it.'], ['Rxg4+', 'Black takes your rook.'],
      ['Kxg4', 'You take back. Now nobody can stop the pawn.'], ['Ke7', 'Black\'s king is too far away.'],
      ['g8=Q', 'A new queen! The bridge worked.']],
    boards: ['1K6/1P1k4/8/8/8/8/r7/2R5 w - - 0 1', '3K4/3P2k1/8/8/8/8/2r5/5R2 w - - 0 1', '2K5/2P2k2/8/8/8/8/1r6/4R3 w - - 0 1'] },

  { id: 'sixth', name: 'The strongest king', you: 'w', goal: 'queen', fen: '4k3/8/4K3/4P3/8/8/8/8 w - - 0 1', theme: 'pawnEndgame',
    idea: 'When your king stands on row 6 with his pawn right behind him, you always win.', start: 'Your king is on row 6, in front of his pawn. That is the best place for him.',
    slip: 'Let your king step to the side first. Then push the pawn, and help it to the last row.',
    moves: [['Kd6', 'Step to the side to make room for the pawn. Your king still guards e7.', { rings: ['e7'] }], ['Kd8', 'He stays close and stands face to face with your king.'],
      ['e6', 'Now the pawn moves up. Your king guards it.'], ['Ke8', 'He blocks the road.'],
      ['e7', 'Push again! He has to leave the last row, because your king guards d7 and d8 is guarded by the pawn.', { rings: ['d8', 'd7'] }], ['Kf7', 'It is the only square he has.'],
      ['Kd7', 'Your king guards the pawn and the new queen\'s square.', { rings: ['e8'] }], ['Kg7', 'He can\'t stop it any more.'], ['e8=Q', 'A new queen! From row 6 it always works.']],
    boards: ['8/2k5/4K3/3P4/8/8/8/8 w - - 0 1', '1k6/8/1K6/1P6/8/8/8/8 w - - 0 1', '8/3k4/8/4PK2/8/8/8/8 w - - 0 1'] },
  { id: 'hands', name: 'Pawns that help each other', you: 'w', goal: 'queen', fen: '8/8/8/1P6/P1k5/8/8/6K1 w - - 0 1', theme: 'pawnEndgame',
    idea: 'One pawn guards the other. If the king takes the pawn at the back, the pawn in front runs away.', start: 'Your king is far away, but your two pawns can look after each other.',
    slip: 'Don\'t rush the pawns. Bring your king, and when the other king takes the pawn at the back, run with the front one.',
    moves: [['Kf2', 'No hurry! The pawns are fine, so your king comes to help.'], ['Kb4', 'He attacks the pawn on a4.'],
      ['Ke3', 'Let him! If he takes on a4, he is too far from the other pawn.'], ['Kxa4', 'He is hungry and takes it.'],
      ['b6', 'Now run! He can\'t catch this pawn.', { box: ['b6', 'd8'] }], ['Kb5', 'He runs after it.'], ['b7', 'One more step to go.'], ['Kc6', 'Too late!'], ['b8=Q', 'A new queen!']],
    boards: ['8/8/8/kP6/P7/8/4K3/8 w - - 0 1', '8/8/8/6P1/6kP/8/2K5/8 w - - 0 1'] },
  { id: 'corner8', name: 'The queen guards the corner', you: 'w', goal: 'queen', fen: '8/8/8/P4k2/7p/8/8/K7 w - - 0 1', theme: 'pawnEndgame',
    idea: 'Both pawns run. Your new queen looks all the way across the board and stops the other pawn.', start: 'Both sides have a pawn that runs, and nobody can catch them. You go first!',
    slip: 'In a race, count the steps and run right away.',
    moves: [['a6', 'Run! You need three steps.'], ['h3', 'Black\'s pawn runs too.'], ['a7', 'Two steps done.'], ['h2', 'Black needs only one more step.'],
      ['a8=Q', 'You are first! And look: from a8 your queen guards h1, so Black\'s pawn can\'t get there.', { rings: ['h1'] }]],
    boards: ['8/8/8/2k4P/p7/8/8/7K w - - 0 1', '8/8/P7/5k2/8/7p/8/K7 w - - 0 1'] },
  { id: 'edge', name: 'Shut the door', you: 'w', goal: 'queen', fen: '8/3k4/1K6/8/P7/8/8/8 w - - 0 1', theme: 'pawnEndgame',
    idea: 'A pawn on the edge only wins if the other king can\'t reach the corner. So your king shuts the door.', start: 'If Black\'s king gets to the corner a8, it is a draw. Keep him out!',
    slip: 'Keep the other king out of the corner first. Then push the pawn.',
    moves: [['Kb7', 'The door is shut! Your king guards a8, b8, c8 and c7.', { rings: ['a8', 'b8', 'c8', 'c7'] }], ['Kd6', 'He can\'t get in.'], ['a5', 'Now the pawn can run.'], ['Kc5', 'He tries to catch it from behind.'],
      ['a6', 'Run! Your king guards the pawn.'], ['Kb5', 'He is close, but he can\'t take it.'], ['a7', 'One more step.'], ['Ka5', 'He is too late.'], ['a8=Q+', 'A new queen, with check!']],
    boards: ['8/1K6/3k4/8/P7/8/8/8 w - - 0 1', '8/8/4k1K1/8/7P/8/8/8 w - - 0 1'] },
  { id: 'spare', name: 'The extra step', you: 'w', goal: 'queen', fen: '8/8/4k3/8/4K3/8/4P3/8 w - - 0 1', theme: 'pawnEndgame',
    idea: 'The kings stand face to face and it is your turn. That is bad for you! So let the pawn take a small step, and now it is his turn.', start: 'The kings stand face to face. Whoever has to move must step aside. Your pawn has an extra step to use!',
    slip: 'Save the small pawn step for when the kings stand face to face and it is your turn.',
    moves: [['e3', 'One small step! Now it is Black\'s turn, and his king has to move aside.'], ['Kf6', 'He has to step aside.'], ['Kd5', 'He went one way, so your king walks past him on the other side.'], ['Kf5', 'He walks up on his side.'],
      ['e4+', 'The pawn steps up with check, and your king guards it.'], ['Kf6', 'He has to go back.'], ['Kd6', 'Your king goes in front of the pawn.'], ['Kf7', 'He goes back again.'],
      ['e5', 'The pawn follows.'], ['Ke8', 'He wants to block the road.'], ['Ke6', 'King on row 6, pawn right behind him. That always wins!'], ['Kd8', 'He has to step aside.'],
      ['Kf7', 'Your king guards the road: e6, e7 and e8.', { rings: ['e6', 'e7', 'e8'] }], ['Kd7', 'He looks at the pawn.'], ['e6+', 'Go!'], ['Kd6', 'He can\'t take it, because your king guards it.'], ['e7', 'One more step.'], ['Kd7', 'He is too late.'], ['e8=Q+', 'A new queen!']],
    boards: ['8/4k3/8/8/3K4/4P3/8/8 w - - 0 1', '8/8/2k5/8/8/1K6/2P5/8 w - - 0 1', '8/8/1k6/8/1K6/8/1P6/8 w - - 0 1'] },
  { id: 'swap', name: 'Swap when you are ahead', you: 'w', goal: 'queen', fen: '4k3/4r3/8/3K4/3P4/8/8/4R3 w - - 0 1', theme: 'rookEndgame',
    idea: 'You have one pawn more. Swap the rooks, and a hard ending turns into an easy one.', start: 'You both have a rook, but you have an extra pawn. What happens if the rooks go away?',
    slip: 'Swap the rooks first. Then lead with your king, and use the face-off.',
    moves: [['Rxe7+', 'Swap the rooks! Now there is only your king and pawn against his king.'], ['Kxe7', 'He has to take back.'], ['Ke5', 'Face to face! Your king leads the way.'], ['Kd7', 'He has to step aside.'],
      ['Kd5', 'Face to face again. You know this from the face-off.'], ['Kc7', 'He steps aside again.'], ['Ke6', 'Your king walks past him.'], ['Kd8', 'He goes back in front of the pawn.'],
      ['Kd6', 'King on row 6, and it is his turn.'], ['Kc8', 'He steps aside.'], ['Ke7', 'Your king guards the road: d6, d7 and d8.', { rings: ['d6', 'd7', 'd8'] }], ['Kc7', 'He watches the road.'],
      ['d5', 'Now the pawn can come.'], ['Kc8', 'Nothing helps him.'], ['d6', 'Next step.'], ['Kb7', 'He waits.'], ['d7', 'Nearly there.'], ['Kc7', 'Too late.'], ['d8=Q+', 'A new queen! Swapping made it easy.']],
    boards: ['8/3rk3/8/1K6/2P5/8/8/3R4 w - - 0 1', '8/1kr5/8/3K4/3P4/8/8/2R5 w - - 0 1', 'k7/r7/8/1K6/1P6/8/8/R7 w - - 0 1'] },
  { id: 'two1', name: 'The free pawn goes first', you: 'w', goal: 'queen', fen: '6k1/p7/8/8/PP6/8/8/6K1 w - - 0 1', theme: 'pawnEndgame',
    idea: 'Two pawns against one. Start with the pawn that has nobody in front of it.', start: 'Black\'s pawn stands in the way of your a-pawn. But nobody stands in front of your b-pawn!',
    slip: 'Push the pawns quickly, side by side, before the other king comes back.',
    moves: [['b5', 'The free pawn goes first.'], ['Kf7', 'Black\'s king hurries back.'], ['a5', 'Now the pawns stand side by side.'], ['Ke7', 'He comes closer.'],
      ['b6', 'Offer him a pawn!'], ['axb6', 'He takes it.'], ['a6', 'Don\'t take back! Run past. Now nobody stands in front of your pawn.', { box: ['a6', 'c8'] }], ['Kd6', 'He is too far away.'],
      ['a7', 'One more step.'], ['Kc7', 'Nearly, but too late.'], ['a8=Q', 'A new queen!']],
    boards: ['8/p5k1/8/8/PP6/8/8/5K2 w - - 0 1', '1k6/7p/8/8/6PP/8/8/1K6 w - - 0 1'] },
  { id: 'guarded', name: 'The guarded pawn', you: 'w', goal: 'queen', fen: '8/8/2k5/1pP5/1P4P1/6K1/8/8 w - - 0 1', theme: 'pawnEndgame',
    idea: 'A pawn guarded by another pawn is very strong. The other king has to watch it all the time and can\'t go anywhere else.', start: 'Your pawn on c5 is guarded by the pawn on b4. Black\'s king has to stay near it.',
    slip: 'Make him choose! He can\'t stop two pawns that are far apart.',
    moves: [['g5', 'Your other pawn starts to run on the far side.'], ['Kd5', 'He goes after it.'], ['g6', 'Come and get me!'], ['Ke6', 'He leaves the c-pawn alone.'],
      ['c6', 'Now the guarded pawn runs!'], ['Kf6', 'He can\'t be in two places.'], ['c7', 'One more step.'], ['Kxg6', 'He takes this pawn, but the other one gets there.'], ['c8=Q', 'A new queen!']],
    boards: ['8/8/8/1pP3P1/1Pk5/8/7K/8 w - - 0 1', '8/8/5k2/5Pp1/1P4P1/1K6/8/8 w - - 0 1'] },
  { id: 'mine', name: 'Don\'t touch it first', you: 'w', goal: 'take', prize: 'pawn', fen: '8/4K3/8/2p5/2P5/8/3k4/8 w - - 0 1', theme: 'pawnEndgame',
    idea: 'Two pawns are stuck. If both kings touch them, the one who has to move loses his pawn. So get there at the right moment!', start: 'The two pawns can\'t move. Each king guards his own and wants to win the other one.',
    slip: 'Don\'t go next to the pawn too early. Wait one step away, then step in when the other king can\'t guard it.',
    moves: [['Kd6', 'Stop here! From d6 you attack the pawn on c5.', { rings: ['c5'] }], ['Kd3', 'He attacks your pawn too.'],
      ['Kd5', 'This is the magic square. You guard your pawn and attack his at the same time.', { rings: ['c4', 'c5'] }], ['Kc3', 'He has to move, and nothing helps.'], ['Kxc5', 'You win the pawn, and your king still guards your own pawn. The rest is king and pawn against king.']],
    boards: ['8/1K6/8/3p4/3P4/8/2k5/8 w - - 0 1', '8/1K6/8/2p5/2P5/k7/8/8 w - - 0 1', '8/8/2K5/4p3/4P3/3k4/8/8 w - - 0 1'] },
  { id: 'shoulder', name: 'Push him away', you: 'w', goal: 'take', prize: 'pawn', fen: '8/1p6/7k/1P6/8/6K1/8/8 w - - 0 1', theme: 'pawnEndgame',
    idea: 'Two kings race to the same place. Walk so that your king is in the other king\'s way.', start: 'Both kings want to get to the pawns on the other side. Go there, and get in his way!',
    slip: 'Walk on the slanted line, close to the other king, so that he can\'t get past you.',
    moves: [['Kf4', 'Right in his way! Now he can\'t step to g5.', { rings: ['g5'] }], ['Kg6', 'He has to go around.'], ['Ke5', 'Still in his way. He can\'t step to f6 or f5.', { rings: ['f6', 'f5'] }], ['Kf7', 'Around again.'],
      ['Kd6', 'And again! You guard e7 and e6.', { rings: ['e7', 'e6'] }], ['Ke8', 'He is too slow.'], ['Kc7', 'You are first at the pawn.', { rings: ['b7'] }], ['b6', 'It tries to run away.'], ['Kxb6', 'You win the pawn!']],
    boards: ['8/6p1/k7/6P1/8/1K6/8/8 w - - 0 1', '8/k4p2/8/5P2/8/2K5/8/8 w - - 0 1', '8/1p6/6k1/1P6/5K2/8/8/8 w - - 0 1'] },
  { id: 'triangle', name: 'Walk in a triangle', you: 'w', goal: 'queen', fen: '2k5/8/p1P5/P2K4/8/8/8/8 w - - 0 1', theme: 'pawnEndgame',
    idea: 'Sometimes you want the same board, but with the other side to move. Walk in a triangle: three steps for you, two steps for him.', start: 'If it was Black\'s turn now, his king would have to step away and yours could walk in. So you need to waste one move.',
    slip: 'Walk around in a small triangle, and come back to the same square when it is his turn.',
    moves: [['Kc4', 'First corner of the triangle.', { rings: ['d5', 'd4'] }], ['Kb8', 'He can only step back and forth.'], ['Kd4', 'Second corner.'], ['Kc8', 'Back again.'], ['Kd5', 'Home again! It is the same board as at the start, but now it is his turn.'], ['Kc7', 'He has to move.'],
      ['Kc5', 'Now your king walks in.'], ['Kd8', 'He steps back.'], ['Kb6', 'You attack the pawn on a6.', { rings: ['a6'] }], ['Kc8', 'He can\'t guard it.'], ['Kxa6', 'You win the pawn!'], ['Kc7', 'He looks at your c-pawn.'],
      ['Kb5', 'Guard it.'], ['Kc8', 'He waits.'], ['Kb6', 'Closer.'], ['Kd8', 'He steps aside.'], ['c7+', 'Push, with check!'], ['Ke7', 'He runs out of road.'], ['c8=Q', 'A new queen!']],
    boards: ['8/k7/p1P5/P7/8/1K6/8/8 w - - 0 1', '5k2/8/5P1p/7P/8/4K3/8/8 w - - 0 1'] },
  { id: 'far', name: 'The far face-off', you: 'w', goal: 'queen', fen: '8/4k3/8/8/8/8/2P2K2/8 w - - 0 1', theme: 'pawnEndgame',
    idea: 'The face-off also works from far away. With three squares between the kings, the one who does not have to move is stronger.', start: 'The kings are far apart. Find the square where they look at each other, with three squares in between.',
    slip: 'Count the squares between the kings: one, three or five. When it is his turn, that is good for you.',
    moves: [['Ke3', 'Three squares between the kings, and it is his turn. That is the far face-off!', { rings: ['e4', 'e5', 'e6'] }], ['Ke6', 'He comes closer.'], ['Ke4', 'One square in between now. You keep the face-off.'], ['Kd6', 'He steps aside.'],
      ['Kd4', 'Follow him!'], ['Kc6', 'Again.'], ['Kc4', 'And follow again. Your king stands in front of your pawn.'], ['Kd6', 'He steps aside.'], ['Kb5', 'Now walk past him.'], ['Kc7', 'He goes back.'], ['Kc5', 'Face to face again.'], ['Kb7', 'He steps aside.'],
      ['Kd6', 'Walk past him on the other side.'], ['Kc8', 'He goes to the last row.'], ['c4', 'Now the pawn can come.'], ['Kd8', 'Face to face, but you have pawn steps to use.'], ['c5', 'Another step.'], ['Kc8', 'He waits.'], ['Kc6', 'King on row 6 with the pawn right behind him.'], ['Kb8', 'He steps aside.'],
      ['Kd7', 'Your king guards c6, c7 and c8.', { rings: ['c6', 'c7', 'c8'] }], ['Kb7', 'He looks at the road.'], ['c6+', 'Go!'], ['Kb8', 'Back he goes.'], ['c7+', 'One more step.'], ['Kb7', 'Too late.'], ['c8=Q+', 'A new queen!']],
    boards: ['8/8/1k6/8/8/8/2K1P3/8 w - - 0 1', '8/4k3/8/8/8/8/3K2P1/8 w - - 0 1', '8/8/4k3/8/8/4K3/2P5/8 w - - 0 1'] },
  { id: 'reti', name: 'Two plans at once', you: 'w', goal: 'draw', fen: '7K/8/k1P5/7p/8/8/8/8 w - - 0 1', theme: 'pawnEndgame',
    idea: 'Your king looks too slow. But if he walks on the slanted line, he does two things at once: he chases Black\'s pawn and helps his own.', start: 'Black\'s pawn is running, and you are two steps behind. It looks lost, but it isn\'t! This is a famous puzzle by Richard R\u00e9ti.',
    slip: 'Walk on the slanted line. Every step has to go toward both pawns.',
    moves: [['Kg7', 'Walk on the slanted line. You get closer to both pawns.', { rings: ['f6', 'e5'] }], ['h4', 'The pawn runs.'], ['Kf6', 'Again both! Now you could also help your own pawn.'], ['Kb6', 'He has to stop and look after your c-pawn.'],
      ['Ke5', 'One plan or the other: to d6 to help your pawn, or to f4 to catch his.', { rings: ['d6', 'f4'] }], ['Kxc6', 'He takes your pawn.'], ['Kf4', 'He lost time, so now you can catch his pawn!'], ['h3', 'It runs.'], ['Kg3', 'You are there.'], ['h2', 'One more step.'], ['Kxh2', 'You caught it! Only the kings are left, so it is a draw.']],
    boards: ['K7/8/5P1k/p7/8/8/8/8 w - - 0 1', '8/k5K1/2P5/7p/8/8/8/8 w - - 0 1'] },
  { id: 'qp', name: 'Queen against a pawn', you: 'w', goal: 'take', prize: 'pawn', fen: '8/8/8/5K2/7Q/8/3pk3/8 w - - 0 1', theme: 'queenEndgame',
    idea: 'The pawn is one step from becoming a queen. Give checks until the king has to stand in front of his own pawn. Then your king has time for a step.', start: 'Black wants to make a queen on the next move. Your queen has to stop it!',
    slip: 'Give check or guard the pawn\'s last square. Bring your king closer only when Black\'s king blocks his own pawn.',
    moves: [['Qe4+', 'Check! He has no time to push his pawn.'], ['Kd1', 'He stands in front of his own pawn. Now it can\'t move!'], ['Qd3', 'Your queen looks right at the pawn.'], ['Ke1', 'He guards it.'],
      ['Qe3+', 'Check again.'], ['Kd1', 'He has to block his pawn again.'], ['Ke4', 'The pawn is blocked, so your king has time for a step.'], ['Kc2', 'He comes out.'], ['Qd3+', 'Check!'], ['Kb2', 'He walks away from the pawn.'],
      ['Kd4', 'Your king comes, and your queen guards d1.', { rings: ['d1'] }], ['d1=Q', 'He tries it anyway.'], ['Qxd1', 'You take the new queen. Now he has only a king, and you know how to checkmate him.']],
    boards: ['8/8/8/4K3/2Q5/8/5kp1/8 w - - 0 1', '8/8/8/3K4/5Q2/8/1pk5/8 w - - 0 1', '8/8/8/3K4/6Q1/3k4/2p5/8 w - - 0 1'] },
  { id: 'qpa', name: 'Hide in the corner', you: 'b', goal: 'draw', fen: '8/8/8/4K3/8/1Q6/p7/1k6 b - - 0 1', theme: 'queenEndgame',
    idea: 'White has a queen, but your pawn on the edge can save you. Hide in the corner. If White doesn\'t let you out, it\'s a stalemate.', start: 'You are Black, with just a pawn against a queen. White\'s king is far away. The corner is your friend!',
    slip: 'Stay next to your pawn, and go into the corner when White checks from the b-file.',
    moves: [['Ka1', 'Into the corner, in front of your pawn. You have no moves now, so White has to be careful!'], ['Qc3+', 'White has to give you air. Without this it would be a stalemate.'], ['Kb1', 'Come out, and get ready to push the pawn.'], ['Qb3+', 'Check again.'],
      ['Ka1', 'Back into the corner.'], ['Qd1+', 'White tries another way.'], ['Kb2', 'Stay close to your pawn.'], ['Qd4+', 'Check.'], ['Kb1', 'Still next to the pawn.'], ['Qb4+', 'Check.'], ['Ka1', 'Back in the corner. White gets nowhere, so this is a draw.']],
    boards: ['8/8/8/3K4/8/6Q1/7p/6k1 b - - 0 1', '8/8/8/5K2/8/1Q6/p7/1k6 b - - 0 1'] },
  { id: 'qpc', name: 'Give the pawn away', you: 'b', goal: 'draw', fen: '8/8/8/5K2/8/1Q6/2p5/1k6 b - - 0 1', theme: 'queenEndgame',
    idea: 'Go into the corner and leave your pawn alone! If the queen takes it, you have no moves, and that is a stalemate.', start: 'You are Black. White checks you, and your pawn is one step from the end. Don\'t guard it. Look at the corner!',
    slip: 'When White checks from the b-file, go into the corner and let the queen take the pawn.',
    moves: [['Ka1', 'Leave the pawn! If the queen takes it now, it is a stalemate.', { rings: ['c2'] }], ['Qa3+', 'White tries another check.'], ['Kb1', 'Next to your pawn again.'], ['Qb3+', 'The same check as before.'], ['Ka1', 'And the same trick again.'], ['Qxc2', 'White takes the pawn, and now you have no moves. Stalemate!']],
    boards: ['8/8/8/2K5/8/6Q1/5p2/6k1 b - - 0 1', '8/8/8/4K3/8/1Q6/2p5/1k6 b - - 0 1', '8/8/K7/8/8/4Q3/2p5/4k3 b - - 0 1'] },
  { id: 'skewer', name: 'The hide-and-jump trick', you: 'w', goal: 'take', prize: 'rook', fen: 'R7/P4k2/8/8/8/8/6K1/r7 w - - 0 1', theme: 'rookEndgame',
    idea: 'Your rook blocks your own pawn. Jump far away on the last row! If Black takes the pawn, you check him and win his rook.', start: 'Your pawn is one step from the end, but your own rook is in the way.',
    slip: 'The rook has to jump all the way across. Then a check on row 7 wins the rook behind the king.',
    moves: [['Rh8', 'Jump away! Now the pawn wants to become a queen.', { rings: ['a8'] }], ['Rxa7', 'He has to take it.'], ['Rh7+', 'Check! The king and the rook stand in one line.', { rings: ['f7', 'a7'] }], ['Ke6', 'The king has to move away.'], ['Rxa7', 'You win the rook that stood behind him!']],
    boards: ['R7/P4k2/8/8/8/5K2/8/r7 w - - 0 1', '7R/2k4P/8/8/8/8/1K6/7r w - - 0 1'] },
  { id: 'rvp', name: 'Cut off the king', you: 'w', goal: 'take', prize: 'pawn', fen: '3K4/8/6k1/6p1/8/8/4R3/8 w - - 0 1', theme: 'rookEndgame',
    idea: 'Your rook guards a whole row, so the king can\'t walk with his pawn. A pawn that runs alone gets caught.', start: 'Your king is far away. If Black\'s king and pawn walk together, they are too strong. Keep them apart!',
    slip: 'Guard the row that the king wants to cross. Without his help the pawn is lost.',
    moves: [['Re5', 'Your rook guards all of row 5. The king can\'t cross it!', { box: ['a5', 'h5'] }], ['Kf6', 'He chases your rook.'], ['Ra5', 'Go far away, but stay on row 5.', { box: ['a5', 'h5'] }], ['g4', 'The pawn runs without its king.'],
      ['Ke8', 'No hurry. Your king can come closer.'], ['g3', 'It runs on.'], ['Ra3', 'Now your rook goes after the pawn.', { rings: ['g3'] }], ['g2', 'One more step.'], ['Rg3', 'Get behind the pawn.'], ['Ke5', 'The king is too far away.'], ['Rxg2', 'You win the pawn!']],
    boards: ['7K/8/4k3/4p3/8/8/6R1/8 w - - 0 1', '4K3/8/1k6/1p6/8/8/3R4/8 w - - 0 1', 'K7/8/3k4/3p4/8/8/1R6/8 w - - 0 1'] },
  { id: 'backrow', name: 'Stay at home', you: 'b', goal: 'draw', fen: '1r4k1/R7/6K1/6P1/8/8/8/8 b - - 0 1', theme: 'rookEndgame',
    idea: 'White has a pawn next to the edge. Keep your rook on the last row and your king in front of the pawn. White can\'t get in.', start: 'You are Black, one pawn down. White wants to checkmate you on the last row, so your rook stays home.',
    slip: 'Your rook guards the last row. Only leave it to give a check.',
    moves: [['Rc8', 'Just wait. Your rook guards the last row.', { box: ['a8', 'h8'] }], ['Rg7+', 'White checks.'], ['Kh8', 'Into the corner. That is fine.'], ['Rh7+', 'Another check.'], ['Kg8', 'Back again.'], ['Ra7', 'White threatens a checkmate on a8, but your rook guards it.'],
      ['Rb8', 'Keep waiting on the last row.'], ['Kh6', 'White\'s king makes room for the pawn.'], ['Rb6+', 'Now give a check!'], ['g6', 'The pawn blocks it.'], ['Rb8', 'Go home again. White has no way in, so this is a draw.']],
    boards: ['1k4r1/2R5/1K6/2P5/8/8/8/8 b - - 0 1', '1k4r1/7R/1K6/1P6/8/8/8/8 b - - 0 1'] },
  { id: 'behind', name: 'Rook behind the pawn', you: 'w', goal: 'queen', fen: '8/r5k1/P7/3K4/8/8/8/R7 w - - 0 1', theme: 'rookEndgame',
    idea: 'Rooks belong behind a running pawn. Each step of the pawn gives your rook more room and takes room from the other rook.', start: 'Your rook stands behind your pawn. Black\'s rook stands in front of it, and that is a bad place.',
    slip: 'Leave your rook behind the pawn, and walk with your king to help it.',
    moves: [['Kc6', 'Your rook does its job from behind. Now your king comes to help.'], ['Kf7', 'Black\'s king is far away.'], ['Kb6', 'You attack the rook.', { rings: ['a7'] }], ['Ra8', 'It has to go back.'], ['a7', 'One step more for the pawn.'], ['Ke7', 'He hurries.'],
      ['Kb7', 'You attack the rook again.', { rings: ['a8'] }], ['Rd8', 'It runs away.'], ['a8=Q', 'A new queen! And your rook guards her from behind.']],
    boards: ['8/2k4r/5K1P/8/8/8/8/7R w - - 0 1', '8/r4k2/P1K5/8/8/8/8/R7 w - - 0 1'] },
  { id: 'cut', name: 'Keep his king away', you: 'w', goal: 'queen', fen: '2r5/8/6k1/1KP5/8/8/8/5R2 w - - 0 1', theme: 'rookEndgame',
    idea: 'Your rook guards a whole line from top to bottom. Black\'s king can\'t cross it, so he can\'t stop your pawn.', start: 'Your rook guards the f-line. Black\'s king is shut out on the other side.',
    slip: 'Leave your rook on its line until the pawn is far enough. Then walk with your king next to the pawn.',
    moves: [['c6', 'The pawn walks. Black\'s king can\'t cross your rook\'s line.', { box: ['f1', 'f8'] }], ['Rb8+', 'Black\'s rook has to work alone.'], ['Ka6', 'Step closer and attack the rook soon.'], ['Rc8', 'It stands in front of the pawn.'],
      ['Kb7', 'Chase it away!', { rings: ['c8'] }], ['Rh8', 'It runs away.'], ['Rc1', 'Now your rook goes behind the pawn.'], ['Kf7', 'The king comes back, but he is too late.'], ['c7', 'One more step.'], ['Rh7', 'Black pins the pawn. If it moves, your king is in check.'],
      ['Kb8', 'Step off that row.'], ['Rh8+', 'A last check.'], ['c8=Q', 'The pawn blocks the check and becomes a queen. Your rook guards her.']],
    boards: ['4r3/8/2k5/5P2/6K1/8/8/R7 w - - 0 1', '4r3/8/k7/4PK2/8/8/8/1R6 w - - 0 1', '1r6/8/5k2/KP6/8/8/8/4R3 w - - 0 1'] },
  { id: 'short', name: 'Checks from the side', you: 'b', goal: 'draw', fen: '8/3K2k1/4P3/8/8/8/1R6/r7 b - - 0 1', theme: 'rookEndgame',
    idea: 'Your king stands on the small side of the pawn. Your rook goes far away on the big side and gives checks from there.', start: 'You are Black. White\'s pawn wants to run. Your rook is on the far side, with lots of room.',
    slip: 'Keep your rook on the far side, away from the king, and keep giving checks.',
    moves: [['Ra7+', 'Check from the side, from far away!'], ['Kd6', 'White\'s king steps up to guard his pawn.'], ['Ra6+', 'Check again.'], ['Kd5', 'He walks down.'], ['Ra5+', 'And again!'], ['Kc6', 'Now he goes toward your rook.'], ['Ra6+', 'Another check.'], ['Rb6', 'White\'s rook blocks it.'], ['Ra8', 'Go to the last row and watch the pawn\'s road. White can\'t get through.', { box: ['a8', 'h8'] }]],
    boards: ['8/k5r1/2PK4/8/8/8/5R2/8 b - - 0 1', '8/1r5k/4KP2/8/8/8/2R5/8 b - - 0 1'] },
  { id: 'vancura', name: 'Watch the pawn from the side', you: 'b', goal: 'draw', fen: 'R7/6k1/P7/8/3K4/8/8/5r2 b - - 0 1', theme: 'rookEndgame',
    idea: 'White\'s rook is stuck in front of its own pawn. Attack the pawn from the side, and check when the king comes. Grown-ups call it the Vancura position.', start: 'You are Black. White\'s rook has to guard the pawn on a6. Go to row 6 and keep an eye on it!',
    slip: 'Attack the pawn from the side along row 6. When White\'s king guards it, give checks.',
    moves: [['Rf6', 'Your rook attacks the pawn from the side. White\'s rook has to stay there and guard it.', { rings: ['a6'] }], ['Kc5', 'White\'s king wants to help.'], ['Rf5+', 'Check!'], ['Kb6', 'He guards the pawn now.'], ['Rf6+', 'Check again.'], ['Kb7', 'He goes up.'], ['Rf7+', 'And again.'], ['Kc6', 'He comes back.'], ['Rf6+', 'White\'s king finds no place to hide, so this is a draw.']],
    boards: ['R7/6k1/P4r2/2K5/8/8/8/8 b - - 0 1', '7R/1k6/2r4P/5K2/8/8/8/8 b - - 0 1'] },
  { id: 'twobishops', name: 'Two bishops checkmate', you: 'w', goal: 'mate', fen: '4k3/8/4K3/3B4/3B4/8/8/8 w - - 0 1', theme: 'bishopEndgame',
    idea: 'Two bishops next to each other make a wall. Push the king along the edge into a corner, with your own king close by.', start: 'Black\'s king is on the edge already. Your king and both bishops work together.',
    slip: 'Watch out for a stalemate, and keep both bishops safe. Your king has to help.',
    moves: [['Bb6', 'This bishop guards d8, so he can\'t go that way.', { rings: ['d8'] }], ['Kf8', 'He walks toward the corner. Good!'], ['Kf6', 'Your king follows and guards e7, f7 and g7.', { rings: ['e7', 'f7', 'g7'] }], ['Ke8', 'He tries to get back.'],
      ['Bc6+', 'Check! He can\'t go back that way.'], ['Kf8', 'To the corner again.'], ['Bc5+', 'Check from the other bishop.'], ['Kg8', 'He is almost in the corner.'], ['Kg6', 'Your king guards f7, g7 and h7.', { rings: ['f7', 'g7', 'h7'] }], ['Kh8', 'Into the corner.'],
      ['Ba3', 'A waiting move. He can still go to g8, so it is not a stalemate.', { rings: ['g8'] }], ['Kg8', 'He has to.'], ['Bd5+', 'Check! Back into the corner.'], ['Kh8', 'It is his only square.'], ['Bb2#', 'Checkmate! One bishop checks along the long slanted line, the other guards g8.']],
    boards: ['3k4/8/3K4/2B5/2B5/8/8/8 w - - 0 1', '1k6/8/1K6/B7/B7/8/8/8 w - - 0 1', '4k3/8/4K3/5B2/5B2/8/8/8 w - - 0 1'] },
  { id: 'nbehind', name: 'The knight guards from behind', you: 'w', goal: 'queen', fen: '8/8/8/1P6/1k6/N7/8/7K w - - 0 1', theme: 'knightEndgame',
    idea: 'A knight guards a pawn best from behind. If the king takes the knight, the pawn runs away.', start: 'Black\'s king attacks your knight and your pawn. But they are safer than they look!',
    slip: 'Leave the knight where it guards the pawn from behind. If he takes it, run!',
    moves: [['Kg2', 'Stay calm and bring your king. If he takes the knight, your pawn runs.'], ['Kxa3', 'He takes the knight.'], ['b6', 'Run! He is too far behind.', { box: ['b6', 'd8'] }], ['Kb4', 'He chases it.'], ['b7', 'One more step.'], ['Kb5', 'Too late.'], ['b8=Q+', 'A new queen!']],
    boards: ['8/8/8/5P2/6k1/6N1/8/K7 w - - 0 1', '8/8/8/1Pk5/8/N7/8/6K1 w - - 0 1', '8/8/8/2P5/1k6/1N6/8/7K w - - 0 1'] },
  { id: 'wrong', name: 'The wrong bishop', you: 'b', goal: 'draw', fen: '8/8/5k2/8/7P/5BK1/8/8 b - - 0 1', theme: 'bishopEndgame',
    idea: 'White has a bishop and a pawn on the edge. But the bishop can\'t guard the corner, because it walks on the other color. Sit in the corner!', start: 'You are Black. White\'s bishop walks on light squares, and the corner h8 is dark. So h8 is safe for you.',
    slip: 'Go to the corner in front of the pawn and stay there.',
    moves: [['Kg7', 'Walk to the corner!', { rings: ['h8'] }], ['Kg4', 'White comes closer.'], ['Kh8', 'You are home. The bishop can never check you here.'], ['Kg5', 'White\'s king comes.'], ['Kg7', 'Step out and back in. That is all you need.'], ['h5', 'The pawn walks.'],
      ['Kh8', 'Back in.'], ['Kg6', 'White\'s king is very close.'], ['Kg8', 'Step out.'], ['h6', 'The pawn walks on.'], ['Kh8', 'Back in.'], ['h7', 'Now you have no moves, and nobody checks you. Stalemate!']],
    boards: ['8/8/8/5k1B/7P/6K1/8/8 b - - 0 1', '8/1k6/8/8/PK6/2B5/8/8 b - - 0 1'] },
  { id: 'bstop', name: 'Bishop for a pawn', you: 'b', goal: 'draw', fen: '8/8/8/PK6/8/6k1/8/7b b - - 0 1', theme: 'bishopEndgame',
    idea: 'One bishop can stop a pawn all alone. And if you have to, give the bishop for the pawn. Then nobody can win.', start: 'You are Black. Your king is far away, but your bishop can see a long way.',
    slip: 'Keep your bishop looking at the pawn\'s road. Giving the bishop for the last pawn is a draw.',
    moves: [['Bf3', 'Your bishop looks at a8 along the long slanted line.', { rings: ['a8'] }], ['a6', 'The pawn runs.'], ['Be2+', 'Check! And your bishop looks at the pawn.', { rings: ['a6'] }], ['Kb6', 'White guards it.'], ['Bxa6', 'Take it anyway! White has no other pawn.'], ['Kxa6', 'Only two kings are left. It is a draw.']],
    boards: ['8/8/P7/1K6/8/5bk1/8/8 b - - 0 1', '8/8/8/6KP/2k5/8/8/b7 b - - 0 1'] },
  { id: 'ncircle', name: 'The knight\'s circle', you: 'b', goal: 'draw', fen: '8/n7/PK6/8/8/5k2/8/8 b - - 0 1', theme: 'knightEndgame',
    idea: 'White\'s king chases your knight, but the knight jumps in a circle with checks and always comes back to the pawn.', start: 'You are Black. White\'s king attacks your knight, and it has to stop the pawn all alone.',
    slip: 'Jump with check when you can, and never let the pawn slip past a7.',
    moves: [['Nc8+', 'Jump away with check!'], ['Kb7', 'He chases your knight.'], ['Nd6+', 'Check again.'], ['Kc7', 'He keeps chasing.'], ['Nb5+', 'And again. The knight goes around in a circle.'], ['Kb6', 'He attacks it once more.'],
      ['Nd6', 'From here the knight can jump to c8 with check.', { rings: ['c8'] }], ['a7', 'The pawn runs.'], ['Nc8+', 'Check! And you attack the pawn too.', { rings: ['a7'] }], ['Kb7', 'He attacks your knight.'], ['Nxa7', 'Take the pawn!'], ['Kxa7', 'Only two kings are left. It is a draw.']],
    boards: ['2n5/1K6/P7/8/8/8/5k2/8 b - - 0 1', '8/7n/6KP/8/3k4/8/8/8 b - - 0 1'] },
  { id: 'same', name: 'Chase the guard away', you: 'w', goal: 'queen', fen: '5K2/4P3/2k5/7b/2B5/8/8/8 w - - 0 1', theme: 'bishopEndgame',
    idea: 'Black\'s bishop guards the pawn\'s last square. Put your own bishop in its way! If it takes, your pawn gets through.', start: 'Your pawn is one step from the end. Only Black\'s bishop stops it, along the slanted line from h5 to e8.',
    slip: 'Offer to swap bishops on the line where the other bishop guards the pawn.',
    moves: [['Bf7', 'Block the line! If he takes your bishop, he stops guarding e8.', { rings: ['e8'] }], ['Bg4', 'His bishop goes to the other side to guard d7 and e8 from there.'], ['Be6', 'Block that line too!', { rings: ['g4', 'd7'] }], ['Bxe6', 'He takes it, but now nobody guards e8.'], ['e8=Q+', 'A new queen, with check!']],
    boards: ['8/4PBK1/8/2k5/6b1/8/8/8 w - - 0 1', '3K4/3PB3/8/1k6/5b2/8/8/8 w - - 0 1', '3K4/2P5/k7/5b2/B7/8/8/8 w - - 0 1'] },
  { id: 'opp', name: 'Bishops that never meet', you: 'b', goal: 'draw', fen: '8/3k4/3P4/4K3/8/2B5/8/5b2 b - - 0 1', theme: 'bishopEndgame',
    idea: 'One bishop walks on light squares, the other on dark squares. They can never fight each other. So your king blocks the pawn and nobody can move him.', start: 'You are Black, one pawn down. Your king stands on a light square, and White\'s bishop only walks on dark ones. He can never be chased away!',
    slip: 'Leave your king in front of the pawn, and only move your bishop.',
    moves: [['Bc4', 'Leave the king where he is. Just move the bishop.', { rings: ['d7'] }], ['Bb4', 'White\'s bishop can\'t check your king.'], ['Bb3', 'Wait again.'], ['Kd4', 'White\'s king walks around.'], ['Be6', 'Keep waiting.'], ['Kc5', 'He looks for a way in.'], ['Bf7', 'Your bishop has plenty of room.'], ['Kb6', 'White\'s king can\'t push you away either.'], ['Bd5', 'White can try forever. It is a draw.']],
    boards: ['8/4k3/4P3/5K2/2Bb4/8/8/8 b - - 0 1', '8/8/5Pk1/8/4b1K1/8/1B6/8 b - - 0 1', '6k1/8/3K1P2/8/8/6B1/8/3b4 b - - 0 1'] },
  { id: 'rvb', name: 'The safe corner', you: 'b', goal: 'draw', fen: '7k/8/6K1/8/2b5/8/8/R7 b - - 0 1', theme: 'bishopEndgame',
    idea: 'White has a rook and you have a bishop. Go to the corner that your bishop can\'t step on. There White can\'t checkmate you.', start: 'You are Black. The corner h8 is dark, and your bishop walks on light squares. That is the safe corner!',
    slip: 'Stay in the corner. When the rook checks, put your bishop in between.',
    moves: [['Bb3', 'Keep your bishop where it can jump to g8.', { rings: ['g8'] }], ['Ra8+', 'White checks.'], ['Bg8', 'Block it! Now the bishop can\'t move, and your king can\'t move either.'], ['Rb8', 'White still looks at you, but nobody checks your king. Stalemate!']],
    boards: ['7k/8/7K/8/2b5/8/8/R7 b - - 0 1', 'k7/8/1K6/8/5b2/8/8/7R b - - 0 1', '8/k7/8/K7/4b3/8/8/6R1 b - - 0 1'] },
  { id: 'rvn', name: 'King and knight stay friends', you: 'b', goal: 'draw', fen: '4k3/8/4K3/3n4/8/8/8/R7 b - - 0 1', theme: 'knightEndgame',
    idea: 'A knight can hold off a rook if it stays close to its king. Alone, it gets caught.', start: 'You are Black. White wants to checkmate you or catch your knight. Checks help you!',
    slip: 'Keep your knight close to your king, and look for checks.',
    moves: [['Nc7+', 'Check, and right next to your king.'], ['Kd6', 'White comes closer.'], ['Nb5+', 'Check again.'], ['Kc6', 'He attacks your knight.'], ['Nd4+', 'Jump away with check.'], ['Kd5', 'He attacks it again.'], ['Nb5', 'Back toward your king.'], ['Ra6', 'White\'s rook gets ready.'], ['Kd7', 'King and knight stand together again. White can\'t win.']],
    boards: ['4k3/5n2/4K3/8/8/8/8/6R1 b - - 0 1', '1k6/3n4/2K5/8/8/8/8/5R2 b - - 0 1', '8/6k1/4K3/4n3/8/8/8/1R6 b - - 0 1'] },
  { id: 'twop', name: 'Two pawns beat a rook', you: 'w', goal: 'queen', fen: '8/8/1PP5/8/7K/8/6k1/1r6 w - - 0 1', theme: 'rookEndgame',
    idea: 'Two pawns side by side on row 6 are stronger than a rook. It can stop one of them, but not both.', start: 'Black has a rook, and you only have two pawns. But they are side by side on row 6!',
    slip: 'Push right away. When the rook stops one pawn, the other one goes.',
    moves: [['c7', 'Push one of them!'], ['Rc1', 'The rook stops this one.'], ['b7', 'So push the other one! Now two pawns want to become queens.', { rings: ['b8', 'c8'] }], ['Kf3', 'Black can\'t stop both.'], ['b8=Q', 'A new queen!']],
    boards: ['8/8/4PP2/8/K7/8/k7/5r2 w - - 0 1', '8/8/5PP1/8/K7/8/1k6/6r1 w - - 0 1', '8/8/1PP5/7K/8/8/8/1r3k2 w - - 0 1'] },
  { id: 'qq', name: 'Block with a check', you: 'w', goal: 'queen', fen: '8/1PK5/7k/8/4Q3/8/8/2q5 w - - 0 1', theme: 'queenEndgame',
    idea: 'With queens on the board you get many checks. The best answer is to block the check and give check back!', start: 'Black\'s queen checks you. Look for a way to block it that also checks Black\'s king.',
    slip: 'Look for a square where your queen blocks the check and checks the other king too.',
    moves: [['Qc6+', 'You block the check and give check back. And your king guards your queen!', { rings: ['h6'] }], ['Qxc6+', 'Black has to swap the queens.'], ['Kxc6', 'Take back. Now nobody can stop your pawn.'], ['Kg7', 'He is too far away.'], ['b8=Q', 'A new queen!']],
    boards: ['8/5KP1/k7/8/3Q4/8/8/5q2 w - - 0 1', '8/5P2/k3K3/8/1Q6/8/8/4q3 w - - 0 1', '2K5/1P6/7k/8/4Q3/8/8/2q5 w - - 0 1'] },
  { id: 'qvr', name: 'Queen against rook', you: 'w', goal: 'take', prize: 'rook', fen: '1k6/1r6/2K5/8/Q7/8/8/8 w - - 0 1', theme: 'queenEndgame',
    idea: 'The rook is safe while it stays next to its king. Make Black move, so that the rook has to leave. Then checks win it.', start: 'Black\'s rook hides next to its king. If it was Black\'s turn, the rook would have to go away.',
    slip: 'Make a quiet move that keeps everything guarded. When the rook runs, look for checks that also hit the rook.',
    moves: [['Qa5', 'A quiet move! Your queen guards a7, a8 and d8, so Black runs out of good moves.', { rings: ['a7', 'a8', 'd8'] }], ['Rb1', 'The rook has to leave its king.'], ['Qe5+', 'Check! Start looking for the rook.'], ['Ka7', 'He steps aside.'], ['Qd4+', 'Check again.'], ['Ka8', 'Into the corner.'],
      ['Qh8+', 'Check along the last row.'], ['Ka7', 'He steps out.'], ['Qh7+', 'Check, and your queen also looks at b1!', { rings: ['b1'] }], ['Kb8', 'He has to save his king.'], ['Qxb1+', 'You win the rook! Now you know how to checkmate with a queen.']],
    boards: ['6k1/8/5K2/7Q/8/8/8/6r1 w - - 0 1', '4k3/4r3/3K4/8/5Q2/8/8/8 w - - 0 1', '1k6/8/2K5/Q7/8/8/8/1r6 w - - 0 1'] },
  { id: 'rbr', name: 'Rook against rook and bishop', you: 'b', goal: 'draw', fen: '3k4/7r/3K4/3B4/8/8/8/R7 b - - 0 1', theme: 'rookEndgame',
    idea: 'White has an extra bishop, and it is hard to hold. Your rook stays on row 7 next to your king and gives checks.', start: 'You are Black. White wants to checkmate you on the last row. Use your rook to push White\'s king back!',
    slip: 'Keep your rook near your king on row 7, and give a check when White\'s king comes too close.',
    moves: [['Rd7+', 'Check! Your king guards the rook, so White has to step back.'], ['Ke5', 'White\'s king leaves.'], ['Rc7', 'Your rook stays on row 7.', { box: ['a7', 'h7'] }], ['Kd6', 'He comes back.'], ['Rd7+', 'The same check again.'], ['Ke6', 'He tries the other side.'], ['Re7+', 'Check here too! Your king guards the rook.'], ['Kf6', 'He attacks your rook.'], ['Re2', 'Go far away. White has to start all over again, so this is a draw.']],
    boards: ['8/2kr4/4K3/3B4/8/8/8/R7 b - - 0 1', '2k5/3r4/1K6/1B6/8/8/8/5R2 b - - 0 1', '5k2/r7/4KB2/8/8/8/8/7R b - - 0 1'] },
  { id: 'nn', name: 'Two knights can\'t do it', you: 'b', goal: 'draw', fen: '8/8/8/2N5/1N6/8/k7/2K5 b - - 0 1', theme: 'knightEndgame',
    idea: 'White has two knights and you have only a king. White can\'t force a checkmate. You just have to stay out of one trap.', start: 'You are Black. White checks you. One of your moves runs into checkmate, and the other is safe!',
    slip: 'Before you step into the corner, look if a knight can check you there.',
    moves: [['Ka3', 'Right! In the corner a knight would jump to b3 and checkmate you.', { rings: ['a1', 'b3'] }], ['Nd5', 'White tries again.'], ['Ka2', 'Safe.'], ['Nb4+', 'Check.'], ['Ka3', 'Stay out of the corner.'], ['Nc2+', 'Check again.'], ['Ka2', 'White has no way to force a checkmate. It is a draw.']],
    boards: ['8/8/8/8/8/2N5/k1KN4/8 b - - 0 1', '8/8/8/8/8/NK6/3N4/1k6 b - - 0 1', '8/8/8/8/8/1N6/5K2/2k2N2 b - - 0 1'] },
  { id: 'bn', name: 'Bishop and knight checkmate', you: 'w', goal: 'mate', fen: '6k1/5N2/5K2/8/4B3/8/8/8 w - - 0 1', theme: 'knightEndgame',
    idea: 'This is the hardest checkmate of all. It only works in a corner of your bishop\'s color. So you push the king along the edge to that corner.', start: 'Your bishop walks on light squares. The corner h8 is dark, so you have to push the king all the way to a8.',
    slip: 'Bishop, knight and king guard the squares together. Push him along the edge to the corner of your bishop\'s color.',
    moves: [['Bf5', 'Your knight guards h8. Your bishop gets ready to take g8 away too.', { rings: ['h8'] }], ['Kf8', 'He starts to walk along the edge.'], ['Bh7', 'Your bishop guards g8, so he can\'t go back.', { rings: ['g8'] }], ['Ke8', 'He walks on.'],
      ['Ne5', 'The knight jumps ahead and guards d7 and f7.', { rings: ['d7', 'f7'] }], ['Kd8', 'He tries to run away.'], ['Ke6', 'Your king follows and guards d7 and e7.', { rings: ['d7', 'e7'] }], ['Kc7', 'He leaves the edge. It looks like he escapes!'],
      ['Nd7', 'The knight guards b6 and b8.', { rings: ['b6', 'b8'] }], ['Kb7', 'He looks for a way out.'], ['Bd3', 'Your bishop comes around to help.'], ['Kc6', 'He tries to get out.'], ['Ba6', 'The bishop guards b7 and c8, and b5 too.', { rings: ['b7', 'c8', 'b5'] }], ['Kc7', 'He has to go back.'],
      ['Bb5', 'Your bishop guards your knight and c6.', { rings: ['c6'] }], ['Kd8', 'Back to the edge.'], ['Nb6', 'The knight guards c8, and your bishop guards d7 and e8.', { rings: ['c8', 'd7', 'e8'] }], ['Kc7', 'It is his only way.'], ['Nd5+', 'Check! The knight guards b6 and c7.', { rings: ['b6', 'c7'] }], ['Kd8', 'Back again.'],
      ['Kd6', 'Your king walks along with him.'], ['Kc8', 'He goes toward the light corner.'], ['Ke7', 'Your king guards d8 and d7, so he can\'t turn around.', { rings: ['d8', 'd7'] }], ['Kb7', 'He goes on.'], ['Kd7', 'Follow him.'], ['Kb8', 'He is nearly in the corner.'],
      ['Ba6', 'Your bishop guards b7 and c8.', { rings: ['b7', 'c8'] }], ['Ka7', 'He attacks your bishop.'], ['Bc8', 'It is safe here, next to your king.'], ['Kb8', 'He attacks it again, but your king guards it.'], ['Nb4', 'The knight gets ready to jump to c6 or a6.', { rings: ['c6', 'a6'] }], ['Ka7', 'He waits.'],
      ['Kc7', 'Your king guards b6, b7 and b8.', { rings: ['b6', 'b7', 'b8'] }], ['Ka8', 'Into the corner.'], ['Bb7+', 'Check! Your king guards the bishop.'], ['Ka7', 'It is his only square.'], ['Nc6#', 'Checkmate! King, bishop and knight all work together. Many grown-ups can\'t do this one!']],
    boards: ['4k3/3N4/4K3/3B4/8/8/8/8 w - - 0 1', '4k3/5NK1/8/5B2/8/8/8/8 w - - 0 1', '2k5/1N6/K7/1B6/8/8/8/8 w - - 0 1'] },
  { id: 'oppwin', name: 'Two pawns far apart', you: 'w', goal: 'queen', fen: '8/4k3/8/1P1K1P2/8/2B5/8/5b2 w - - 0 1', theme: 'bishopEndgame',
    idea: 'With bishops on different colors, one pawn is not enough. But two pawns far apart win: Black can\'t stop both.', start: 'You have two pawns, and there are three empty lines between them. Black\'s bishop attacks one of them right now.',
    slip: 'Keep both pawns alive. Walk with your king next to one of them, and let your bishop guard the other.',
    moves: [['Kc6', 'Your king guards the b-pawn and walks with it.', { rings: ['b5'] }], ['Bd3', 'Now he attacks your other pawn.'], ['f6+', 'It steps away with check, onto a square your bishop guards.', { rings: ['f6'] }], ['Ke6', 'Black\'s king looks after this pawn.'],
      ['b6', 'So the other pawn runs!'], ['Be4+', 'Check.'], ['Kc7', 'Your king makes room and guards b7 and b8.', { rings: ['b7', 'b8'] }], ['Bg6', 'His bishop stops the f-pawn.'], ['f7', 'Give this one away!'], ['Bxf7', 'Now his bishop is busy on the wrong side.'], ['b7', 'One more step.'], ['Kf5', 'He can\'t help.'], ['b8=Q', 'A new queen!']],
    boards: ['5k2/8/8/1P1K1P2/8/2B5/8/5b2 w - - 0 1', '4k3/8/8/2P1K1P1/8/3Bb3/8/8 w - - 0 1', '2k5/8/8/2PK2P1/8/5B2/8/2b5 w - - 0 1'] },
  { id: 'rpp', name: 'Rook and two pawns', you: 'w', goal: 'mate', win: 200, fen: '8/6k1/8/5PP1/6K1/8/r7/1R6 w - - 0 1', theme: 'rookEndgame',
    idea: 'Two pawns side by side and a rook are very strong. Your king hides behind the pawns, and they all walk together.', start: 'You have two pawns more than Black. Push his king to the last row first!',
    slip: 'Keep your pawns side by side, and bring your king close to them.',
    moves: [['Rb7+', 'Check! He has to go back to the last row.', { box: ['a7', 'h7'] }], ['Kg8', 'He is stuck there now.'], ['f6', 'The pawn takes g7 and e7 away from him.', { rings: ['g7', 'e7'] }], ['Ra8', 'His rook guards the last row.'],
      ['Kh5', 'Your king walks up beside the pawns.'], ['Rc8', 'He can only wait.'], ['Kg6', 'Now your king guards f7, g7 and h7.', { rings: ['f7', 'g7', 'h7'] }], ['Rc6', 'He looks at your f-pawn and leaves the last row.'], ['Rb8+', 'Check on the last row!'], ['Rc8', 'He can only block.'], ['Rxc8#', 'Checkmate! He has no square left.']],
    boards: ['6k1/R7/8/5PP1/8/7K/r7/8 w - - 0 1', '2k5/4R3/8/1PP5/K7/8/7r/8 w - - 0 1', '8/1k6/8/2PP4/8/3K4/7r/7R w - - 0 1'] },
  { id: 'frontal', name: 'Checks from the front', you: 'b', goal: 'draw', fen: '2r5/8/4k3/8/1KP5/8/8/3R4 b - - 0 1', theme: 'rookEndgame',
    idea: 'White\'s rook keeps your king away. But the pawn is not far yet, so your rook has room to check from the front.', start: 'You are Black. White\'s king wants to walk up with his pawn. There are three empty rows between your rook and the pawn, and that is enough!',
    slip: 'When White\'s king steps up, check him from the front. When he leaves his pawn, attack the pawn.',
    moves: [['Rb8+', 'Check from the front!'], ['Kc5', 'He tries the next line.'], ['Rc8+', 'Check again.'], ['Kb5', 'He goes back.'], ['Rb8+', 'And check again. He can\'t get past.'], ['Ka6', 'He walks away from his pawn.'],
      ['Rc8', 'Now attack the pawn!', { rings: ['c4'] }], ['Rd4', 'White\'s rook has to guard it.'], ['Ke5', 'Your king attacks the rook. The pawn can\'t get away, so this is a draw.', { rings: ['d4'] }]],
    boards: ['3r4/8/5k2/2K5/3P4/8/8/4R3 b - - 0 1', '3r4/8/6k1/4K3/4P3/8/8/5R2 b - - 0 1', '1r6/8/4k3/2K5/2P5/8/8/3R4 b - - 0 1'] },
  { id: 'edgeout', name: 'Get out of the corner', you: 'w', goal: 'queen', fen: 'K7/P3k3/8/8/8/8/1r6/7R w - - 0 1', theme: 'rookEndgame',
    idea: 'Your king is locked in the corner in front of his own pawn. Your rook comes to b8 and opens the door.', start: 'Your pawn is one step from the end, but your king can\'t get out. Black\'s rook guards the b-line.',
    slip: 'Bring your rook to b8, walk out with your king, and hide him from the checks.',
    moves: [['Rh8', 'Your rook is on its way to b8.', { rings: ['b8'] }], ['Kd6', 'Black\'s king hurries over.'], ['Rb8', 'Now the b-line is yours, and the door opens.'], ['Ra2', 'His rook leaves and watches the pawn.'], ['Kb7', 'Out you go!'], ['Rb2+', 'Check.'],
      ['Kc8', 'Keep walking.'], ['Rc2+', 'Check.'], ['Kd8', 'One more step.'], ['Rh2', 'Now he wants to checkmate you on h8. Watch out!'], ['Rb6+', 'So you check first!'], ['Kc5', 'He attacks your rook.'], ['Rc6+', 'A great trick! If he takes your rook, your pawn becomes a queen with check.', { rings: ['a8'] }], ['Kb5', 'He doesn\'t take it.'],
      ['Rc8', 'Your rook goes back to the last row and guards your king.'], ['Rh8+', 'Check.'], ['Kc7', 'Step up.'], ['Rh7+', 'Check.'], ['Kb8', 'Next to your pawn. No more checks!'], ['Kb6', 'He is too late.'], ['a8=Q', 'A new queen!']],
    boards: ['K6R/P7/3k4/8/8/8/1r6/8 w - - 0 1', '7K/3k3P/8/8/8/8/6r1/R7 w - - 0 1'] },
  { id: 'centurini', name: 'Two roads to guard', you: 'w', goal: 'queen', fen: '2K5/1P6/2k5/8/7B/8/7b/8 w - - 0 1', theme: 'bishopEndgame',
    idea: 'Black\'s bishop can stop your pawn from two roads. Block one road, and then chase it off the other one.', start: 'Your pawn is one step from the end. Black\'s bishop guards b8 from far away.',
    slip: 'Offer to swap bishops, first on one road and then on the other.',
    moves: [['Bf2', 'Your bishop is going to a7, and from there to b8.', { rings: ['a7', 'b8'] }], ['Bf4', 'His bishop stays on its road.'], ['Ba7', 'Now you want to block the road on b8.'], ['Bh2', 'He waits.'], ['Bb8', 'Road blocked! His bishop has to find the other road.'], ['Bg1', 'He goes there, to look at a7.'],
      ['Bg3', 'Your bishop comes out again. Now the pawn wants to move!'], ['Ba7', 'He guards b8 from the short road.'], ['Bf2', 'Attack his bishop on the short road! It has no room to run.', { rings: ['a7'] }], ['Bxf2', 'He takes your bishop, but now nobody guards b8.'], ['b8=Q', 'A new queen!']],
    boards: ['5K2/6P1/5k2/8/B7/8/b7/8 w - - 0 1', '2K5/1P6/2k5/8/5b2/8/5B2/8 w - - 0 1', '4K3/5P2/8/3k4/1b6/8/1B6/8 w - - 0 1'] },
  { id: 'npn', name: 'Knight against knight', you: 'w', goal: 'queen', win: 120, fen: '8/K7/8/3P4/4k3/8/1Nn5/8 w - - 0 1', theme: 'knightEndgame',
    idea: 'One knight has to stop your pawn. Bring your king and your own knight, and chase the guard away.', start: 'Your pawn can run, and Black\'s king is behind it. Only the knight can stop it.',
    slip: 'Run first. Then use your king and your knight to push the other knight away.',
    moves: [['d6', 'Run!'], ['Nd4', 'His knight comes back.'], ['d7', 'One step from the end.'], ['Ne6', 'The knight guards d8 just in time.', { rings: ['d8'] }], ['Kb8', 'Your king walks around to help.'], ['Nd8', 'The knight stands in front of the pawn.'], ['Kc7', 'Attack it!', { rings: ['d8'] }], ['Ne6+', 'It jumps away with check, and still guards d8.'],
      ['Kc8', 'Stay close to d8.'], ['Ke3', 'Black waits.'], ['Nc4+', 'Now your knight joins in, with check.'], ['Kd4', 'He comes closer.'], ['Nb6', 'Your knight guards your pawn and moves on.'], ['Kc5', 'He attacks it.'], ['Na8', 'It goes to the corner, but only for a moment!', { rings: ['c7'] }], ['Kc6', 'He tries to hold everything.'],
      ['Nc7', 'Your knight offers itself! It attacks his knight.', { rings: ['e6'] }], ['Nxc7', 'He takes it, but now nobody guards d8.'], ['d8=Q', 'A new queen!']],
    boards: ['8/1K6/8/4P3/5k2/8/2Nn4/8 w - - 0 1', '8/4K3/1P6/8/kn6/8/3N4/8 w - - 0 1', '5K2/8/3P4/2k5/3n4/8/5N2/8 w - - 0 1'] },
  { id: 'bvn', name: 'Bishop against knight', you: 'w', goal: 'queen', fen: '2n4B/8/1P4K1/8/8/8/k7/8 w - - 0 1', theme: 'bishopEndgame',
    idea: 'A bishop sees far, and a knight takes small jumps. On the edge of the board your bishop can take all the knight\'s squares away.', start: 'Black\'s knight has to stop your pawn alone. Its king is far away.',
    slip: 'Keep the knight on the edge, and take its squares away with your bishop and your king.',
    moves: [['b7', 'Run! You attack the knight too.', { rings: ['c8', 'b8'] }], ['Ne7+', 'It jumps away with check.'], ['Kf7', 'Go after it!', { rings: ['e7'] }], ['Nc6', 'From here it guards b8.'], ['Ke8', 'Your king gets closer.'], ['Nb8', 'It stands in front of the pawn.'], ['Be5', 'Your bishop attacks it from far away.', { rings: ['b8'] }], ['Na6', 'It goes to the edge, and still guards b8.'],
      ['Bd6', 'Your bishop guards b8 and b4, so the knight is nearly stuck.', { rings: ['b8', 'b4'] }], ['Kb3', 'Black\'s king comes to help.'], ['Kd7', 'Your king comes too.'], ['Ka4', 'He comes closer.'], ['Kc6', 'Your king is nearly there.'], ['Ka5', 'He guards his knight.'], ['Bc7+', 'Check! He has to step away.'], ['Kb4', 'Away he goes.'],
      ['Kb6', 'You attack the knight.', { rings: ['a6'] }], ['Nxc7', 'It takes your bishop.'], ['Kxc7', 'You take back. The road is free!'], ['Kc4', 'Too late.'], ['b8=Q', 'A new queen!']],
    boards: ['2n4B/8/1P5K/8/8/k7/8/8 w - - 0 1', 'B4n2/8/K5P1/8/8/8/7k/8 w - - 0 1', '3n4/8/2P3B1/7K/8/1k6/8/8 w - - 0 1'] },
  { id: 'badb', name: 'The hungry knight', you: 'w', goal: 'queen', fen: '3kb3/7N/p5p1/1p1p1pKp/1P1P1P1P/P5P1/8/8 w - - 0 1', theme: 'knightEndgame',
    idea: 'Black\'s pawns all stand on light squares, and his bishop walks on light squares too. The pawns are in its way. Your knight can go anywhere!', start: 'The pawns are stuck. Black\'s bishop has to guard them, and that is too much work.',
    slip: 'Attack a pawn that his bishop has to guard. When everything is swapped, your king eats the rest.',
    moves: [['Nf8', 'Your knight attacks the pawn on g6.', { rings: ['g6'] }], ['Bf7', 'The bishop has to guard it.'], ['Nxg6', 'Take it anyway!'], ['Bxg6', 'He takes your knight.'], ['Kxg6', 'You take back. Now it is only kings and pawns, and yours is much better placed.'], ['Ke7', 'His king tries to come back.'],
      ['Kxf5', 'Your king eats another pawn.'], ['Kd6', 'He guards his d-pawn.'], ['Kf6', 'Clear the road for your f-pawn.', { rings: ['f7'] }], ['Kd7', 'He can\'t get in.'], ['f5', 'Now it runs.'], ['Ke8', 'He tries to stop it.'], ['Kg7', 'Your king guards f6, f7 and f8.', { rings: ['f6', 'f7', 'f8'] }], ['Ke7', 'He comes close.'], ['f6+', 'Go!'], ['Ke6', 'He has to step away.'], ['f7', 'One more step.'], ['Kd6', 'Too late.'], ['f8=Q+', 'A new queen!']],
    boards: ['3bk3/N7/1p5p/pKp1p1p1/P1P1P1P1/1P5P/8/8 w - - 0 1', '3kb3/7N/p4Kp1/1p1p1p1p/1P1P1P1P/P5P1/8/8 w - - 0 1'] },
  { id: 'tarr', name: 'The long walk', you: 'w', goal: 'queen', fen: '8/5pk1/r5p1/P6p/R6P/5KP1/5P2/8 w - - 0 1', theme: 'rookEndgame',
    idea: 'Your pawn runs far away from the other pawns. Black\'s rook has to stay in front of it, so your king can walk over and help.', start: 'You have an extra pawn on the a-line, with your rook behind it. Black\'s rook is stuck in front.',
    slip: 'Leave your rook behind the pawn, and walk with your king all the way across the board.',
    moves: [['Ke4', 'The long walk starts.'], ['Re6+', 'Check.'], ['Kd4', 'Keep walking.'], ['Ra6', 'The rook has to go back and stop the pawn.', { rings: ['a5'] }], ['Kc5', 'Nearly there. Now you want to chase the rook away.'], ['Re6', 'It leaves.'], ['a6', 'The pawn moves up.'], ['Re8', 'The rook goes to the last row.'], ['a7', 'One step from the end.'], ['Ra8', 'It stands in front again.'],
      ['Kb6', 'Your king comes to chase it.'], ['Kf6', 'Black can only wait.'], ['Kb7', 'Attack the rook!', { rings: ['a8'] }], ['Rd8', 'It has to go.'], ['a8=Q', 'A new queen! Your rook guards her from far behind.']],
    boards: ['8/1kp5/1p5r/p6P/P6R/1PK5/2P5/8 w - - 0 1', '8/5pk1/r5p1/P6p/R2K3P/6P1/5P2/8 w - - 0 1'] },
  { id: 'four', name: 'Three pawns against four', you: 'b', goal: 'draw', fen: '8/5pk1/6p1/R6p/4P2P/4KPP1/8/1r6 b - - 0 1', theme: 'rookEndgame',
    idea: 'White has one pawn more, but all the pawns are on the same side. Keep your pawns together and your rook busy, and you can hold.', start: 'You are Black, one pawn down. Your king is safe behind his pawns, and your rook is free to move.',
    slip: 'Keep your rook active behind White\'s pawns, and don\'t push your own pawns for no reason.',
    moves: [['Rb3+', 'Check from the side.'], ['Kf4', 'White\'s king steps up.'], ['Rb1', 'Go back behind the pawns.'], ['Ra6', 'White tries something.'], ['Rb3', 'Attack the pawn on f3.', { rings: ['f3'] }], ['Ra1', 'White\'s rook has to go home.'], ['Rb5', 'Stand on row 5, so that White\'s pawns can\'t step there easily.', { box: ['a5', 'h5'] }], ['Ra7', 'White comes back.'],
      ['Rb3', 'Attack the pawn again.', { rings: ['f3'] }], ['Ra4', 'White tries from the side.'], ['Rb6', 'Wait on your own side.'], ['Ke3', 'White\'s king guards his pawn.'], ['Rb3+', 'And check again. White can\'t get anywhere, so this is a draw.']],
    boards: ['8/1kp5/1p6/p6R/P1KP4/1PP3r1/8/8 b - - 0 1', '8/5pk1/6p1/R6p/4PK1P/1r3PP1/8/8 b - - 0 1'] },
  { id: 'fort', name: 'The little castle', you: 'b', goal: 'draw', fen: '6k1/5p2/6r1/8/4K3/8/8/Q7 b - - 0 1', theme: 'queenEndgame',
    idea: 'White has a queen, and you have a rook and a pawn. Build a castle: king, pawn and rook stay close and guard each other.', start: 'You are Black. Your pawn on f7 guards e6 and g6, so your rook is safe there.',
    slip: 'Only move your rook between the safe squares, and keep your king next to the pawn.',
    moves: [['Re6+', 'Check! The pawn guards your rook.', { rings: ['e6', 'g6'] }], ['Kd5', 'White\'s king comes closer.'], ['Rg6', 'Back to the other safe square.'], ['Ke5', 'White looks for a way in.'], ['Rh6', 'Your rook guards the whole row, so White\'s king can\'t cross it.', { box: ['a6', 'h6'] }], ['Qa8+', 'White checks.'],
      ['Kg7', 'Stay next to your pawn.', { rings: ['f7'] }], ['Qe8', 'The queen attacks your pawn, but your king guards it.'], ['Rg6', 'Safe square.'], ['Kd5', 'White tries again.'], ['Rh6', 'The castle holds. White can\'t get in, so this is a draw.']],
    boards: ['6k1/5p2/4r3/3K4/8/8/8/Q7 b - - 0 1', 'k7/1p6/r7/8/2K5/8/8/6Q1 b - - 0 1', '1k6/2p5/3r4/4K3/8/8/8/7Q b - - 0 1'] },
  { id: 'qpq', name: 'Queen and pawn against queen', you: 'w', goal: 'queen', fen: '8/q1P2K2/8/4k3/8/8/8/1Q6 w - - 0 1', theme: 'queenEndgame',
    idea: 'Black\'s queen gives check after check. Put your queen between them, and hide your king near your pawn.', start: 'Your pawn is one step from the end, but Black\'s queen pins it. Start with a check!',
    slip: 'Answer checks with your queen in between, and keep her close to your king and your pawn.',
    moves: [['Qe1+', 'Check first! He has no time to take your pawn.'], ['Kf4', 'He steps away.'], ['Qe7', 'Your queen stands between his queen and your king, and guards the pawn from the side.', { rings: ['c7'] }], ['Qa2+', 'Check from the other side.'], ['Qe6', 'Block it! Your king guards your queen.'], ['Qa7', 'He pins the pawn again.'],
      ['Qd7', 'Block that too. Now the pawn is free to go.', { rings: ['c8'] }], ['Qa2+', 'Another check.'], ['Kf8', 'Hide on the last row.'], ['Qb2', 'He looks for one more check.'], ['c8=Q', 'A new queen! Now you have two.']],
    boards: ['8/1q1P2K1/8/5k2/8/8/8/2Q5 w - - 0 1', '8/q1P2K2/8/8/5k2/8/8/4Q3 w - - 0 1', '8/2K2P1q/8/8/2k5/8/8/3Q4 w - - 0 1'] },
  { id: 'qvr3', name: 'Queen against rook, the long way', you: 'w', goal: 'take', prize: 'rook', fen: '3k4/5Q2/r7/4K3/8/8/8/8 w - - 0 1', theme: 'queenEndgame',
    idea: 'Black\'s rook guards a row to keep your king out. Push it back with checks, step in with your king, and wait for the rook to leave its king.', start: 'Black\'s rook stands on row 6 and won\'t let your king in. You need patience for this one.',
    slip: 'Bring your king closer, watch out for a stalemate, and look for checks that also hit the rook.',
    moves: [['Kd5', 'Your king comes closer.'], ['Rb6', 'The rook stays on row 6.', { box: ['a6', 'h6'] }], ['Qf4', 'Your queen gets ready to check from the other side.'], ['Kd7', 'He steps up.'], ['Qa4+', 'Check!'], ['Kc7', 'He guards his rook.'], ['Qa7+', 'Check again. The rook has to come back.'], ['Rb7', 'It blocks the check. Row 6 is open now!'],
      ['Qa5+', 'Check from the slanted line.'], ['Kd7', 'He steps aside.'], ['Qa4+', 'Check again.'], ['Kd8', 'Now he is on the last row.'], ['Qa8+', 'Check along the last row.'], ['Kc7', 'He guards his rook.'], ['Kc5', 'Your king steps in. Black is running out of good moves.'], ['Rb1', 'The rook leaves its king. Now hunt it!'],
      ['Qc6+', 'Check.'], ['Kd8', 'He steps back.'], ['Qf6+', 'Check.'], ['Kc7', 'He comes back.'], ['Qe5+', 'Check. Your queen is looking for the right line.'], ['Kd8', 'He steps back.'], ['Qh8+', 'Check along the last row.'], ['Ke7', 'He steps up.'], ['Qh7+', 'Check, and your queen looks at b1 too!', { rings: ['b1'] }], ['Ke6', 'He has to save his king.'], ['Qxb1', 'You win the rook! The rest is the queen checkmate.']],
    boards: ['5k2/3Q4/7r/5K2/8/8/8/8 w - - 0 1', '2k5/4Q3/r7/2K5/8/8/8/8 w - - 0 1', '5k2/7Q/3r4/8/6K1/8/8/8 w - - 0 1'] },
  { id: 'rbwin', name: 'The long rook and bishop checkmate', you: 'w', goal: 'mate', win: 150, fen: '3k4/4r3/3K4/3B4/8/8/8/5R2 w - - 0 1', theme: 'rookEndgame',
    idea: 'This one is almost 300 years old, by a player called Philidor. Your king, bishop and rook lock Black\'s king on the last row, and small waiting moves do the rest.', start: 'Your kings stand face to face, and your bishop hides your king from checks. Black\'s rook has to guard everything.',
    slip: 'Keep your king face to face with his, and use your bishop to block the checks.',
    moves: [['Rf8+', 'Check! His rook has to block.'], ['Re8', 'It is his only move.'], ['Rf7', 'Go back and guard row 7. Now you want to check him on d7.', { rings: ['d7'] }], ['Re2', 'His rook looks for a good square.'], ['Rh7', 'A waiting move! Now his rook has to move again.'], ['Re1', 'It goes to a worse square.'], ['Rb7', 'Now you want to checkmate him on b8.', { rings: ['b8'] }], ['Rc1', 'His rook gets ready to block on c8.'],
      ['Bb3', 'A clever move! Your bishop takes c2 away from his rook.', { rings: ['c2'] }], ['Rc3', 'It has to go to row 3.'], ['Be6', 'Your bishop guards c8 and d7.', { rings: ['c8', 'd7'] }], ['Rd3+', 'He gives check.'], ['Bd5', 'Your bishop blocks it.'], ['Rc3', 'He goes back.'], ['Rd7+', 'Check!'], ['Kc8', 'He steps aside.'],
      ['Rh7', 'Now you want to checkmate him on h8.', { rings: ['h8'] }], ['Kb8', 'He runs the other way.'], ['Rb7+', 'Check.'], ['Kc8', 'He goes back.'], ['Rb4', 'Your rook goes down the b-line, and waits for the right moment.'], ['Kd8', 'He steps back.'], ['Bc4', 'Your bishop blocks the c-line, so his rook can\'t come back to c8!', { rings: ['c8'] }], ['Kc8', 'He tries to run.'],
      ['Be6+', 'Check from the bishop.'], ['Kd8', 'It is his only good square.'], ['Rb8+', 'Check on the last row.'], ['Rc8', 'His rook blocks.'], ['Rxc8#', 'Checkmate! Even grown-up masters find this one hard.']],
    boards: ['3Rrk2/8/5K2/5B2/8/8/8/8 w - - 0 1', '4krR1/8/4K3/4B3/8/8/8/8 w - - 0 1'] },
];
/* One list, from the first one to learn to the last. The whole page follows this order */
const EG_ORDER = [['Start here', 'rooks queen race first sixth hands corner8'], ['King and pawn', 'rook face back corner edge spare swap'], ['Pawn tricks', 'break3 two1 decoy guarded mine shoulder triangle far reti'], ['Queen against pawn', 'qp qpa qpc'],
  ['Rook endings', 'skewer rvp wall bridge backrow behind cut short vancura'], ['Bishops and knights', 'twobishops nbehind wrong bstop ncircle same opp rvb rvn'], ['The hardest ones', 'twop qq qvr rbr nn bn'],
  ['Long ones, for tournaments', 'oppwin rpp frontal edgeout centurini npn bvn badb tarr four fort qpq qvr3 rbwin']];
{ const at = {}; let n = 0; for (const [group, ids] of EG_ORDER) for (const id of ids.split(' ')) at[id] = [n++, group]; for (const O of ENDINGS) O.group = at[O.id][1]; ENDINGS.sort((a, b) => at[a.id][0] - at[b.id][0]); }
/* King and pawn against king, worked out completely: can White still win, and in how many moves? White has the pawn. Takes a moment the first time. */
const PawnEnd = (() => {
  let T = null; const N = 64, id = (b, w, k, p) => ((b * N + w) * N + k) * N + p;                 // b: 1 = Black to move. squares: file + 8 * rank
  const near = Array.from({ length: 64 }, (_, s) => { const f = s & 7, r = s >> 3, l = []; for (let a = -1; a < 2; a++) for (let c = -1; c < 2; c++) if ((a || c) && f + a >= 0 && f + a < 8 && r + c >= 0 && r + c < 8) l.push(s + a + c * 8); return l; });
  const touch = (a, b) => Math.max(Math.abs((a & 7) - (b & 7)), Math.abs((a >> 3) - (b >> 3))) <= 1, hits = (p, s) => (s >> 3) === (p >> 3) + 1 && Math.abs((s & 7) - (p & 7)) === 1;
  function make() {
    T = new Uint8Array(2 * N * N * N); let open = [];                                            // 0 = not won, n = won in n half-moves (so far)
    for (let p = 8; p < 56; p++) for (let w = 0; w < 64; w++) if (w !== p) for (let k = 0; k < 64; k++) if (k !== p && !touch(w, k)) { open.push(id(1, w, k, p)); if (!hits(p, k)) open.push(id(0, w, k, p)); }
    for (let n = 1, any = true; any || n < 4; n++) {
      any = false; const now = [], left = [];
      for (const i of open) {
        const b = i >= N * N * N, p = i & 63, k = i >> 6 & 63, w = i >> 12 & 63; let won = false;
        if (!b) {
          won = near[w].some(t => t !== p && !touch(t, k) && T[id(1, t, k, p)]);
          const u = p + 8; if (!won && u !== w && u !== k) won = u > 55 ? !touch(k, u) || touch(w, u) : !!T[id(1, w, k, u)] || p < 16 && u + 8 !== w && u + 8 !== k && !!T[id(1, w, k, u + 8)];
        } else { const l = near[k].filter(t => !touch(t, w) && !hits(p, t) && (t !== p || !touch(w, p))); won = l.length > 0 && l.every(t => t !== p && T[id(0, w, t, p)]); }
        (won ? now : left).push(i);
      }
      for (const i of now) { T[i] = n; any = true; } open = left;
    }
  }
  const num = s => s.charCodeAt(0) - 97 + 8 * (s[1] - 1);
  return { near, get(b, w, k, p) { if (!T) make(); return T[id(b ? 1 : 0, num(w), num(k), num(p))]; } };
})();

/* ---------- the screens: the same steps as an opening lesson. First time: told and shown. After that: guided lesson or memory test.
   In an ending more than one move can be right, so the test takes every move that keeps the win (or the draw). ---------- */
const lined = O => O.steps ||= (() => { const c = new Chess(O.fen); return O.moves.map(([san, why, more]) => { const fen = c.fen(), m = c.move(san); return { u: m.lan, san: m.san, why, more: more || {}, fen, after: c.fen(), color: m.color, piece: C.NAME[m.piece], took: m.captured, order: orderEnd(fen, m) }; }); })();
const orderEnd = (fen, m) => m.promotion ? `Move your pawn to ${m.to} and get a queen` : order(fen, m), spot4 = f => f.split(' ').slice(0, 2).join(' ');
const menOf = c => Object.fromEntries(c.board().flat().filter(Boolean).map(p => [p.color + p.type, p.square])), manyOf = c => c.board().flat().filter(Boolean).length;
const movedEnd = (O, s) => `${s.color === O.you ? 'You move' : `${side(s.color)} moves`} the ${s.piece} to ${s.u.slice(2, 4)}`;
/* Is the child still getting what this lesson is about? 1 = yes, 0 = no. Exact for king and pawn against king, else a look by Stockfish: wins came out at +4.6 or more and draws between -0.6 and +0.6 in every board tried (tools/eg/lite.js) */
async function keeps(O, fen) {
  const c = new Chess(fen); if (c.isCheckmate()) return c.turn() !== O.you ? 1 : 0; if (c.isStalemate() || c.isInsufficientMaterial()) return O.goal === 'draw' ? 1 : 0;
  const m = menOf(c); if (manyOf(c) === 3 && m.wp) { const won = PawnEnd.get(c.turn() === 'b', m.wk, m.bk, m.wp) > 0; return won === (O.goal !== 'draw') ? 1 : 0; }
  if (O.goal === 'draw' && wrongBishop(c)) return 1;
  const r = (await now()(fen, { depth: 18, multipv: 1, ms: 700 }))[0], s = c.turn() === O.you ? r.score : -r.score; return s > (O.goal === 'draw' ? -120 : O.win || (O.goal === 'mate' ? 60 : 200)) ? 1 : 0;
}
/* A pawn on the edge with the bishop of the other color: a sure draw once the lonely king is in the corner in front of the pawn or next to it (all such boards checked with the solved tables). Stockfish's quick look can't see that. Also true if he gets there next move, whatever the other side does */
function wrongBishop(c, deep = 1) {
  const m = menOf(c), up = m.wp ? 'w' : 'b', p = m[up + 'p'], b = m[up + 'b'], k = m[(up === 'w' ? 'b' : 'w') + 'k']; if (manyOf(c) !== 4 || !p || !b || !/[ah]/.test(p[0]) || c.turn() !== up) return false;
  const corner = p[0] + (up === 'w' ? 8 : 1), odd = q => (q.charCodeAt(0) + +q[1]) % 2; if (odd(b) === odd(corner)) return false;
  if (Math.max(Math.abs(k.charCodeAt(0) - corner.charCodeAt(0)), Math.abs(k[1] - corner[1])) <= 1) return true;
  return deep > 0 && c.moves({ verbose: true }).every(x => { const d = new Chess(x.after); return d.moves({ verbose: true }).some(y => { const e = new Chess(y.after); return e.isInsufficientMaterial() || wrongBishop(e, deep - 1); }); });
}
/* The other side's best try: from the lesson if this board is in it, exact in king and pawn endings, else Stockfish */
async function answerEnd(O, fen) {
  const s = lined(O).find(x => spot4(x.fen) === spot4(fen)); if (s) return s.u; const c = new Chess(fen), all = c.moves({ verbose: true }), m = menOf(c);
  if (manyOf(c) === 3 && m.wp && c.turn() === 'b') { const far = z => { const d = menOf(new Chess(after(fen, z.lan))); return d.wp ? PawnEnd.get(false, d.wk, d.bk, d.wp) || 999 : 999; }; return all.reduce((a, z) => far(z) > far(a) ? z : a).lan; }
  return (await now()(fen, { depth: 12, multipv: 1, ms: 300 }))[0].pv[0];
}
async function bestEnd(O, fen) {
  const s = lined(O).find(x => spot4(x.fen) === spot4(fen)); if (s) return s.u; const c = new Chess(fen), all = c.moves({ verbose: true }), m = menOf(c);
  if (manyOf(c) === 3 && m.wp) {
    const p = m.wp, front = p[0] + Math.min(8, +p[1] + 1), dist = (a, b) => Math.max(Math.abs(a.charCodeAt(0) - b.charCodeAt(0)), Math.abs(a[1] - b[1]));
    const cost = z => { const f = after(fen, z.lan), g = new Chess(f), d = menOf(g); if (z.promotion) return z.promotion === 'q' && !g.isStalemate() && !g.moves({ verbose: true }).some(y => y.captured) ? 0 : 998; const n = d.wp ? PawnEnd.get(g.turn() === 'b', d.wk, d.bk, d.wp) : 0; return O.goal === 'draw' ? n ? 999 : dist(z.to, front) : n || 999; };
    return all.reduce((a, z) => cost(z) < cost(a) ? z : a).lan;
  }
  return (await now()(fen, { depth: 18, multipv: 1, ms: 700 }))[0].pv[0];
}
const endTile = (O, i) => ({ label: `${i + 1}. ${O.name}`, sub: O.idea, fen: O.fen, you: O.you, ...(has('egKnown', O.id) ? { badge: 'Completed \u2713', tone: 'done' } : has('egSeen', O.id) ? { badge: 'Lesson done, test next', tone: 'ready' } : {}), go: () => endLesson(i) });
function endings() {
  choice = { list: [], on: -1 }; const known = ENDINGS.filter(O => has('egKnown', O.id)).length;
  gallery({ title: 'Endgames', text: 'Only a few pieces are left. Learn how to win, and how to save a draw. Start at the top and work your way down. A green check means it is completed.', note: `${known} of ${ENDINGS.length} completed. An endgame is completed when you play it in the memory test with no help. Any move that keeps the win, or the draw, is right.`,
    buttons: [['Endgame puzzles', () => { mode = 'puzzles'; location.hash = 'puzzles'; kinds('Endgames'); }]],
    tiles: () => ENDINGS.flatMap((O, i) => [...(!i || ENDINGS[i - 1].group !== O.group ? [{ head: `${O.group}: ${ENDINGS.filter(X => X.group === O.group && has('egKnown', X.id)).length} of ${ENDINGS.filter(X => X.group === O.group).length} completed` }] : []), endTile(O, i)]) });
}
function endLesson(i, how) {
  choice = { list: [], on: -1 }; const O = ENDINGS[i], line = lined(O), isMine = k => line[k]?.color === O.you, goalText = { mate: 'checkmate', queen: 'a new queen', draw: 'a draw', take: `you won the ${O.prize}` }[O.goal];
  const say1 = (k, why = line[k].why) => `${movedEnd(O, line[k])}. ${why}`, nextOne = i + 1 < ENDINGS.length ? [['Next endgame', () => endLesson(i + 1)]] : [];
  function at(k, before = '') {                          // the guided lesson: before = what was just said about the child's own move
    stop(); const s = line[k - 1], n = line[k], mine = isMine(k), back = line.findLastIndex((_, q) => q < k && isMine(q)), theirs = s && s.color !== O.you;
    const now_ = !s ? `You are ${side(O.you)}. ${O.start}` : theirs ? say1(k - 1) : before || say1(k - 1), end = n ? '' : ` That is the whole endgame: ${goalText}!`, said = (theirs && before ? `${before}\n${now_}` : now_) + end;
    const show = (text, more = {}) => render({ fen: s ? s.after : O.fen, you: O.you, title: mine ? n.order : O.name, sub: mine ? O.name : O.idea, mood: before || !n ? 'happy' : 'ok', last: s && uciSquares(s.u), arrows: mine ? [[...uciSquares(n.u), '#00876f']] : [], box: mine && n.more.box, marks: mine && Object.fromEntries((n.more.rings || []).map(q => [q, 'good'])),
      text, aloud: `${now_}${end}${mine ? ` ${n.order}.` : ''}`, note: `Move ${k} of ${line.length}.`, prev: back >= 0 ? () => at(back) : null, onMove: mine ? go : null,
      buttons: [...(n ? [] : [['Test my memory', () => play(O.fen, true), 1], ['Do the lesson again', () => at(0)]]), ['Back', back >= 0 && (mine || !n) ? () => at(back) : null], ['All endgames', endings]], ...more });
    function go(u) {
      if (u === n.u) return at(k + 1, `${pickOne(CHEER)} ${n.why}`); const [f, t] = uciSquares(n.u), [f2, t2] = uciSquares(u);
      const text = f2 === f ? `That's the right piece! You put it on ${t2}. Follow the green arrow to ${t}.` : t2 === t ? `That's the right square! But use the ${n.piece} on ${f}.` : `That was the ${nameOf(n.fen, f2)} on ${f2}. Look for your ${n.piece} on ${f}, where the green arrow starts.`;
      show(text, { mood: 'oops', aloud: `${text} ${n.order}.`, arrows: [[f2, t2, '#d42a1c'], [f, t, '#00876f']] });
    }
    show(said); if (!n) return addTo('egSeen', O.id); if (!mine) soon(s ? 2600 : 2000, () => at(k + 1, before));
  }
  /* The test and the practice. The child plays the whole ending against the best answers */
  function play(start, exam) {
    stop(); const own = start === O.fen, seenAt = new Map(); let fen = start, n = 0, missed = 0, wrongHere = false, hints = 0, last = null, waits = false;
    const goal = O.goal === 'draw' ? 'Hold the draw!' : O.goal === 'mate' ? 'Checkmate the king!' : O.goal === 'take' ? `Win the ${O.prize}!` : 'Get a new queen!', left = () => [['All endgames', endings]];
    const tools = () => [...(exam ? [['I need help', () => { if (n || missed) mark(true); play(fen, false); }]] : [['Hint', hint], ['Tell me the moves', () => at(0)]]), ...left()];
    const base = () => ({ fen, you: O.you, title: O.name, sub: exam ? `${own ? 'The test' : 'A new board'}. ${goal}` : `Practice. ${goal} Hints are fine here.`, last });
    const ask = (text, more = {}) => render({ ...base(), text, onMove: go, buttons: tools(), ...more });
    const mark = gaveUp => scorePct('endg', 100 * Math.max(0, n - missed) / Math.max(1, n + (gaveUp && !wrongHere ? 1 : 0)));
    async function hint() { hints++; const k = ticket, u = await bestEnd(O, fen).catch(() => null); if (k !== ticket) return; if (!u) return ask('I could not look that up. Try the lesson.'); const [f, t] = uciSquares(u); ask(hints === 1 ? `Look at your ${nameOf(fen, f)} with the ring around it.` : 'Follow the arrow.', hints === 1 ? { marks: { [f]: 'hint' } } : { arrows: [[f, t]] }); }
    async function go(u) {
      if (waits) return; const next = after(fen, u), on = line.find(s => spot4(s.fen) === spot4(fen)), k = ticket; waits = true; let ok;
      try { ok = on?.u === u ? 1 : await keeps(O, next); } catch { ok = on ? +(on.u === u) : null; } if (k !== ticket) return; waits = false;
      if (ok === null) return ask('I could not check that move. The chess engine could not start in this browser.');
      if (!ok) { if (!wrongHere) { wrongHere = true; n++; missed++; } const why = await spoils(u, next); if (k !== ticket) return; return ask(`${why}${/stalemate|can take your (queen|rook)/.test(why) ? '' : ' ' + O.slip} Try again!`, { mood: 'oops', arrows: [[...uciSquares(u), '#d42a1c']] }); }
      if (!wrongHere) n++; wrongHere = false; hints = 0; const c = new Chess(next), praise = `${pickOne(CHEER)} ${on?.u === u ? on.why : O.goal === 'draw' ? 'You are still holding the draw.' : 'You are still winning.'}`; fen = next; last = uciSquares(u);
      if (c.isCheckmate() || O.goal === 'queen' && u.length > 4 || O.goal === 'take' && manyOf(c) - c.board().flat().filter(p => p?.color === O.you).length === 1 || O.goal === 'draw' && held(c)) return done();
      render({ ...base(), text: praise, mood: 'happy', buttons: [] }); const t = ticket; let r; try { r = await answerEnd(O, fen); } catch { r = c.moves({ verbose: true })[0].lan; } if (t !== ticket) return;
      soon(1500, () => { const name = C.NAME[new Chess(fen).get(r.slice(0, 2)).type]; fen = after(fen, r); last = uciSquares(r); const d = new Chess(fen); if (O.goal === 'draw' && held(d)) return done();
        ask(`${side(d.turn() === 'w' ? 'b' : 'w')} moves the ${name} to ${r.slice(2, 4)}.${d.isCheck() ? ' You are in check!' : ''} ${n > 24 && O.goal !== 'draw' ? `You can still win! ${O.slip}` : 'Your move!'}`); });
    }
    // a draw is safe when the game says so, when the pawn is gone, when the same board comes a third time, or after twelve good moves
    function pawnGone(c) { const F = foeOf(O.you), has_ = (b, col, t) => b.board().flat().some(p => p && p.color === col && p.type === t); return has_(new Chess(start), F, 'p') && !has_(c, F, 'p') && (!has_(c, F, 'q') || has_(c, O.you, 'q')); }
    function held(c) { const s = spot4(c.fen()); seenAt.set(s, (seenAt.get(s) || 0) + 1); return c.isStalemate() || c.isInsufficientMaterial() || pawnGone(c) || seenAt.get(s) > 2 || c.turn() !== O.you && n >= 12; }
    async function spoils(u, next) {
      const c = new Chess(next), foe = side(foeOf(O.you)); if (c.isStalemate()) return `Now ${foe} has no moves and is not in check. That is a stalemate, so it's only a draw!`; if (c.isInsufficientMaterial()) return 'Now nobody can win.';
      let r = null; try { r = await answerEnd(O, next); } catch { return 'That lets it slip away.'; } const z = c.move(C.mv(r)); if (c.isCheckmate()) return `Now ${foe} can checkmate you!`;
      const to = uciSquares(u)[1]; if (z.captured && z.captured !== 'p') return `${foe}'s ${C.NAME[z.piece]} can take your ${C.NAME[z.captured]} on ${z.to}!`; if (z.captured && O.goal !== 'draw') return `${foe}'s ${C.NAME[z.piece]} can take your pawn on ${z.to}.`;
      return O.goal === 'draw' ? `Now ${foe} can win.` : `Now you can't win any more, if ${foe} plays well.`;
    }
    function done() {
      if (exam) { mark(); addTo('egSeen', O.id); if (own) addTo('egKnown', O.id); } const c = new Chess(fen), how_ = c.isCheckmate() ? 'Checkmate!' : O.goal === 'take' ? `You won the ${O.prize}! Now you are winning.` : O.goal === 'queen' ? 'You got a new queen, and she is safe!' : c.isStalemate() ? 'Stalemate, so it\'s a draw!' : pawnGone(c) || c.isInsufficientMaterial() ? 'Nobody can win any more. It\'s a draw!' : `You kept the draw move after move. ${side(foeOf(O.you))} can\'t get through!`;
      const more = O.boards.filter(f => f !== start), fresh = ['Try a new board', () => play(pickOne(more), true), exam];
      render({ ...base(), title: exam ? own ? 'You learned it!' : 'You did it!' : 'Well done!', mood: exam ? 'super' : 'happy', text: `${how_} ${exam ? `${missed ? '' : 'And no slips! '}${own ? 'Can you do it from a new board too?' : 'It works from other boards too.'}` : 'Can you do it all by yourself?'}`,
        buttons: [...(exam ? [] : [['Test my memory', () => play(O.fen, true), 1]]), fresh, ...(exam ? nextOne : []), ['Puzzles like this', () => practise(O.theme, 'endings')], ['All endgames', endings]] });
    }
    seenAt.set(spot4(start), 1);
    ask(`You are ${side(O.you)}. ${goal} ${exam ? 'All by yourself.' : 'What do you play?'}`);
  }
  const choose = () => { stop(); render({ fen: O.fen, you: O.you, title: O.name, sub: O.idea, mood: 'happy', text: `${has('egKnown', O.id) ? 'You learned this one!' : 'You have played this one before!'} Do you want the guided lesson, or do you want to test your memory?`,
    buttons: [['Guided lesson', () => at(0), 1], ['Test my memory', () => play(O.fen, true), 1], ...(has('egKnown', O.id) ? [['Try a new board', () => play(pickOne(O.boards), true)]] : []), ['All endgames', endings]] }); };
  if (how === 'lesson' || !has('egSeen', O.id) && !has('egKnown', O.id)) at(0); else choose();
}
