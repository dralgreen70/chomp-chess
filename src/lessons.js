// ===== Chomp Chess curriculum =====
// {n} in a voice line becomes the piece's name for the kid's team (e.g. "tank" or "rock monster").
// Step types:
//   intro   – sandbox: move the piece `moves` times
//   collect – land on every star / flag (monsters stand still); chomp: true also needs every monster eaten
//   chomp   – eat `need` monsters (default: all)
//   quiz    – no glow: tap every square the piece can reach
//   pick    – tap the piece that can chomp the monster
//   check   – attack the king
//   mate    – checkmate in one
//   escape  – your king is in check: get out
//   safe    – a piece is under attack: move it somewhere safe
//   safecap – make a capture that can't be chomped back
//   battle  – play it out against the bot: goal race | chompAll | mate
const UNITS = [
  {
    id: 'pawn', piece: 'p', title: 'Pawn', color: '#ffb84d',
    lessons: [
      { id: 'pawn-1', title: 'March!', steps: [
        { type: 'intro', map: ['.....', '.....', '.....', '.....', '..P..'], moves: 3, say: 'This is your {n}. It marches forward, one step at a time. Tap it, then tap a glowing spot. Move it three times!' },
        { type: 'collect', map: ['..F..', '.....', '.....', '.....', '..P..'], say: 'March all the way to the flag. Something special happens at the end!' },
        { type: 'collect', map: ['.....', '.....', '*...*', '.....', 'P...P'], say: 'Two {n}s! March them both to the stars.' },
      ] },
      { id: 'pawn-2', title: 'Pawn chomp', steps: [
        { type: 'chomp', map: ['....', '..p.', '.P..', '....'], say: 'Pawns chomp on the diagonal, like this: one step forward and to the side. Chomp the monster!' },
        { type: 'chomp', map: ['....', '.pp.', '.P..', '....'], need: 1, say: 'A pawn can never chomp straight ahead. Chomp the one on the diagonal!' },
        { type: 'quiz', map: ['....', '.p..', '..P.', '....'], say: 'Your turn to think! Tap every spot the {n} can go.' },
        { type: 'chomp', map: ['.....', '...p.', '..p..', '.p...', 'P....'], say: 'Chomp, chomp, chomp! Eat all three.' },
      ] },
      { id: 'pawn-3', title: 'Blocked!', steps: [
        { type: 'quiz', map: ['.....', '.....', '.ppp.', '..P..', '.....'], say: 'Something is in the way! Tap every spot the {n} can go.' },
        { type: 'collect', chomp: true, map: ['.*...', '.....', '.p...', '.....', '..P..'], say: 'Chomp the monster, then grab the star!' },
        { type: 'quiz', map: ['.....', '.....', '..p..', '..P..', '.....'], say: 'Can this {n} go anywhere? Tap where it can go. If it is stuck, tap the stuck button.' },
      ] },
      { id: 'pawn-boss', title: 'Pawn race', boss: true, steps: [
        { type: 'battle', goal: 'race', level: 1, chomp: true, map: ['.....', 'ppppp', '.....', 'PPPPP', '.....'], say: 'Boss battle! Get one {n} all the way to the other side before the monsters do!' },
      ] },
    ],
  },
  {
    id: 'rook', piece: 'r', title: 'Rook', color: '#7ccf6b',
    lessons: [
      { id: 'rook-1', title: 'Drive!', steps: [
        { type: 'intro', map: ['.....', '.....', '..R..', '.....', '.....'], moves: 3, say: 'This is your {n}. It drives in straight lines: up, down, left and right, as far as it wants! Try it three times.' },
        { type: 'collect', map: ['*...*', '.....', '.....', '.....', 'R....'], say: 'Drive to both stars!' },
        { type: 'quiz', map: ['..p..', '.....', '.#R..', '..#..', '.....'], say: 'Rocks block the road. Tap every spot the {n} can go.' },
        { type: 'collect', map: ['..*..', '.....', '*.#..', '.....', 'R...*'], say: 'Grab all the stars. Drive around the rock!' },
      ] },
      { id: 'rook-2', title: 'Tank rush', steps: [
        { type: 'chomp', map: ['p...p', '.....', '..R..', '.....', 'p...p'], say: 'Monsters in every corner! Chomp them all.' },
        { type: 'chomp', map: ['p.#.p', '..#..', 'R....', '..#..', 'p.#.p'], say: 'Now there are rocks. Find a way to chomp every monster!' },
        { type: 'quiz', map: ['.....', '.p...', '.....', '.R.p.', '.....'], say: 'Tap every spot the {n} can go. Remember, it stops when it chomps!' },
      ] },
      { id: 'rook-review', title: 'Review', review: true, steps: [
        { type: 'quiz', map: ['.....', '.p.p.', '..P..', '.....', '.....'], say: 'Remember the {n}? Tap every spot it can go.' },
        { type: 'quiz', map: ['.....', '..p..', '.....', '#.R..', '.....'], say: 'Now the {n}. Tap every spot it can go.' },
        { type: 'pick', map: ['.....', '..p..', '.P...', '.....', 'R....'], say: 'Which piece can chomp the monster? Tap it!' },
        { type: 'chomp', map: ['p...p', '.....', '.....', '.P...', 'R....'], say: 'Use your pieces to chomp every monster!' },
      ] },
      { id: 'rook-boss', title: 'Tank vs pawns', boss: true, steps: [
        { type: 'battle', goal: 'chompAll', level: 2, chomp: true, map: ['p.p.p', '.....', '.....', '.....', 'R....'], say: 'Boss battle! The monsters are marching down. Chomp them all before one reaches your side. Watch the red Chomp Zone!' },
      ] },
    ],
  },
  {
    id: 'knight', piece: 'n', title: 'Knight', color: '#5cc8ff',
    lessons: [
      { id: 'knight-1', title: 'Hop!', steps: [
        { type: 'intro', map: ['.....', '.....', '..N..', '.....', '.....'], moves: 3, say: 'This is your {n}. It jumps in an L: two steps one way, then one step to the side. Try it three times!' },
        { type: 'quiz', map: ['.....', '.....', '..N..', '.....', '.....'], say: 'Tap every spot the {n} can land. There are eight!' },
        { type: 'collect', map: ['.....', '.....', '.*...', '.....', 'N....'], say: 'One big L-jump to the star!' },
        { type: 'collect', map: ['.....', '...*.', '.*...', '##...', 'N#...'], say: 'Rocks all around? No problem. The {n} jumps right over them!' },
      ] },
      { id: 'knight-2', title: 'Jump attack', steps: [
        { type: 'quiz', map: ['.....', '.###.', '.#N#.', '.###.', '.....'], say: 'Rocks everywhere! Tap every spot the {n} can jump to.' },
        { type: 'chomp', map: ['....p', '.....', '..N..', '.....', 'p....'], say: 'Hop, hop, chomp! Eat both monsters.' },
        { type: 'collect', map: ['*...*', '.....', '.....', '.....', 'N...*'], say: 'Collect all three stars with L-jumps.' },
      ] },
      { id: 'knight-review', title: 'Review', review: true, steps: [
        { type: 'quiz', map: ['.....', '.....', '.....', '.N...', '.....'], say: 'Near the edge, the {n} has fewer jumps. Tap every spot it can land.' },
        { type: 'quiz', map: ['.....', '...#.', '.....', '.R...', '.....'], say: 'Tap every spot the {n} can go.' },
        { type: 'pick', map: ['.....', '..p..', '.....', '.N..R', '.....'], say: 'Which piece can chomp the monster? Tap it!' },
        { type: 'collect', map: ['*...*', '.....', '..*..', '.....', 'N...R'], say: 'Use both pieces to grab all the stars!' },
      ] },
      { id: 'knight-boss', title: 'Hop battle', boss: true, steps: [
        { type: 'battle', goal: 'chompAll', level: 2, chomp: true, map: ['.....', '.p.p.', '.....', '.....', '..N..'], say: 'Boss battle! Chomp both monsters before they reach your side. Watch the red Chomp Zone!' },
      ] },
    ],
  },
  {
    id: 'bishop', piece: 'b', title: 'Bishop', color: '#c08cff',
    lessons: [
      { id: 'bishop-1', title: 'Zap!', steps: [
        { type: 'intro', map: ['.....', '.....', '..B..', '.....', '.....'], moves: 3, say: 'This is your {n}. It zooms on the diagonals, corner to corner, as far as it wants. Try it three times!' },
        { type: 'quiz', map: ['.....', '.....', '..B..', '.....', '.....'], say: 'Tap every spot the {n} can go.' },
        { type: 'collect', map: ['....*', '.....', '.....', '.....', 'B....'], say: 'Zoom to the star!' },
        { type: 'collect', map: ['*...*', '.....', '.....', '.....', 'B....'], say: 'Grab both stars. Zig and zag!' },
      ] },
      { id: 'bishop-2', title: 'Diagonal chomp', steps: [
        { type: 'quiz', map: ['.....', '.p...', '.....', '...#.', '..B..'], say: 'Rocks and monsters! Tap every spot the {n} can go.' },
        { type: 'chomp', map: ['p...p', '.....', '.....', '.....', '..B..'], say: 'Chomp both monsters!' },
        { type: 'chomp', map: ['p....', '.....', '..#..', '...p.', '..B..'], say: 'A rock is in the way. Find another path and chomp them both!' },
      ] },
      { id: 'bishop-review', title: 'Review', review: true, steps: [
        { type: 'quiz', map: ['.#...', '.....', '..N..', '.....', '...#.'], say: 'Rocks are sitting on some landing spots! Tap every spot the {n} can land.' },
        { type: 'quiz', map: ['.....', '.....', '.....', '.p...', 'B....'], say: 'Tap every spot the {n} can go.' },
        { type: 'pick', map: ['.....', '..p..', '.....', '..N.B', 'R....'], say: 'Which piece can chomp the monster? Tap it!' },
        { type: 'chomp', map: ['p...p', '.....', '.....', '.....', '.N.B.'], say: 'Team up and chomp both monsters!' },
      ] },
      { id: 'bishop-boss', title: 'Zap battle', boss: true, steps: [
        { type: 'battle', goal: 'chompAll', level: 2, chomp: true, map: ['.p.p.', '.....', '.....', '.....', '..B..'], say: 'Boss battle! Chomp both monsters before they reach your side!' },
      ] },
    ],
  },
  {
    id: 'queen', piece: 'q', title: 'Queen', color: '#ff7aa8',
    lessons: [
      { id: 'queen-1', title: 'Super power', steps: [
        { type: 'intro', map: ['.....', '.....', '..Q..', '.....', '.....'], moves: 3, say: 'This is your {n}, the strongest piece! It moves like a rook and a bishop together: straight or diagonal, as far as it wants!' },
        { type: 'quiz', map: ['.....', '.....', '..Q.#', '.....', '.....'], say: 'Tap every spot the {n} can go. There are lots!' },
        { type: 'collect', map: ['*.*.*', '.....', '*...*', '.....', 'Q...*'], say: 'Collect all the stars!' },
        { type: 'chomp', map: ['p...p', '..#..', '.#.#.', '.....', 'Q...p'], say: 'Chomp every monster!' },
      ] },
      { id: 'queen-review', title: 'Review', review: true, steps: [
        { type: 'quiz', map: ['.....', '.....', '..B..', '.p.#.', '.....'], say: 'Tap every spot the {n} can go.' },
        { type: 'pick', map: ['.....', '...p.', '.....', '.Q...', 'N...R'], say: 'Which piece can chomp the monster? Tap it!' },
        { type: 'quiz', map: ['.....', '.#...', '.....', '...Q.', '.....'], say: 'Tap every spot the {n} can go. Look in all eight directions!' },
        { type: 'collect', map: ['*...*', '.....', '.*...', '.....', 'B...N'], say: 'Use both pieces to grab all the stars!' },
      ] },
      { id: 'queen-boss', title: 'Boss rush', boss: true, steps: [
        { type: 'battle', goal: 'chompAll', level: 2, chomp: true, map: ['p.p.p', '.....', '.....', '.....', '....Q'], say: 'Boss battle! Three monsters are marching. Chomp them all, and keep your {n} out of the red zone!' },
      ] },
    ],
  },
  {
    id: 'king', piece: 'k', title: 'King', color: '#ffd23f',
    lessons: [
      { id: 'king-1', title: 'Royal steps', steps: [
        { type: 'intro', map: ['.....', '.....', '..K..', '.....', '.....'], moves: 3, say: 'This is your {n}, the most important piece. It takes one step in any direction. Try it three times!' },
        { type: 'quiz', map: ['.....', '.....', '..K..', '.....', '.....'], say: 'Tap every spot the {n} can step.' },
        { type: 'collect', map: ['F....', '.....', '.....', '.....', '....K'], say: 'Walk the {n} to the flag!' },
      ] },
      { id: 'king-2', title: 'Chomp Zone', steps: [
        { type: 'collect', zone: true, map: ['b.F..', '.....', '.....', '.....', '..K..'], say: 'The red squares are the Chomp Zone. The {n} can never step there! Find a safe way to the flag.' },
        { type: 'collect', zone: true, map: ['..F..', '.....', '...r.', '.....', '.K...'], say: 'The rook guards a whole road! Walk around the red, or chomp the rook if it is alone.' },
        { type: 'escape', zone: true, map: ['..r..', '.....', '.....', '.....', '..K..'], say: 'Uh oh! Your {n} is being attacked. That is called check! Step out of the red zone.' },
        { type: 'escape', zone: true, map: ['b....', '.....', '.....', '.....', '....K'], say: 'Check again! Get your {n} to safety.' },
      ] },
      { id: 'king-review', title: 'Review', review: true, steps: [
        { type: 'quiz', map: ['.....', '.....', '.....', '.....', 'K....'], say: 'In the corner, the {n} has only a few steps. Tap them all.' },
        { type: 'pick', map: ['....R', '.....', '.p...', '..K..', 'B....'], say: 'Which piece can chomp the monster? Tap it!' },
        { type: 'quiz', map: ['.....', '..#..', '.p...', '.....', '...N.'], say: 'Tap every spot the {n} can go.' },
        { type: 'collect', map: ['F....', '.....', '.....', '.....', 'K...R'], say: 'Get a piece to the flag. Which one is faster?' },
      ] },
      { id: 'king-boss', title: 'Catch it!', boss: true, steps: [
        { type: 'battle', goal: 'chompAll', level: 2, chomp: true, map: ['p....', '.....', '.....', '..K..', '.....'], say: 'Boss battle! A baby monster is running for your side. Catch it with your {n}!' },
      ] },
    ],
  },
  {
    id: 'safety', piece: 'shield', title: 'Stay safe', color: '#ff8a65',
    lessons: [
      { id: 'safety-1', title: 'Run away!', steps: [
        { type: 'safe', chomp: true, map: ['..r..', '.....', '..N..', '.....', '.....'], say: 'Your piece is in the Chomp Zone! Move it to a safe spot, where nothing can chomp it.' },
        { type: 'safe', chomp: true, map: ['....r', '.....', '.....', '.....', '....B'], say: 'Danger! Move it somewhere safe.' },
        { type: 'pick', map: ['.....', '..p..', '.....', '...N.', 'R...B'], say: 'Which of your pieces can chomp the monster? Tap it!' },
      ] },
      { id: 'safety-2', title: 'Safe snacks', steps: [
        { type: 'safecap', chomp: true, map: ['....n', '.....', '.p.p.', '..B..', '.....'], say: 'Two monsters to chomp, but one is guarded! Red dots mean you would get chomped back. Pick the safe one.' },
        { type: 'safecap', chomp: true, map: ['.b...', 'p....', '.....', '.....', 'R..p.'], say: 'Find the safe snack!' },
        { type: 'pick', map: ['.....', '.p...', '.....', 'B.N..', '....R'], say: 'Which piece can chomp the monster? Tap it!' },
      ] },
    ],
  },
  {
    id: 'backup', piece: 'buddy', title: "Who's got your back?", color: '#7fd6a8',
    lessons: [
      { id: 'backup-guard', title: 'Got your back!', steps: [
        { type: 'guard', shield: true, map: ['.....', '..r..', '.....', '..N..', 'R....'], target: 'c2',
          say: 'When a friend stands guard, a piece is protected, and it gets a green shield! The monster wants to chomp your {n}. Do not run away this time. Move another piece so it guards your {n}.' },
        { type: 'guard', shield: true, map: ['.b...', '.....', '...N.', '.....', 'R.P..'], target: 'd3',
          say: 'The laser monster is aiming at your {n}! Even a little pawn can guard a friend. Give it a shield.' },
        { type: 'guard', shield: true, map: ['.....', '.....', '.....', '..B.r', 'K....'], target: 'c2',
          say: 'Your king can guard friends too! Step it next to your {n} to protect it.' },
      ] },
      { id: 'backup-trade', title: 'Good trade?', steps: [
        { type: 'trade', shield: true, map: ['.....', '.....', '..p..', '.....', '..R..'], target: 'c3', good: true,
          say: 'Before you chomp, count! Your pieces that can reach the monster are swords. Monsters guarding it are shields. No shields? Free snack! Chomp it, or tap Leave it.' },
        { type: 'trade', shield: true, map: ['.p...', '..p..', '.....', '.....', '..R..'], target: 'c4', good: false,
          say: 'This monster has a guard! If you chomp it, your {n} gets chomped back. Is that a good trade? If not, tap Leave it.' },
        { type: 'trade', shield: true, map: ['.....', '...p.', '..n..', '.P...', '..R..'], target: 'c3', good: true,
          say: 'Two of your pieces can chomp the knight, and one monster guards it. Chomp with your smallest piece, so you lose less!' },
      ] },
      { id: 'backup-review', title: 'Review', review: true, steps: [
        { type: 'guard', shield: true, map: ['r....', '.....', '.....', 'B...N', '..K..'], target: 'a2',
          say: 'The monster rook is aiming at your {n}. Bring a friend to guard it!' },
        { type: 'trade', shield: true, map: ['..n..', '.....', '...p.', '.....', '...Q.'], target: 'd3', good: false,
          say: 'Count the swords and shields. Should your {n} chomp this one?' },
        { type: 'trade', shield: true, map: ['.....', '.....', '..r..', '.....', 'B.N..'], target: 'c3', good: true,
          say: 'A big monster with no guards! What should you do?' },
      ] },
      { id: 'backup-boss', title: 'Team defense', boss: true, steps: [
        { type: 'battle', goal: 'chompAll', level: 2, chomp: true, shield: true, map: ['..n..', 'p...p', '.....', '.....', 'R.N..'],
          say: 'Boss battle! Chomp every monster, and keep your team guarded. Green shields mean protected!' },
      ] },
    ],
  },
  {
    id: 'mate', piece: 'crown', title: 'Checkmate', color: '#4cb8ff',
    lessons: [
      { id: 'mate-1', title: 'Check!', steps: [
        { type: 'check', map: ['..k..', '.....', '.....', '.....', 'R...K'], say: 'Attacking the king is called check! Move your {n} to attack the monster king.' },
        { type: 'check', map: ['.k...', '.....', '.....', '.....', '...BK'], say: 'Check the king with your {n}!' },
        { type: 'mate', map: ['....k', '...pp', '.....', 'R....', '..K..'], say: 'Checkmate means the king is attacked and has nowhere to run. That wins the game! Find the checkmate.' },
      ] },
      { id: 'mate-2', title: 'Checkmate!', steps: [
        { type: 'mate', map: ['..k..', '.....', '..K..', '....Q', '.....'], say: 'Find the checkmate! Your king can help.' },
        { type: 'mate', map: ['..k..', 'R....', '.....', '.....', '..K.R'], say: 'Two rooks make a ladder. Find the checkmate!' },
        { type: 'mate', map: ['k....', '.....', '.K...', '.....', '...Q.'], say: 'Trap the king in the corner. Checkmate!' },
      ] },
      { id: 'mate-boss', title: 'Real game', boss: true, steps: [
        { type: 'battle', goal: 'mate', level: 1, chomp: true, map: ['rnbqk', 'ppppp', '.....', 'PPPPP', 'RNBQK'], say: 'Final boss! A real mini chess game. Checkmate the monster king to win!' },
      ] },
    ],
  },
  {
    id: 'special', track: 'big', piece: 'special', title: 'Special moves', color: '#9fd8ff',
    lessons: [
      { id: 'special-castle', title: 'Castle!', steps: [
        { type: 'line', piece: 'k', fen: 'r3k2r/pppq1ppp/2npbn2/2b1p3/2B1P3/2NPBN2/PPPQ1PPP/R3K2R w KQkq - 0 1',
          line: [{ ok: ['e1g1', 'e1c1'], no: 'That is a fine move, but try the special one! Tap your king, then the glowing spot two steps toward a rook.' }],
          say: 'Castling is a special king move! The king jumps two steps toward a rook, and the rook hops over it. It tucks your king safely into a corner. Tap your king and castle!' },
        { type: 'line', piece: 'k', fen: 'r3k2r/ppp2ppp/b7/8/8/8/PPP2PPP/R3K2R w KQkq - 0 1',
          line: [{ ok: ['e1c1'], no: 'Let us castle! The king cannot cross a square the monsters attack, so castle the other way.' }],
          say: 'Careful! The laser bishop is guarding one side, and a king can never castle across the Chomp Zone. Castle the other way!' },
      ] },
      { id: 'special-promo', title: 'Pick your power', steps: [
        { type: 'line', piece: 'p', fen: '6k1/4P3/8/8/8/8/8/K7 w - - 0 1',
          line: [{ ok: ['e7e8q'], no: 'Let us pick the queen this time. She is the strongest!' }],
          say: 'Your pawn made it to the end! When a pawn reaches the last row, you pick what it turns into. Pick the queen, the strongest piece!' },
        { type: 'line', piece: 'p', fen: '8/2q1P1k1/8/8/8/8/8/4K3 w - - 0 1',
          line: [
            { ok: ['e7e8n'], no: 'A queen is strong, but look closer! A jumping knight on that square would attack the king AND the queen.' },
            { bot: '*' },
            { ok: ['e8c7'], say: 'The king had to run away. Now chomp the queen!' },
          ],
          say: 'Tricky one! Sometimes a knight is the best pick. Turn your pawn into a knight that attacks the king and the queen at the same time!' },
      ] },
      { id: 'special-ep', title: 'En passant', steps: [
        { type: 'line', piece: 'p', fen: 'k7/3p4/8/4P3/8/8/8/K7 b - - 0 1',
          line: [{ bot: 'd7d5' }, { ok: ['e5d6'], say: 'Whoa! It zoomed two steps, right past your pawn. Chomp it as if it moved one step! Tap your pawn, then the glowing spot behind the monster.', no: 'Look for the sneaky diagonal chomp behind the monster pawn!' }],
          say: 'Watch the monster pawn. Here comes a very special pawn chomp, called en passant!' },
        { type: 'line', piece: 'p', fen: 'k7/2p5/8/3P4/8/8/8/K7 b - - 0 1',
          line: [{ bot: 'c7c5' }, { ok: ['d5c6'], say: 'It zoomed past again! Chomp it en passant. You only get one chance, right now!', no: 'Chomp the pawn that zoomed past, diagonally behind it!' }],
          say: 'Watch closely. En passant only works right after the monster pawn zooms two steps.' },
      ] },
    ],
  },
  {
    id: 'opening', track: 'big', piece: 'book', title: 'Openings', color: '#ffcf5c',
    lessons: [
      { id: 'open-center', title: 'Grab the middle', steps: [
        { type: 'line', piece: 'p', start: true, line: [{ ok: ['e2e4', 'd2d4'], no: 'Push one of the two middle pawns, the ones in front of the king and queen, two steps!' }],
          say: 'Now we play the real big board! The first moves of a game are called the opening. Rule one: grab the middle! Push a middle pawn two steps.' },
        { type: 'line', piece: 'n', start: true,
          line: [{ ok: ['e2e4'], no: 'Push the pawn in front of your king two steps!' }, { bot: 'e7e5' },
                 { ok: ['g1f3'], say: 'The monsters grabbed the middle too! Jump a knight out so it attacks their pawn.', no: 'Try the knight on the king side. It can jump right next to the monster pawn and attack it!' }],
          say: 'Push the pawn in front of your king two steps.' },
        { type: 'line', piece: 'p', start: true,
          line: [{ ok: ['d2d4'], no: 'This time, push the pawn in front of your queen two steps!' }, { bot: 'd7d5' },
                 { ok: ['c2c4', 'g1f3', 'b1c3', 'c1f4'], say: 'Now bring out a knight, a bishop, or push the pawn next to the middle.', no: 'Wake up a knight or bishop, or push the little pawn next to your queen pawn.' }],
          say: 'Now push the pawn in front of your queen two steps.' },
      ] },
      { id: 'open-develop', title: 'Wake up!', steps: [
        { type: 'line', piece: 'b', fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3',
          line: [{ ok: ['f1c4', 'f1b5'], no: 'Slide your king-side bishop out to a spot where it looks at the middle!' }, { bot: 'g8f6' },
                 { ok: ['b1c3', 'e1g1', 'd2d3'], say: 'Now wake up another piece, or castle!', no: 'Wake up your other knight, or tuck your king into the castle.' }],
          say: 'Rule two: wake up your knights and bishops! Every piece wants to join the game. Bring out a bishop.' },
        { type: 'line', piece: 'q', fen: 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2',
          line: [{ ok: ['g1f3', 'b1c3', 'f1c4', 'f1b5', 'd2d4', 'd2d3', 'f1e2'], no: 'The queen is super strong, so monsters love to chase her! Early in the game, keep her home and wake up a knight or bishop.' }],
          say: 'Rule three: keep the queen home at the start. Wake up a knight or bishop instead!' },
      ] },
      { id: 'open-castle', title: 'Castle early', steps: [
        { type: 'line', piece: 'k', fen: 'r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4',
          line: [{ ok: ['e1g1'], no: 'Your knight and bishop are out of the way. Castle your king to safety!' }],
          say: 'Rule four: castle early! Once the pieces between your king and rook are gone, castle.' },
        { type: 'line', piece: 'k', fen: 'rn1qkb1r/ppp1pppp/5n2/3p1b2/3P1B2/4PN2/PPP2PPP/RN1QKB1R w KQkq - 2 4',
          line: [{ ok: ['f1d3', 'f1e2'], no: 'Your bishop is in the way of castling. Move it out first!' }, { bot: 'e7e6' },
                 { ok: ['e1g1'], say: 'The road is clear. Castle!' }],
          say: 'Can you castle yet? Not with a bishop in the way! Move the bishop out first.' },
      ] },
      { id: 'open-italian', title: 'Italian Game', steps: [
        { type: 'line', piece: 'b', start: true,
          line: [
            { ok: ['e2e4'] }, { bot: 'e7e5' },
            { ok: ['g1f3'], say: 'Knight out, attacking their pawn!' }, { bot: 'b8c6' },
            { ok: ['f1c4'], say: 'Now the bishop! Aim it at the weak spot next to their king.' }, { bot: 'f8c5' },
            { ok: ['e1g1', 'c2c3', 'd2d3', 'b1c3'], say: 'Great! Now castle, or wake up another piece.' },
          ],
          say: 'Let us learn a famous opening called the Italian Game! Start by pushing the king pawn two steps.' },
      ] },
      { id: 'open-trap', title: 'Sneaky checkmate', steps: [
        { type: 'line', piece: 'q', start: true,
          line: [
            { ok: ['e2e4'] }, { bot: 'e7e5' },
            { ok: ['f1c4'], say: 'Bishop out, aiming at the weak square next to their king!' }, { bot: 'b8c6' },
            { ok: ['d1h5'], say: 'Now bring the queen out to team up with the bishop. Usually we keep her home, but this is a trick!' }, { bot: 'g8f6' },
            { ok: ['h5f7'], say: 'The monster forgot to guard! Chomp that pawn next to the king. Checkmate!' },
          ],
          say: 'This is a sneaky four-move checkmate trick. Learn it, so it never happens to you! Start with the king pawn.' },
        { type: 'line', piece: 'n', fen: 'r1b1k1nr/pppp1ppp/2n5/2b1p3/2B1P2q/2N5/PPPP1PPP/R1BQK1NR w KQkq - 6 4',
          line: [{ ok: ['d1e2', 'd1f3', 'g1h3'], no: 'Careful! That does not guard the pawn next to your king, and the monsters could checkmate. Guard that pawn with your queen or a knight!' }],
          say: 'Now the monsters are trying the trick on you! Their queen and bishop aim at the pawn next to your king. Guard it!' },
      ] },
      { id: 'open-boss', title: 'Opening challenge', boss: true, steps: [
        { type: 'battle', goal: 'opening', level: 1, chomp: true, start: true,
          say: 'Boss battle! Play a real opening. Grab the middle, wake up three knights or bishops, and castle, without losing pieces!' },
      ] },
    ],
  },
  {
    id: 'tactics', track: 'big', piece: 'bolt', title: 'Tricks', color: '#ff9fb3',
    lessons: [
      { id: 'tac-fork', title: 'Fork!', steps: [
        { type: 'best', plies: 2, map: ['r...k...', '........', '........', '...N....', '........', '........', '........', '.......K'],
          say: 'A fork attacks two things at once! Find a jump that attacks the king and the rook together.', then: 'The king has to run. Now chomp the rook!' },
        { type: 'best', plies: 2, map: ['..q...k.', '........', '........', '...N....', '........', '........', '........', 'K.......'],
          say: 'Find the knight fork! Attack the king and the queen at the same time.', then: 'Now chomp the queen!' },
        { type: 'best', plies: 2, map: ['......k.', '........', '..n.n...', '........', '...P....', '........', '........', '.......K'],
          say: 'Even a little pawn can fork! Find the pawn step that attacks two monsters.', then: 'They saved one. Chomp the other!' },
      ] },
      { id: 'tac-double', title: 'Double attack', steps: [
        { type: 'best', plies: 2, map: ['r.....k.', '......pp', '........', '........', '........', '........', '.....PPP', '...Q..K.'],
          say: 'The queen can fork too! Check the king and attack the rook at the same time.', then: 'Now chomp the rook!' },
        { type: 'best', plies: 2, map: ['....r...', '........', '........', '....k...', '........', '........', '.....PPP', 'R.....K.'],
          say: 'Check the king with your rook, in a line with the monster rook hiding behind it! This trick is called a skewer.', then: 'The king moved out of the way. Chomp the rook behind it!' },
      ] },
      { id: 'tac-mate2', title: 'Checkmate in two', steps: [
        { type: 'mate2', map: ['.......k', '........', '........', '........', '........', '..K.....', '.R......', 'R.......'],
          say: 'Checkmate in two moves! Use your two rooks like a ladder. First, block the king in.' },
        { type: 'mate2', map: ['.......k', '........', '.....K..', '........', '........', '........', '........', 'R.......'],
          say: 'Checkmate in two! Your king has to help this time. Step it closer first, then the rook finishes.' },
        { type: 'mate2', map: ['k.......', '........', '..K.....', '........', '........', '........', '........', '.......Q'],
          say: 'Queen and king team up! Checkmate in two moves.' },
      ] },
    ],
  },
  {
    id: 'endgame', track: 'big', piece: 'goal', title: 'Endgames', color: '#c6e48b',
    lessons: [
      { id: 'end-queen', title: 'Queen checkmate', boss: true, steps: [
        { type: 'battle', goal: 'mate', level: 4, map: ['.....', '..k..', '.....', '.Q...', 'K....'], piece: 'q',
          say: 'Endgame! Only kings and your queen are left. Squeeze the monster king into a corner and checkmate it. Be careful not to leave it with no moves and no check, that is a tie!' },
      ] },
      { id: 'end-rooks', title: 'Rook roller', boss: true, steps: [
        { type: 'battle', goal: 'mate', level: 4, map: ['......', '..k...', '......', '......', 'R.....', '.R..K.'], piece: 'r',
          say: 'Two rooks can roll the king to the edge, one row at a time, like a ladder. Checkmate the monster king!' },
      ] },
    ],
  }
];
if (typeof module !== 'undefined') module.exports = UNITS;
