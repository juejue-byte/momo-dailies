export type MomorbsPuzzleColor = 'orange' | 'green' | 'blue' | 'purple';

export type MomorbsPuzzleType =
  | 'in-other-words'
  | 'binary-sort'
  | 'pair-match'
  | 'shared-values';

export interface InOtherWordsItem {
  id: string;
  clue: string;
  initials: string;
  answer: string;
  acceptedAnswers: string[];
  note: string;
}

export interface BinarySortItem {
  id: string;
  label: string;
  category: 'A' | 'B';
  note: string;
}

export interface PairMatchItem {
  id: string;
  left: string;
  leftSub?: string;
  right: string;
  note: string;
}

export interface SharedValueItem {
  id: string;
  valueLabel: string;
  topClue: string;
  bottomClue: string;
  note: string;
}

export interface MomorbsPuzzle {
  id: string;
  color: MomorbsPuzzleColor;
  type: MomorbsPuzzleType;
  title: string;
  edition?: string;
  description: string;
  tags: string[];
  example?: { initials: string; answer: string };
  relationHeader?: [string, string, string];
  categories?: {
    A: { label: string; emoji: string };
    B: { label: string; emoji: string };
  };
  inOtherWordsItems?: InOtherWordsItem[];
  binarySortItems?: BinarySortItem[];
  pairMatchItems?: PairMatchItem[];
  sharedValueItems?: SharedValueItem[];
}

export interface MomorbsDayPack {
  id: string;
  label: string;
  subtitle: string;
  puzzles: [MomorbsPuzzle, MomorbsPuzzle, MomorbsPuzzle, MomorbsPuzzle];
}

export const MOMORBS_COLORS: Record<
  MomorbsPuzzleColor,
  { hex: string; softBg: string; softBorder: string; text: string; name: string }
> = {
  orange: {
    hex: '#f97316',
    softBg: '#fff7ed',
    softBorder: '#fdba74',
    text: '#c2410c',
    name: 'Orange',
  },
  green: {
    hex: '#22c55e',
    softBg: '#f0fdf4',
    softBorder: '#86efac',
    text: '#15803d',
    name: 'Green',
  },
  blue: {
    hex: '#3b82f6',
    softBg: '#eff6ff',
    softBorder: '#93c5fd',
    text: '#1d4ed8',
    name: 'Blue',
  },
  purple: {
    hex: '#a855f7',
    softBg: '#faf5ff',
    softBorder: '#d8b4fe',
    text: '#7e22ce',
    name: 'Purple',
  },
};

