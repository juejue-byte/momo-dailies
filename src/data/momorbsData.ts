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
    label: 'Pack 1 · Cozy Classics',
    subtitle: 'Sweet expressions, Ghibli vs. Shonen, song openers & shared numbers.',
    puzzles: [
      {
        id: 'd1-p1',
        color: 'orange',
        type: 'in-other-words',
        title: 'In Other Words',
        edition: 'I',
        description: 'Complete these love, hangout, and movie-night phrases from their initials.',
        tags: ['Phrases', 'Couple Vibes'],
        example: { initials: 'L. A. F. S.', answer: 'love at first sight' },
        inOtherWordsItems: [
          {
            id: 'i1',
            clue: 'Falling asleep mid-movie on the couch counts as...',
            initials: 'Q. T. T.',
            answer: 'quality time together',
            acceptedAnswers: ['quality time together'],
            note: 'Even when someone claims they were "just resting their eyes."',
          },
          {
            id: 'i2',
            clue: 'When a favorite song comes on in the car',
            initials: 'T. U. T. V.',
            answer: 'turn up the volume',
            acceptedAnswers: ['turn up the volume'],
            note: 'Car concert mode activates instantly.',
          },
          {
            id: 'i3',
            clue: 'Ordering appetizers, main, AND dessert anyway',
            initials: 'E. B. T. S.',
            answer: 'eyes bigger than stomach',
            acceptedAnswers: ['eyes bigger than stomach', 'eyes are bigger than stomach'],
            note: 'Leftovers for tomorrow count as meal prep.',
          },
          {
            id: 'i4',
            clue: 'Knowing exactly what the other person is thinking',
            initials: 'O. T. S. W.',
            answer: 'on the same wavelength',
            acceptedAnswers: ['on the same wavelength', 'same wavelength'],
            note: 'Usually happens right before both people suggest ramen.',
          },
          {
            id: 'i5',
            clue: 'Saying "one more episode" at 1:45 AM',
            initials: 'F. L. W.',
            answer: 'famous last words',
            acceptedAnswers: ['famous last words'],
            note: 'Spoiler: it was never just one episode.',
          },
          {
            id: 'i6',
            clue: 'When you two are both stubborn in the cutest way',
            initials: 'T. P. I. A. P.',
            answer: 'two peas in a pod',
            acceptedAnswers: ['two peas in a pod'],
            note: 'Classic Momo & company energy.',
          },
        ],
      },
      {
        id: 'd1-p2',
        color: 'green',
        type: 'binary-sort',
        title: 'Ghibli vs. Shonen',
        description: 'Sort these iconic anime moments, places, and worlds into the right camp.',
        tags: ['Anime', 'Sorting'],
        categories: {
          A: { label: 'Studio Ghibli', emoji: '🌿' },
          B: { label: 'Shonen Classic', emoji: '⚡' },
        },
        binarySortItems: [
          { id: 'b1', label: 'The Catbus', category: 'A', note: 'My Neighbor Totoro (1988) — furry 12-legged transit.' },
          { id: 'b2', label: 'Chunin Exams', category: 'B', note: 'Naruto — Forest of Death & Lee dropping the weights.' },
          { id: 'b3', label: 'Calcifer', category: 'A', note: "Howl's Moving Castle — sassy hearth demon." },
          { id: 'b4', label: 'Soul Society', category: 'B', note: 'Bleach — home of the Thirteen Court Guard Squads.' },
          { id: 'b5', label: 'No-Face (Kaonashi)', category: 'A', note: 'Spirited Away — silent bathhouse spirit.' },
          { id: 'b6', label: 'The Grand Line', category: 'B', note: 'One Piece — the ocean hiding the ultimate treasure.' },
          { id: 'b7', label: 'Kiki’s Delivery Service', category: 'A', note: 'Written & directed by Hayao Miyazaki (1989).' },
          { id: 'b8', label: 'Hunter Exam', category: 'B', note: 'Hunter x Hunter — where Gon meets Killua, Kurapika & Leorio.' },
          { id: 'b9', label: 'Bathhouse of Yubaba', category: 'A', note: 'Spirited Away — where Chihiro becomes Sen.' },
          { id: 'b10', label: 'Domain Expansion', category: 'B', note: 'Jujutsu Kaisen — peak sorcerer flex.' },
        ],
      },
      {
        id: 'd1-p3',
        color: 'blue',
        type: 'pair-match',
        title: 'Opening Lines',
        description: 'Match each hit song to the lyric that immediately gives it away.',
        tags: ['Music', 'Lyrics'],
        relationHeader: ['Song', 'opens with', 'Lyric Hook'],
        pairMatchItems: [
          { id: 'm1', left: 'Blinding Lights', leftSub: 'The Weeknd', right: 'I’ve been tryna call', note: '2019 synthwave juggernaut.' },
          { id: 'm2', left: 'Pink + White', leftSub: 'Frank Ocean', right: 'That’s the way everyday goes', note: 'Standout track off Blonde (2016).' },
          { id: 'm3', left: 'Cruel Summer', leftSub: 'Taylor Swift', right: 'Fever dream high in the quiet', note: 'From Lover (2019), iconic bridge.' },
          { id: 'm4', left: 'Do I Wanna Know?', leftSub: 'Arctic Monkeys', right: 'Have you got color in your cheeks?', note: 'That unmistakable opening guitar riff.' },
          { id: 'm5', left: 'Kill Bill', leftSub: 'SZA', right: 'I’m still a fan even though I was salty', note: 'From SOS (2022), named after Tarantino’s film.' },
          { id: 'm6', left: 'Dreams', leftSub: 'Fleetwood Mac', right: 'Now here you go again', note: 'Rumours (1977) timeless classic.' },
        ],
      },
      {
        id: 'd1-p4',
        color: 'purple',
        type: 'shared-values',
        title: 'Shared Values',
        edition: 'I',
        description: 'Match each pair of pop-culture and trivia clues that share the exact same number.',
        tags: ['Trivia', 'Numbers'],
        relationHeader: ['Clue A', '=', 'Clue B'],
        sharedValueItems: [
          { id: 's1', valueLabel: '3', topClue: 'Members of Team 7 (Naruto, Sasuke, Sakura)', bottomClue: 'Primary colors on an orb bar if one is locked', note: 'Classic trio count: Team 7’s core genin & the iconic 3-count!' },
          { id: 's2', valueLabel: '7', topClue: 'Dragon Balls needed to summon Shenron', bottomClue: 'Prompts in one Makayllion ocean dive', note: 'Lucky 7 — Shenron wishes & seven deep-cut prompts.' },
          { id: 's3', valueLabel: '4', topClue: 'Daily puzzles on Momorbs', bottomClue: 'Nations in Avatar: The Last Airbender', note: 'Orange/Green/Blue/Purple meets Water/Earth/Fire/Air.' },
          { id: 's4', valueLabel: '12', topClue: 'Months in a full year of streaks', bottomClue: 'Hours on a standard vinyl-style clock face', note: 'Also the max number of orbs you can earn in a day!' },
          { id: 's5', valueLabel: '9', topClue: 'Members of the Straw Hat crew before Jinbe', bottomClue: 'Squares in a mini 3x3 tic-tac-toe board', note: 'Nine iconic squares (and early Straw Hat crew count).' },
          { id: 's6', valueLabel: '25', topClue: 'Seconds on a Makayllion radar timer', bottomClue: 'Silver anniversary milestone years', note: 'Tick, tick, dive!' },
        ],
      },
    ],
  },
  {
    id: 'momorbs-day-2',
    label: 'Pack 2 · Date Night & Media',
    subtitle: 'Cozy night in vs. going out, movie props, & anime soundtrack clues.',
    puzzles: [
      {
        id: 'd2-p1',
        color: 'orange',
        type: 'in-other-words',
        title: 'In Other Words',
        edition: 'II',
        description: 'Decode these date-night, food, and binge-watch expressions.',
        tags: ['Date Night', 'Phrases'],
        example: { initials: 'D. A. M.', answer: 'dinner and movie' },
        inOtherWordsItems: [
          { id: 'd2i1', clue: 'Starting a new show together without cheating ahead', initials: 'N. S. A.', answer: 'no skipping ahead', acceptedAnswers: ['no skipping ahead'], note: 'Sacred relationship law #1.' },
          { id: 'd2i2', clue: 'Stealing bites off your partner’s plate', initials: 'W. M. I. Y.', answer: 'whats mine is yours', acceptedAnswers: ['whats mine is yours', 'what is mine is yours'], note: 'Especially true for french fries.' },
          { id: 'd2i3', clue: 'Best feeling after a long week', initials: 'N. I. T. W.', answer: 'nothing in the world', acceptedAnswers: ['nothing in the world'], note: 'Beats every fancy plan.' },
          { id: 'd2i4', clue: 'Late-night drive with zero destination', initials: 'S. R. D.', answer: 'scenic route drive', acceptedAnswers: ['scenic route drive'], note: 'Windows cracked, playlist rolling.' },
          { id: 'd2i5', clue: 'When a random café turns out amazing', initials: 'H. G. F.', answer: 'hidden gem find', acceptedAnswers: ['hidden gem find'], note: 'Immediately starred on the map.' },
          { id: 'd2i6', clue: 'Sharing the exact same favorite snack', initials: 'G. M. T. A.', answer: 'great minds think alike', acceptedAnswers: ['great minds think alike'], note: 'Matcha + spicy chips supremacy.' },
        ],
      },
      {
        id: 'd2-p2',
        color: 'green',
        type: 'binary-sort',
        title: 'Cozy Night In vs. Night Out',
        description: 'Sort these classic couple date ideas into the right vibe.',
        tags: ['Couple', 'Vibes'],
        categories: {
          A: { label: 'Cozy Night In', emoji: '🛋️' },
          B: { label: 'Fun Night Out', emoji: '✨' },
        },
        binarySortItems: [
          { id: 'd2b1', label: 'Blanket fort + Ghibli marathon', category: 'A', note: 'Peak pajama comfort.' },
          { id: 'd2b2', label: 'Late-night arcade claw machines', category: 'B', note: 'Spending $20 to win a $3 plushie.' },
          { id: 'd2b3', label: 'Homemade ramen tasting', category: 'A', note: 'Bonus points for soft-boiled eggs.' },
          { id: 'd2b4', label: 'Night market street food crawl', category: 'B', note: 'Try one of everything.' },
          { id: 'd2b5', label: 'Painting / LEGO set on the floor', category: 'A', note: 'Lo-fi beats mandatory.' },
          { id: 'd2b6', label: 'Bowling with overly dramatic celebrations', category: 'B', note: 'Gutter balls still deserve high-fives.' },
          { id: 'd2b7', label: 'Mario Kart tournament in hoodies', category: 'A', note: 'Blue shells test any bond.' },
          { id: 'd2b8', label: 'Mini golf + boba afterwards', category: 'B', note: 'Undefeated classic combo.' },
        ],
      },
      {
        id: 'd2-p3',
        color: 'blue',
        type: 'pair-match',
        title: 'Iconic Props',
        description: 'Match each beloved movie or show to the object you recognize in 0.5 seconds.',
        tags: ['Movies', 'Anime'],
        relationHeader: ['Series / Film', 'features', 'Signature Item'],
        pairMatchItems: [
          { id: 'd2m1', left: 'Your Name', right: 'Red braided cord (Kumihimo)', note: 'Ties Mitsuha & Taki across time.' },
          { id: 'd2m2', left: 'Spider-Verse', right: 'Spray-painted Jordan 1s & graffiti', note: 'Miles Morales makes the suit his own.' },
          { id: 'd2m3', left: 'Attack on Titan', right: 'Red knitted scarf', note: 'Mikasa’s most treasured keepsake.' },
          { id: 'd2m4', left: 'Avatar: TLA', right: 'Blue flying bison arrow', note: 'Appa, yip yip!' },
          { id: 'd2m5', left: 'Death Note', right: 'Black notebook & crisp red apple', note: 'Ryuk refuses to go hungry.' },
          { id: 'd2m6', left: 'One Piece', right: 'Straw hat with a red ribbon', note: 'Passed down from Shanks to Luffy.' },
        ],
      },
      {
        id: 'd2-p4',
        color: 'purple',
        type: 'shared-values',
        title: 'Shared Values',
        edition: 'II',
        description: 'Pair two clues that secretly share the same number.',
        tags: ['Pop Culture', 'Numbers'],
        relationHeader: ['Clue A', '=', 'Clue B'],
        sharedValueItems: [
          { id: 'd2s1', valueLabel: '2', topClue: 'Players needed for the best co-op run', bottomClue: 'Sides on a classic Muzztune vinyl record', note: 'Side A & Side B — just like you two.' },
          { id: 'd2s2', valueLabel: '30', topClue: 'Seconds in a standard iTunes song clip', bottomClue: 'Days in April, June, September & November', note: 'Half a minute of melody.' },
          { id: 'd2s3', valueLabel: '10', topClue: 'Points for a Plankton answer in Makayllion', bottomClue: 'Fingers on two hands holding boba', note: 'Shallowest dive still sinks 100m.' },
          { id: 'd2s4', valueLabel: '100', topClue: 'Top score for a One in a Makayllion gem', bottomClue: 'Mob’s explosion percentage meter', note: 'Mob Psycho 100 vibes!' },
          { id: 'd2s5', valueLabel: '5', topClue: 'Members of the Forger household if you count Bond + Frankie?', bottomClue: 'Letters in "M-U-Z-Z-Y"', note: 'M-U-Z-Z-Y = 5 letters!' },
          { id: 'd2s6', valueLabel: '6', topClue: 'Orbs needed to win the day on Momorbs', bottomClue: 'Strings on a standard acoustic guitar', note: 'Collect 6 orbs to light up the trophy.' },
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
