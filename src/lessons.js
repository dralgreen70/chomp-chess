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
];
if (typeof module !== 'undefined') module.exports = UNITS;