export const MOMORBS_PACKS: MomorbsDayPack[] = [
  {
    id: 'momorbs-day-1',
    label: 'Pack 1 · Momo & Meow',
    subtitle: 'Inside habits, Momo vs. Meow, your watchlist & meaningful numbers.',
    puzzles: [
      {
        id: 'd1-p1',
        color: 'orange',
        type: 'in-other-words',
        title: 'In Other Words',
        edition: 'I',
        description: 'Complete these Momo & Meow phrases from their initials.',
        tags: ['Momo & Meow', 'Phrases'],
        example: { initials: 'L. A. F. S.', answer: 'love at first sight' },
        inOtherWordsItems: [
          {
            id: 'i1',
            clue: 'What Momo inevitably does ten minutes after pressing play',
            initials: 'F. A. D. M.',
            answer: 'falls asleep during movies',
            acceptedAnswers: ['falls asleep during movies', 'fall asleep during movies', 'falling asleep during movies'],
            note: 'Claims she was "just resting her eyes."',
          },
          {
            id: 'i2',
            clue: 'Momo Standard Time, every single outing',
            initials: 'A. R. L.',
            answer: 'always running late',
            acceptedAnswers: ['always running late', 'always really late'],
            note: 'Meanwhile Meow is already waiting by the door.',
          },
          {
            id: 'i3',
            clue: 'Meow’s elite three-part comfort food order',
            initials: 'P. A. B. F.',
            answer: 'pizza and burger fry',
            acceptedAnswers: ['pizza and burger fry', 'pizza and burger fries', 'pizza burger fry', 'pizza burger fries'],
            note: 'Simple, reliable, undefeated.',
          },
          {
            id: 'i4',
            clue: 'Momo’s undisputed title on the controller',
            initials: 'S. F. C.',
            answer: 'street fighter champ',
            acceptedAnswers: ['street fighter champ', 'street fighter champion'],
            note: "Chun-Li keeps handing Zangief L's.",
          },
          {
            id: 'i5',
            clue: 'Why Momo always borrows Meow’s hoodie & hands',
            initials: 'W. H. C. H.',
            answer: 'warm hands cold hands',
            acceptedAnswers: ['warm hands cold hands', 'warm hand cold hand'],
            note: 'Symbiotic relationship since August 17.',
          },
          {
            id: 'i6',
            clue: 'Peak duo nickname',
            initials: 'M. B.',
            answer: 'meow buns',
            acceptedAnswers: ['meow buns', 'meow bun'],
            note: 'Also accepting Momo, Muzz, Muzzy & buns in spirit.',
          },
        ],
      },
      {
        id: 'd1-p2',
        color: 'green',
        type: 'binary-sort',
        title: 'Momo vs. Meow',
        description: 'Sort these 12 traits, habits, and facts between Momo and Meow.',
        tags: ['Couple', 'Momo vs. Meow'],
        categories: {
          A: { label: 'Momo', emoji: '🌸' },
          B: { label: 'Meow', emoji: '🐾' },
        },
        binarySortItems: [
          { id: 'b1', label: 'Falls asleep during movies', category: 'A', note: 'Guaranteed nap halfway through Act 1.' },
          { id: 'b2', label: 'Actually watches movies', category: 'B', note: 'Stays awake through the credits.' },
          { id: 'b3', label: 'Always cold', category: 'A', note: 'Needs a sweater and Meow’s warm hands on standby.' },
          { id: 'b4', label: 'Warm hands', category: 'B', note: 'Built-in portable hand warmer.' },
          { id: 'b5', label: 'Always late', category: 'A', note: 'Runs on Momo Standard Time.' },
          { id: 'b6', label: 'Punctual', category: 'B', note: 'Ready before the clock even moves.' },
          { id: 'b7', label: 'Smells sweet', category: 'A', note: 'Certified elite scent.' },
          { id: 'b8', label: 'Sweaty buns', category: 'A', note: 'An unforgettable nickname detail.' },
          { id: 'b9', label: 'Stays up later', category: 'A', note: 'Night owl energy.' },
          { id: 'b10', label: 'Loves seafood', category: 'A', note: 'Never turns down good seafood.' },
          { id: 'b11', label: 'Pizza, burgers & fries', category: 'B', note: 'Classic comfort food loyalist.' },
          { id: 'b12', label: 'Better at Street Fighter', category: 'A', note: 'Chun-Li combo menace vs. Meow’s Zangief.' },
        ],
      },
      {
        id: 'd1-p3',
        color: 'blue',
        type: 'pair-match',
        title: 'Our Watchlist',
        description: 'Match each anime you two watched or love to its signature premise.',
        tags: ['Anime', 'Watchlist'],
        relationHeader: ['Anime', 'features', 'Premise / Duo'],
        pairMatchItems: [
          { id: 'm1', left: 'Skip and Loafer', right: 'Mitsumi & Shima in Tokyo high school', note: 'Pure wholesome P.A.WORKS comfort.' },
          { id: 'm2', left: 'Kamisama Kiss', right: 'Nanami & fox yokai Tomoe', note: 'Mikage Shrine rom-com classic.' },
          { id: 'm3', left: 'Skip Beat!', right: 'Kyoko’s showbiz revenge (and Ren!)', note: 'Peak dramatic comedy energy.' },
          { id: 'm4', left: 'Soul Eater', right: 'Maka, Soul & Death City', note: '99 evil souls and 1 witch soul.' },
          { id: 'm5', left: "JoJo's (Parts 1–3)", right: 'Stone Mask, Hamon & Stands', note: 'From Phantom Blood all the way to Cairo.' },
          { id: 'm6', left: 'Fool Night', right: 'Transfloration in a sunless world', note: 'Kasumi Yasuda’s haunting eco-thriller.' },
        ],
      },
      {
        id: 'd1-p4',
        color: 'purple',
        type: 'shared-values',
        title: 'Shared Values',
        edition: 'I',
        description: 'Match each pair of Momo & Meow facts that share the exact same number.',
        tags: ['Numbers', 'Us'],
        relationHeader: ['Clue A', '=', 'Clue B'],
        sharedValueItems: [
          { id: 's1', valueLabel: '8', topClue: 'Month you two started dating (August)', bottomClue: 'Notes in a musical octave (Do to Do)', note: 'August — month #8!' },
          { id: 's2', valueLabel: '17', topClue: 'Day in August you started dating (Aug 17)', bottomClue: 'Syllables in a classic Japanese haiku (5-7-5)', note: 'Happy August 17th!' },
          { id: 's3', valueLabel: '4', topClue: 'Letters in "MOMO", "MEOW", and "BUNS"', bottomClue: 'Daily puzzles in a Momorbs pack', note: 'M-O-M-O, M-E-O-W, B-U-N-S — all 4!' },
          { id: 's4', valueLabel: '5', topClue: 'Letters in "MUZZY" and "BOOBA"', bottomClue: 'Vowels in the English alphabet (A, E, I, O, U)', note: 'M-U-Z-Z-Y and B-O-O-B-A = 5 letters!' },
          { id: 's5', valueLabel: '9', topClue: 'Letters in future kid name "MAKALLUGG"', bottomClue: 'Episodes in JoJo Part 1: Phantom Blood', note: 'M-A-K-A-L-L-U-G-G = 9 letters exact!' },
          { id: 's6', valueLabel: '10', topClue: 'Letters in future kid name "ALLEMAKUGG"', bottomClue: 'Pins knocked down for a bowling strike', note: 'A-L-L-E-M-A-K-U-G-G = 10 letters exact!' },
        ],
      },
    ],
  },
  {
    id: 'momorbs-day-2',
    label: 'Pack 2 · Lore, Dates & Chaos',
    subtitle: 'Chun-Li vs. Zangief, black cat plushies, passenger princess & real birthdays.',
    puzzles: [
      {
        id: 'd2-p1',
        color: 'orange',
        type: 'in-other-words',
        title: 'In Other Words',
        edition: 'II',
        description: 'Decode these Momo & Meow lore phrases from their initials.',
        tags: ['Lore', 'Phrases'],
        example: { initials: 'D. A. M.', answer: 'dinner and movie' },
        inOtherWordsItems: [
          {
            id: 'd2i1',
            clue: 'What Meow says right before drinking all the Coke',
            initials: 'I. N. T.',
            answer: "i'm not thirsty",
            acceptedAnswers: ["i'm not thirsty", 'im not thirsty', 'i am not thirsty'],
            note: 'Famous last words right before grabbing the can.',
          },
          {
            id: 'd2i2',
            clue: 'Meow’s official role whenever Momo is driving',
            initials: 'P. P.',
            answer: 'passenger princess',
            acceptedAnswers: ['passenger princess'],
            note: 'Aux cord & snack duty included.',
          },
          {
            id: 'd2i3',
            clue: 'What Makallugg & Allemakugg originally came from',
            initials: 'B. C. P.',
            answer: 'black cat plushies',
            acceptedAnswers: ['black cat plushies', 'black cat plushie', 'black cat plush'],
            note: 'With tiny baby black cats tucked right inside!',
          },
          {
            id: 'd2i4',
            clue: 'Momo’s signature streaming betrayal',
            initials: 'S. A. S. W. W.',
            answer: 'starts a show without waiting',
            acceptedAnswers: ['starts a show without waiting', 'start a show without waiting', 'starting a show without waiting'],
            note: 'Watchlist trust issues.',
          },
          {
            id: 'd2i5',
            clue: 'How Momo & Meow stack up standing side by side',
            initials: 'T. S. H.',
            answer: 'the same height',
            acceptedAnswers: ['the same height', 'same height'],
            note: 'Exact eye-level synergy.',
          },
          {
            id: 'd2i6',
            clue: 'The iconic Street Fighter rivalry in this household',
            initials: 'C. L. V. Z.',
            answer: 'chun li vs zangief',
            acceptedAnswers: ['chun li vs zangief', 'chun-li vs zangief', 'chunli vs zangief', 'chun li versus zangief', 'chun-li versus zangief'],
            note: 'Speed vs. Spinning Piledriver dreams.',
          },
        ],
      },
      {
        id: 'd2-p2',
        color: 'green',
        type: 'binary-sort',
        title: "Who's More Likely To...?",
        description: 'Sort these 10 real-life habits and facts between Momo and Meow.',
        tags: ['Couple', 'Momo vs. Meow'],
        categories: {
          A: { label: 'Momo', emoji: '🌸' },
          B: { label: 'Meow', emoji: '🐾' },
        },
        binarySortItems: [
          { id: 'd2b1', label: 'Cry at a movie or anime', category: 'B', note: 'Actually stays awake long enough to feel the emotions.' },
          { id: 'd2b2', label: 'Drive the car', category: 'A', note: 'Licensed chauffeur of the relationship.' },
          { id: 'd2b3', label: 'Be the passenger princess', category: 'B', note: 'Living the good life in the right seat.' },
          { id: 'd2b4', label: 'Start a show without waiting', category: 'A', note: 'Couldn’t resist pressing play.' },
          { id: 'd2b5', label: 'Lose phone, keys, or wallet', category: 'A', note: 'Daily scavenger hunt specialist.' },
          { id: 'd2b6', label: 'Say "I\'m not thirsty" then drink the Coke', category: 'B', note: 'Every single time.' },
          { id: 'd2b7', label: 'Main Chun-Li in Street Fighter', category: 'A', note: 'Lightning kicks and zero mercy.' },
          { id: 'd2b8', label: 'Main Zangief in Street Fighter', category: 'B', note: 'Still praying for one clean command grab.' },
          { id: 'd2b9', label: 'Born in August (2005)', category: 'A', note: 'August 3, 2005!' },
          { id: 'd2b10', label: 'Born in January (2003)', category: 'B', note: 'January 17, 2003!' },
        ],
      },
      {
        id: 'd2-p3',
        color: 'blue',
        type: 'pair-match',
        title: 'Match the Lore',
        description: 'Pair each piece of Momo & Meow lore to its real story.',
        tags: ['Lore', 'Couple'],
        relationHeader: ['Couple Lore', 'is', 'The Story'],
        pairMatchItems: [
          { id: 'd2m1', left: 'Makallugg & Allemakugg', right: 'Black cat plushies with baby cats inside', note: 'Iconic plushie gift origin story.' },
          { id: 'd2m2', left: 'Momo’s Street Fighter main', right: 'Chun-Li', note: 'Fast legs, undefeated household record.' },
          { id: 'd2m3', left: 'Meow’s Street Fighter main', right: 'Zangief', note: 'Pure grappler heart.' },
          { id: 'd2m4', left: 'Meow’s sneaky drink move', right: '"I’m not thirsty" → drinks the Coke', note: 'Classic heist.' },
          { id: 'd2m5', left: 'Road-trip seating chart', right: 'Momo drives, Meow is passenger princess', note: 'Peak team dynamic.' },
          { id: 'd2m6', left: 'August 17, 2025', right: 'Day you two started dating', note: 'First anniversary celebrated in August 2026!' },
        ],
      },
      {
        id: 'd2-p4',
        color: 'purple',
        type: 'shared-values',
        title: 'Shared Values',
        edition: 'II',
        description: 'Pair each set of real Momo & Meow clues that share the exact same number.',
        tags: ['Numbers', 'Birthdays'],
        relationHeader: ['Clue A', '=', 'Clue B'],
        sharedValueItems: [
          { id: 'd2s1', valueLabel: '17', topClue: 'Day of January Meow was born (Jan 17)', bottomClue: 'Day of August you started dating (Aug 17)', note: 'Lucky 17 runs this relationship.' },
          { id: 'd2s2', valueLabel: '8', topClue: 'Month Momo was born (August)', bottomClue: 'Month you two started dating (August)', note: 'August is officially the best month.' },
          { id: 'd2s3', valueLabel: '3', topClue: 'Day of August Momo was born (Aug 3)', bottomClue: "JoJo parts you've watched together (Parts 1–3)", note: 'Aug 3 + Phantom Blood, Battle Tendency & Stardust Crusaders!' },
          { id: 'd2s4', valueLabel: '2', topClue: 'Year difference between 2003 and 2005', bottomClue: 'Custom games live on the Hub (Momorbs & Muzztune)', note: 'Two years apart, two custom games live!' },
          { id: 'd2s5', valueLabel: '0', topClue: 'Height difference between Momo & Meow (inches)', bottomClue: 'Mercy Chun-Li shows Zangief in Street Fighter', note: 'Exact same height — zero mercy in SF.' },
          { id: 'd2s6', valueLabel: '1', topClue: 'Month Meow was born (January)', bottomClue: 'Anniversaries celebrated as of August 2026', note: 'Year 1 down, many more to go!' },
        ],
      },
    ],
  },
  {
    id: 'momorbs-day-3',
    label: 'Pack 3 · Music & Throwbacks',
    subtitle: 'Throwback vs. modern hits, artists to albums, and fun trivia pairs.',
    puzzles: [
      {
        id: 'd3-p1',
        color: 'orange',
        type: 'in-other-words',
        title: 'In Other Words',
        edition: 'III',
        description: 'Complete these music and nostalgia idioms from their initials.',
        tags: ['Music', 'Words'],
        example: { initials: 'S. I. M. H.', answer: 'stuck in my head' },
        inOtherWordsItems: [
          { id: 'd3i1', clue: 'Putting one favorite song on loop for three hours', initials: 'O. R. A. D.', answer: 'on repeat all day', acceptedAnswers: ['on repeat all day'], note: 'Zero regrets when it’s a banger.' },
          { id: 'd3i2', clue: 'An album where every single track hits', initials: 'N. S. A.', answer: 'no skip album', acceptedAnswers: ['no skip album', 'no skips album'], note: 'Rare and elite status.' },
          { id: 'd3i3', clue: 'Knowing every single lyric at karaoke', initials: 'B. H. A. S.', answer: 'by heart and soul', acceptedAnswers: ['by heart and soul'], note: 'Microphone drop guaranteed.' },
          { id: 'd3i4', clue: 'A quiet track made for 2 AM drives', initials: 'L. N. V.', answer: 'late night vibes', acceptedAnswers: ['late night vibes'], note: 'City lights + bass line.' },
          { id: 'd3i5', clue: 'The best part of a concert when everyone sings', initials: 'C. S. A.', answer: 'crowd sing along', acceptedAnswers: ['crowd sing along', 'crowd singalong'], note: 'Instant goosebumps.' },
          { id: 'd3i6', clue: 'When a track transports you straight back in time', initials: 'T. D. M. L.', answer: 'trip down memory lane', acceptedAnswers: ['trip down memory lane'], note: 'Nostalgia hits fast.' },
        ],
      },
      {
        id: 'd3-p2',
        color: 'green',
        type: 'binary-sort',
        title: 'Throwback vs. Modern Era',
        description: 'Did these iconic albums drop before 2015, or from 2015 onward?',
        tags: ['Music', 'Eras'],
        categories: {
          A: { label: 'Pre-2015', emoji: '📼' },
          B: { label: '2015 or Newer', emoji: '🎧' },
        },
        binarySortItems: [
          { id: 'd3b1', label: 'Rumours — Fleetwood Mac', category: 'A', note: '1977 masterpiece.' },
          { id: 'd3b2', label: 'Blonde — Frank Ocean', category: 'B', note: 'Released August 2016.' },
          { id: 'd3b3', label: 'Discovery — Daft Punk', category: 'A', note: '2001 electronic classic.' },
          { id: 'd3b4', label: 'After Hours — The Weeknd', category: 'B', note: '2020 synth-pop era.' },
          { id: 'd3b5', label: 'AM — Arctic Monkeys', category: 'A', note: 'September 2013.' },
          { id: 'd3b6', label: 'SOS — SZA', category: 'B', note: 'December 2022.' },
          { id: 'd3b7', label: 'Channel Orange — Frank Ocean', category: 'A', note: 'July 2012.' },
          { id: 'd3b8', label: 'Currents — Tame Impala', category: 'B', note: 'July 2015.' },
        ],
      },
      {
        id: 'd3-p3',
        color: 'blue',
        type: 'pair-match',
        title: 'Artist ↔ Signature Album',
        description: 'Connect each artist to the album that defines one of their eras.',
        tags: ['Albums', 'Music'],
        relationHeader: ['Artist', 'released', 'Album'],
        pairMatchItems: [
          { id: 'd3m1', left: 'Billie Eilish', right: 'HIT ME HARD AND SOFT', note: 'Released May 2024.' },
          { id: 'd3m2', left: 'Tame Impala', right: 'Currents', note: 'Iconic purple & silver marble cover.' },
          { id: 'd3m3', left: 'Tyler, The Creator', right: 'IGOR', note: 'Pink suit & 2019 Grammy win.' },
          { id: 'd3m4', left: 'Clairo', right: 'Sling', note: 'Warm bedroom-folk evolution (2021).' },
          { id: 'd3m5', left: 'Kendrick Lamar', right: 'good kid, m.A.A.d city', note: 'A short film by Kendrick Lamar (2012).' },
          { id: 'd3m6', left: 'Bruno Mars', right: '24K Magic', note: 'Pure funk throwback energy (2016).' },
        ],
      },
      {
        id: 'd3-p4',
        color: 'purple',
        type: 'shared-values',
        title: 'Shared Values',
        edition: 'III',
        description: 'Match each pair of facts with the same number hiding behind them.',
        tags: ['Music', 'Numbers'],
        relationHeader: ['Clue A', '=', 'Clue B'],
        sharedValueItems: [
          { id: 'd3s1', valueLabel: '33', topClue: 'RPM printed on the Muzztune vinyl label', bottomClue: 'Closest whole RPM for a classic LP (33⅓)', note: 'Classic album playback speed!' },
          { id: 'd3s2', valueLabel: '8', topClue: 'Letters in "M-U-Z-Z-T-U-N-E"', bottomClue: 'Notes in one complete musical octave', note: 'Do to Do = 8 notes.' },
          { id: 'd3s3', valueLabel: '4', topClue: 'Beat count in standard 4/4 pop songs', bottomClue: 'Default hearts? No — number of Momo’s Dailies games!', note: 'Momorbs, Muzztune, Makayllion, MomoGuessr.' },
          { id: 'd3s4', valueLabel: '1', topClue: 'Track number of a bold album opener', bottomClue: 'Number of hearts lost per wrong Momorbs guess', note: 'Make each guess count!' },
          { id: 'd3s5', valueLabel: '3', topClue: 'Rounds in MomoGuessr visual & opening modes', bottomClue: 'Hearts per Momorbs puzzle', note: 'Three chances to shine.' },
          { id: 'd3s6', valueLabel: '24', topClue: 'Hours before daily reset countdown completes', bottomClue: 'Karat number in Bruno Mars’ "24K Magic"', note: 'Shine bright all day long!' },
        ],
      },
    ],
  },
];
