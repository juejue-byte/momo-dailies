import type { Route } from '../utils/router';

export interface DleItem {
  id: string;
  name: string;
  category: string;
  desc: string;
  url?: string;
  internalRoute?: Route;
  isCustom?: boolean;
  isNew?: boolean;
}

export interface DleCategoryDef {
  id: string;
  label: string;
  hue: number | null; // null = rainbow gradient or neutral gray
  neutral?: boolean;
  rainbow?: boolean;
}

export const DLE_CATEGORIES: DleCategoryDef[] = [
  { id: 'Custom', label: 'Our Custom Dles', hue: null, rainbow: true },
  { id: 'Trivia', label: 'Trivia', hue: 264 },
  { id: 'Estimation', label: 'Estimation', hue: 48 },
  { id: 'Music', label: 'Music', hue: 168 },
  { id: 'Movies/TV', label: 'Movies/TV', hue: 144 },
  { id: 'Food', label: 'Food', hue: 72 },
  { id: 'Geography', label: 'Geography', hue: 96 },
  { id: 'Words', label: 'Words', hue: 336 },
  { id: 'Shapes/Patterns', label: 'Shapes/Patterns', hue: 216 },
  { id: 'Novelty', label: 'Novelty', hue: 184 },
  { id: 'Miscellaneous', label: 'Miscellaneous', hue: null, neutral: true },
];

export const ALL_DLES: DleItem[] = [
  // Our 4 custom games made for Momo
  {
    id: 'momorbs',
    name: 'Daily Momorbs',
    category: 'Custom',
    desc: 'Collect 6 orbs across four daily trivia puzzles made for Momo.',
    internalRoute: '/momorbs',
    isCustom: true,
  },
  {
    id: 'muzztune',
    name: 'Muzztune',
    category: 'Custom',
    desc: 'Music crossword puzzle with audio previews and a pixel vinyl center.',
    internalRoute: '/muzztune',
    isCustom: true,
  },
  // Hidden for now — uncomment to bring back anytime
  // {
  //   id: 'makayllion',
  //   name: 'Makayllion',
  //   category: 'Custom',
  //   desc: 'OpenKrillion-powered ocean dive with JoJo, Naruto, Soul Eater & romance anime prompts.',
  //   internalRoute: '/makayllion',
  //   isCustom: true,
  // },
  // {
  //   id: 'momoguessr',
  //   name: 'MomoGuessr',
  //   category: 'Custom',
  //   desc: 'Daily anime guessing hub with real screenshots from your 10 watched shows.',
  //   internalRoute: '/momoguessr',
  //   isCustom: true,
  // },

  // User's exact 28 favorite games from dles.aukspot.com screenshot
  {
    id: 'scrandle',
    name: 'Scrandle',
    category: 'Food',
    desc: 'Guess which scran (stadium food) is more popular based on their pictures and prices.',
    url: 'https://scrandle.com',
  },
  {
    id: 'daily-orbs',
    name: 'Daily Orbs',
    category: 'Trivia',
    desc: 'Try to get 6 orbs across four daily trivia puzzles.',
    url: 'https://dailyorbs.com',
  },
  {
    id: 'daily-dozen-trivia',
    name: 'Daily Dozen Trivia',
    category: 'Trivia',
    desc: 'Answer 9 trivia questions from various categories.',
    url: 'https://dailydozentrivia.com',
  },
  {
    id: 'framed',
    name: 'Framed',
    category: 'Movies/TV',
    desc: 'Guess the movie from 6 frames.',
    url: 'https://framed.wtf',
  },
  {
    id: 'catfishing',
    name: 'Catfishing',
    category: 'Trivia',
    desc: 'Guess the Wikipedia article by its categories. 10 rounds per day.',
    url: 'https://catfishing.net',
  },
  {
    id: 'bandle',
    name: 'Bandle',
    category: 'Music',
    desc: 'Guess the song, one instrument at a time (sort of).',
    url: 'https://bandle.app',
  },
  {
    id: 'crosstune',
    name: 'Crosstune',
    category: 'Music',
    desc: 'A music crossword puzzle where the clues include song audio.',
    url: 'https://crosstune.io',
  },
  {
    id: 'maptap',
    name: 'MapTap',
    category: 'Geography',
    desc: 'Click as close as you can to the given world cities, 5 rounds per day.',
    url: 'https://maptap.gg',
  },
  {
    id: 'whereabouts',
    name: 'Whereabouts?',
    category: 'Geography',
    desc: 'Five points are scattered across the world map, guess the countries they are located in.',
    url: 'https://whereabouts.earth/daily/',
  },
  {
    id: 'aniguessr',
    name: 'AniGuessr',
    category: 'Movies/TV',
    desc: 'A collection of daily games related to Anime, or Japanese animation.',
    url: 'https://aniguessr.com',
  },
  {
    id: 'animdle',
    name: 'Animdle',
    category: 'Movies/TV',
    desc: 'Guess the anime opening or ending with a video clue that gets less blurry with each guess.',
    url: 'https://animdle.com',
  },
  {
    id: 'krillion',
    name: 'Krillion',
    category: 'Trivia',
    desc: 'Dive as deep as you can by giving rare answers to each trivia question.',
    url: 'https://krillion.io',
  },
  {
    id: 'costcodle',
    name: 'Costcodle',
    category: 'Estimation',
    desc: 'Guess the price of the given Costco item.',
    url: 'https://costcodle.com',
  },
  {
    id: 'thrice',
    name: 'Thrice',
    category: 'Trivia',
    desc: "Answer today's 5 trivia questions, each from a different category.",
    url: 'https://thrice.geekswhodrink.com',
  },
  {
    id: 'bibdle',
    name: 'Bibdle',
    category: 'Miscellaneous',
    desc: 'Guess the bible book that the verse is from.',
    url: 'https://bibdle.com',
  },
  {
    id: 'angle',
    name: 'Angle',
    category: 'Estimation',
    desc: 'Guess the angle in 4 guesses or less.',
    url: 'https://angle.wtf',
  },
  {
    id: 'tower-of-questions',
    name: 'Tower of Questions',
    category: 'Trivia',
    desc: 'Ascend the tower of questions without getting any answers wrong. Use your relics if you need them!',
    url: 'https://towerofquestions.com',
  },
  {
    id: 'petguessr',
    name: 'PetGuessr',
    category: 'Novelty',
    desc: 'Pick the adoptable pet that has the name provided, 10 rounds daily.',
    url: 'https://petguessr.com',
  },
  {
    id: 'more-less',
    name: 'More/Less',
    category: 'Estimation',
    desc: 'Guess which option has more, 5 categories, 5 rounds each. (25 rounds total)',
    url: 'https://lessgames.com/moreless',
  },
  {
    id: 'sound-of-sliver',
    name: 'Sound of Sliver',
    category: 'Music',
    desc: "Match each song's audio snippet with its title and artist.",
    url: 'https://soundofsliver.com',
  },
  {
    id: 'year-to-beat',
    name: 'Year To Beat',
    category: 'Music',
    desc: 'Guess the year each music video came out, 5 rounds daily.',
    url: 'https://yeartobeat.com',
  },
  {
    id: 'factual',
    name: 'Factual',
    category: 'Estimation',
    desc: 'Guess where the last item goes on each of the 6 charts! Score points based on how close you were.',
    url: 'https://playfactual.com',
  },
  {
    id: 'narutodle',
    name: 'Narutodle',
    category: 'Movies/TV',
    desc: 'A collection of daily games where you guess characters from Naruto.',
    url: 'https://narutodle.net',
  },
  {
    id: 'music-timeliner',
    name: 'Music Timeliner',
    category: 'Music',
    desc: 'Place each song on the timeline based on its audio preview.',
    url: 'https://musictimeliner.com',
  },
  {
    id: 'movie-timeliner',
    name: 'Movie Timeliner',
    category: 'Movies/TV',
    desc: 'Place the movies in chronological order, one by one.',
    url: 'https://movietimeliner.com',
  },
  {
    id: 'language-tree',
    name: 'Language Tree',
    category: 'Words',
    desc: "Guess today's language by finding its place in the Language Tree.",
    url: 'https://languagetree.app',
  },
  {
    id: 'ordeno',
    name: 'Ordeno',
    category: 'Trivia',
    desc: 'Put the items in order, one by one. Every day is a new category.',
    url: 'https://ordeno.ws/en/daily',
    isNew: true,
  },
  {
    id: 'daily-salami',
    name: 'Daily Salami',
    category: 'Shapes/Patterns',
    desc: 'Figure out what the 3D object is based on its 2D slice.',
    url: 'https://dailysalami.com',
  },
];

export const DEFAULT_FAVORITES_ORDER: string[] = [
  'momorbs',
  'muzztune',
  // 'makayllion',
  // 'momoguessr',
  'scrandle',
  'daily-orbs',
  'daily-dozen-trivia',
  'framed',
  'catfishing',
  'bandle',
  'crosstune',
  'maptap',
  'whereabouts',
  'aniguessr',
  'animdle',
  'krillion',
  'costcodle',
  'thrice',
  'bibdle',
  'angle',
  'tower-of-questions',
  'petguessr',
  'more-less',
  'sound-of-sliver',
  'year-to-beat',
  'factual',
  'narutodle',
  'music-timeliner',
  'movie-timeliner',
  'language-tree',
  'ordeno',
  'daily-salami',
];

export function getDleById(id: string): DleItem | undefined {
  return ALL_DLES.find((d) => d.id === id);
}
