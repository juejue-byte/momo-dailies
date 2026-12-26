export interface MediaCharacter {
  name: string;
  aliases?: string[];
  imageUrl: string;
}

export interface MediaEntry {
  id: string;
  title: string;
  altTitles?: string[];
  year: number;
  studio: string;
  source: string;
  score: number;
  genres: string[];
  tags: string[];
  palette: [string, string, string];
  coverImage: string;
  bannerImage?: string;
  screenshots: [string, string, string];
  characters: [MediaCharacter, MediaCharacter, MediaCharacter];
  visualClues: [string, string, string];
  iconicQuote: string;
  synopsis: string;
  opTitle: string;
  opArtist: string;
  opQuery: string;
}

export const MEDIA_DB: MediaEntry[] = [
  {
    id: 'jojo-part-1',
    title: "JoJo's Bizarre Adventure — Part 1: Phantom Blood",
    altTitles: ['JoJo Part 1', 'Phantom Blood', 'JoJo Phantom Blood', 'JoJo Pt 1', "JoJo's Bizarre Adventure"],
    year: 2012,
    studio: 'david production',
    source: 'Manga',
    score: 7.7,
    genres: ['Action', 'Adventure', 'Supernatural'],
    tags: ['Male Protagonist', 'Super Power', 'Urban Fantasy', 'Primarily Male Cast'],
    palette: ['#1e1b4b', '#3b82f6', '#e11d48'],
    coverImage: 'https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/bx14719-VT5dRzTBSZ0w.jpg',
    bannerImage: 'https://s4.anilist.co/file/anilistcdn/media/anime/banner/14719-m7Hv2AxcNNjM.jpg',
    screenshots: [
      'https://img1.ak.crunchyroll.com/i/spire1-tmb/b876abc578c8bf0fab25a4591280cffa1396473017_full.jpg',
      'https://img1.ak.crunchyroll.com/i/spire4-tmb/a2db8fcad13092165dac3ad32ce2e6021396470761_full.jpg',
      'https://img1.ak.crunchyroll.com/i/spire2-tmb/461ef554c2cdf5e6eb3f6b4573f39cc21396473622_full.jpg',
    ],
    characters: [
      {
        name: 'Jonathan Joestar',
        aliases: ['Jonathan', 'JoJo'],
        imageUrl: 'https://s4.anilist.co/file/anilistcdn/character/large/b8087-GTrObHQvujB5.png',
      },
      {
        name: 'Dio Brando',
        aliases: ['Dio'],
        imageUrl: 'https://s4.anilist.co/file/anilistcdn/character/large/b4004-w0OtWuvjhftG.png',
      },
      {
        name: 'Robert E. O. Speedwagon',
        aliases: ['Speedwagon'],
        imageUrl: 'https://s4.anilist.co/file/anilistcdn/character/large/n21938-7iTMOJ4i6ET8.png',
      },
    ],
    visualClues: [
      '1880s England, aristocratic estates, and an ancient stone mask hiding a terrifying secret.',
      'Sunlight Yellow Overdrive clashes against vampiric arrogance inside a burning mansion.',
      'Gentleman Jonathan Joestar squares off against his scheming adoptive brother Dio Brando.',
    ],
    iconicQuote: '“I reject my humanity, JoJo!”',
    synopsis: 'In late-19th-century England, noble Jonathan Joestar learns Hamon to stop his ruthless adoptive brother Dio Brando and the cursed Stone Mask.',
    opTitle: 'Sono Chi no Sadame',
    opArtist: 'Hiroaki Tommy Tominaga',
    opQuery: 'Hiroaki Tommy Tominaga Sono Chi no Sadame',
  },
  {
    id: 'jojo-part-2',
    title: "JoJo's Bizarre Adventure — Part 2: Battle Tendency",
    altTitles: ['JoJo Part 2', 'Battle Tendency', 'JoJo Battle Tendency', 'JoJo Pt 2'],
    year: 2012,
    studio: 'david production',
    source: 'Manga',
    score: 7.7,
    genres: ['Action', 'Adventure', 'Supernatural'],
    tags: ['Male Protagonist', 'Super Power', 'Hamon', 'Primarily Male Cast'],
    palette: ['#0f172a', '#22c55e', '#f59e0b'],
    coverImage: 'https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/bx14719-VT5dRzTBSZ0w.jpg',
    bannerImage: 'https://s4.anilist.co/file/anilistcdn/media/anime/banner/14719-m7Hv2AxcNNjM.jpg',
    screenshots: [
      'https://img1.ak.crunchyroll.com/i/spire1-tmb/dd3849d9513d83f02718e7babb8154851396471348_full.jpg',
      'https://img1.ak.crunchyroll.com/i/spire4-tmb/3b6de79333c3372e01b6b9b5faca87681396473128_full.jpg',
      'https://img1.ak.crunchyroll.com/i/spire3-tmb/a3dbd383d15d03216c28a2199b6c816c1396480704_full.jpg',
    ],
    characters: [
      {
        name: 'Joseph Joestar',
        aliases: ['Joseph', 'JoJo'],
        imageUrl: 'https://s4.anilist.co/file/anilistcdn/character/large/b6356-RImEfUfHpC58.png',
      },
      {
        name: 'Caesar Zeppeli',
        aliases: ['Caesar', 'Caesar Anthonio Zeppeli'],
        imageUrl: 'https://s4.anilist.co/file/anilistcdn/character/large/b21959-Cm9Rlh0EFAQw.png',
      },
      {
        name: 'Lisa Lisa',
        aliases: ['Elizabeth Joestar'],
        imageUrl: 'https://s4.anilist.co/file/anilistcdn/character/large/b21960-3stfLc0uwgoT.png',
      },
    ],
    visualClues: [
      '1930s New York and Venice — scarves, Hamon bubbles, and ancient Pillar Men awakening.',
      '“Your next line is…” echoes right before a ridiculous clacker-volley trick.',
      'A witty young Joseph Joestar trains under Lisa Lisa alongside Caesar Zeppeli to defeat Kars.',
    ],
    iconicQuote: '“Your next line is…”',
    synopsis: 'Fifty years after Phantom Blood, wisecracking Joseph Joestar teams up with Caesar Zeppeli and master Lisa Lisa against the ancient Pillar Men.',
    opTitle: 'BLOODY STREAM',
    opArtist: 'Coda',
    opQuery: 'Coda Bloody Stream',
  },
  {
    id: 'jojo-part-3',
    title: "JoJo's Bizarre Adventure: Stardust Crusaders",
    altTitles: ['JoJo Part 3', 'Stardust Crusaders', 'JoJo Stardust Crusaders', 'JoJo Pt 3'],
    year: 2014,
    studio: 'david production',
    source: 'Manga',
    score: 7.9,
    genres: ['Action', 'Adventure', 'Supernatural'],
    tags: ['Super Power', 'Foreign', 'Travel', 'Primarily Male Cast'],
    palette: ['#18181b', '#7c3aed', '#facc15'],
    coverImage: 'https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/bx20474-xuqem5GBlBtb.jpg',
    bannerImage: 'https://s4.anilist.co/file/anilistcdn/media/anime/banner/20474-peBLuUVAzNC3.jpg',
    screenshots: [
      'https://img1.ak.crunchyroll.com/i/spire2-tmb/a1b8a7fbffd1ec3e55ea345228b9b70d1410567038_full.jpg',
      'https://img1.ak.crunchyroll.com/i/spire3-tmb/dc4dbdde057918630e8120cf92f188ec1409325875_full.jpg',
      'https://img1.ak.crunchyroll.com/i/spire4-tmb/5fced790f31084e34adc2169ae404c851408118727_full.jpg',
    ],
    characters: [
      {
        name: 'Jotaro Kujo',
        aliases: ['Joutarou Kuujou', 'Jotaro', 'JoJo'],
        imageUrl: 'https://s4.anilist.co/file/anilistcdn/character/large/b4003-gWDSEGbeOAll.png',
      },
      {
        name: 'Noriaki Kakyoin',
        aliases: ['Noriaki Kakyouin', 'Kakyoin'],
        imageUrl: 'https://s4.anilist.co/file/anilistcdn/character/large/8945-gyPfrVpCb5CF.jpg',
      },
      {
        name: 'Jean-Pierre Polnareff',
        aliases: ['Polnareff'],
        imageUrl: 'https://s4.anilist.co/file/anilistcdn/character/large/b4368-1KToX8uSi1U1.png',
      },
    ],
    visualClues: [
      'A 50-day road trip from Tokyo to Cairo fighting Tarot-named Stand users.',
      'A torn black school cap blends seamlessly into dark hair as purple fists yell ORA!',
      'Jotaro Kujo and the Crusaders race to Egypt to defeat resurrected DIO and save Holly.',
    ],
    iconicQuote: '“Yare yare daze.”',
    synopsis: 'Jotaro Kujo awakens his Stand, Star Platinum, and journeys with Joseph, Avdol, Kakyoin, Polnareff, and Iggy from Japan to Egypt.',
    opTitle: 'STAND PROUD',
    opArtist: 'Jin Hashimoto',
    opQuery: 'Jin Hashimoto Stand Proud',
  },
  {
    id: 'naruto',
    title: 'Naruto',
    altTitles: ['Naruto Shippuden', 'NARUTO'],
    year: 2002,
    studio: 'Studio Pierrot',
    source: 'Manga',
    score: 8.0,
    genres: ['Action', 'Adventure', 'Comedy'],
    tags: ['Ninja', 'Shounen', 'Coming of Age', 'Criminal Organization'],
    palette: ['#1e293b', '#f97316', '#38bdf8'],
    coverImage: 'https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/bx20-dE6UHbFFg1A5.jpg',
    bannerImage: 'https://s4.anilist.co/file/anilistcdn/media/anime/banner/20-HHxhPj5JD13a.jpg',
    screenshots: [
      'https://img1.ak.crunchyroll.com/i/spire4-tmb/ea976df50bf201db97c78c2e2ed72f641233900918_full.jpg',
      'https://img1.ak.crunchyroll.com/i/spire1-tmb/89158a698894e941ab1b2b76bdd8acb11233905153_full.jpg',
      'https://img1.ak.crunchyroll.com/i/spire1-tmb/64a13c04ae1dffb1dfc91ce87777beed1234331688_full.jpg',
    ],
    characters: [
      {
        name: 'Naruto Uzumaki',
        aliases: ['Naruto'],
        imageUrl: 'https://s4.anilist.co/file/anilistcdn/character/large/b17-phjcWCkRuIhu.png',
      },
      {
        name: 'Sasuke Uchiha',
        aliases: ['Sasuke'],
        imageUrl: 'https://s4.anilist.co/file/anilistcdn/character/large/b13-SISLEw1oAD7a.png',
      },
      {
        name: 'Kakashi Hatake',
        aliases: ['Kakashi'],
        imageUrl: 'https://s4.anilist.co/file/anilistcdn/character/large/b85-mkVBh2yjxjmx.png',
      },
    ],
    visualClues: [
      'Carved Hokage faces overlook the Hidden Leaf Village and its favorite ramen stand.',
      'Shadow clones and bright orange jumpsuits take on the brutal Chunin Exams.',
      'An ambitious young shinobi dreams of becoming Hokage alongside Team 7.',
    ],
    iconicQuote: '“Believe it!”',
    synopsis: 'Naruto Uzumaki trains with Sasuke, Sakura, and Kakashi to protect the Hidden Leaf Village and earn everyone’s respect as Hokage.',
    opTitle: 'Blue Bird',
    opArtist: 'Ikimonogakari',
    opQuery: 'Ikimonogakari Blue Bird',
  },
  {
    id: 'your-name',
    title: 'Your Name.',
    altTitles: ['Your Name', 'Kimi no Na wa', 'Kimi no Na wa.'],
    year: 2016,
    studio: 'CoMix Wave',
    source: 'Original',
    score: 8.6,
    genres: ['Drama', 'Romance', 'Supernatural'],
    tags: ['Body Swapping', 'Time Manipulation', 'Urban Fantasy', 'Coming of Age'],
    palette: ['#1e1b4b', '#ec4899', '#38bdf8'],
    coverImage: 'https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/bx21519-SUo3ZQuCbYhJ.png',
    bannerImage: 'https://s4.anilist.co/file/anilistcdn/media/anime/banner/21519-1ayMXgNlmByb.jpg',
    screenshots: [
      'https://img1.ak.crunchyroll.com/i/spire3-tmb/0fffaee7712406fb5dcebb4d6e1805fc1660866426_full.jpg',
      'https://img1.ak.crunchyroll.com/i/spire2-tmb/ce4001b091149df6a34f565657c61f561765651420_full.jpg',
      'https://i.ytimg.com/vi/3KR8_igDs1Y/maxresdefault.jpg',
    ],
    characters: [
      {
        name: 'Mitsuha Miyamizu',
        aliases: ['Mitsuha'],
        imageUrl: 'https://s4.anilist.co/file/anilistcdn/character/large/b121514-MGI7JRluscpz.png',
      },
      {
        name: 'Taki Tachibana',
        aliases: ['Taki'],
        imageUrl: 'https://s4.anilist.co/file/anilistcdn/character/large/b121516-kuPVJLNsH5uE.png',
      },
      {
        name: 'Miki Okudera',
        aliases: ['Okudera', 'Miss Okudera'],
        imageUrl: 'https://s4.anilist.co/file/anilistcdn/character/large/b121522-TeGSD6ESVtc0.jpg',
      },
    ],
    visualClues: [
      'Twilight skies streak bright blue and pink as a comet splits above Itomori.',
      'A red braided cord links two teenagers writing notes on each other’s faces.',
      'Mitsuha and Taki wake up in each other’s bodies and chase each other across time.',
    ],
    iconicQuote: '“Treasure the experience. Dreams fade away after you wake up.”',
    synopsis: 'A countryside shrine maiden and a Tokyo boy mysteriously swap bodies and fight fading memories to save a town from a comet.',
    opTitle: 'Sparkle',
    opArtist: 'RADWIMPS',
    opQuery: 'RADWIMPS Sparkle',
  },
  {
    id: 'skip-beat',
    title: 'Skip Beat!',
    altTitles: ['Skip Beat'],
    year: 2008,
    studio: 'Hal Film Maker',
    source: 'Manga',
    score: 7.7,
    genres: ['Comedy', 'Drama', 'Romance'],
    tags: ['Acting', 'Revenge', 'Female Protagonist', 'Urban'],
    palette: ['#831843', '#ec4899', '#facc15'],
    coverImage: 'https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/bx4722-haxa25k1oSxU.png',
    bannerImage: 'https://s4.anilist.co/file/anilistcdn/media/anime/banner/4722-ZPCSfocx149r.jpg',
    screenshots: [
      'https://img1.ak.crunchyroll.com/i/spire1-tmb/34f82e3cb17948ec62fda1c45c286acb1234227650_full.jpg',
      'https://img1.ak.crunchyroll.com/i/spire1-tmb/c049c2e0e528a1f357aa29aa720b1b021237597920_full.jpg',
      'https://img1.ak.crunchyroll.com/i/spire3-tmb/f3b6ee00dd2225a7ad580c752d8586261238008990_full.jpg',
    ],
    characters: [
      {
        name: 'Kyoko Mogami',
        aliases: ['Kyouko Mogami', 'Kyoko'],
        imageUrl: 'https://s4.anilist.co/file/anilistcdn/character/large/b4158-8nlDsJyfFTA1.png',
      },
      {
        name: 'Ren Tsuruga',
        aliases: ['Ren'],
        imageUrl: 'https://s4.anilist.co/file/anilistcdn/character/large/b4335-38D5HLIjExj1.jpg',
      },
      {
        name: 'Kanae Kotonami',
        aliases: ['Moko', 'Kanae'],
        imageUrl: 'https://s4.anilist.co/file/anilistcdn/character/large/4336.jpg',
      },
    ],
    visualClues: [
      'Tiny angry ghost-demons burst out whenever a betrayed girl plots showbiz revenge.',
      'A bright pink jumpsuit in the Love Me section leads to unforgettable acting roles.',
      'Dumped by her pop-star childhood friend, Kyoko joins LME to outshine him with Ren watching.',
    ],
    iconicQuote: '“I will never forgive you — I’m going to enter show business and beat you!”',
    synopsis: 'After discovering her childhood crush only used her, Kyoko Mogami dives headfirst into acting to get revenge — and finds her own passion.',
    opTitle: 'Dream Star',
    opArtist: 'the generous',
    opQuery: 'the generous Dream Star',
  },
  {
    id: 'skip-and-loafer',
    title: 'Skip and Loafer',
    altTitles: ['Skip to Loafer'],
    year: 2023,
    studio: 'P.A.WORKS',
    source: 'Manga',
    score: 8.1,
    genres: ['Comedy', 'Romance', 'Slice of Life'],
    tags: ['School', 'Female Protagonist', 'Primarily Teen Cast', 'Coming of Age'],
    palette: ['#065f46', '#34d399', '#fde047'],
    coverImage: 'https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/bx141911-o6Jwav7hRPPM.jpg',
    bannerImage: 'https://s4.anilist.co/file/anilistcdn/media/anime/banner/141911-XqAZO540hFXw.jpg',
    screenshots: [
      'https://img1.ak.crunchyroll.com/i/spire4-tmb/d881ee7c67d11c4e5d156143d8e2bffd1680622215_full.jpg',
      'https://img1.ak.crunchyroll.com/i/spire3-tmb/77da9c388ec6948b43d888394ef31a4f1683646318_full.jpg',
      'https://img1.ak.crunchyroll.com/i/spire3-tmb/fe5513ebec4c59d915479ed27be159d81687264760_full.jpg',
    ],
    characters: [
      {
        name: 'Mitsumi Iwakura',
        aliases: ['Mitsumi'],
        imageUrl: 'https://s4.anilist.co/file/anilistcdn/character/large/b138851-KqCx4CjktnPl.png',
      },
      {
        name: 'Sousuke Shima',
        aliases: ['Shima', 'Sosuke Shima', 'Sousuke'],
        imageUrl: 'https://s4.anilist.co/file/anilistcdn/character/large/b138850-eqwZ11Q6sLrl.png',
      },
      {
        name: 'Yuzuki Murashige',
        aliases: ['Yuzuki'],
        imageUrl: 'https://s4.anilist.co/file/anilistcdn/character/large/b138849-NAyVfRTuUi1B.png',
      },
    ],
    visualClues: [
      'A small-town honor student gets hopelessly lost in the Tokyo subway on day one.',
      'Warm pastel high school afternoons, genuine friendships, and zero mean-spirited drama.',
      'Energetic Mitsumi Iwakura instantly brightens the world of laid-back Sousuke Shima.',
    ],
    iconicQuote: '“I’m going to enter a top Tokyo university and revitalize my hometown!”',
    synopsis: 'Straight-A country girl Mitsumi moves to Tokyo for high school and effortlessly wins over her eclectic classmates with pure sincerity.',
    opTitle: 'Mellow',
    opArtist: 'Keina Suda',
    opQuery: 'Keina Suda Mellow',
  },
  {
    id: 'kamisama-kiss',
    title: 'Kamisama Kiss',
    altTitles: ['Kamisama Hajimemashita'],
    year: 2012,
    studio: 'TMS Entertainment',
    source: 'Manga',
    score: 8.1,
    genres: ['Comedy', 'Fantasy', 'Romance', 'Supernatural'],
    tags: ['Gods', 'Shoujo', 'Female Protagonist', 'Youkai'],
    palette: ['#7f1d1d', '#f472b6', '#fef08a'],
    coverImage: 'https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/nx14713-RyZ7bA7CdvGw.jpg',
    bannerImage: 'https://s4.anilist.co/file/anilistcdn/media/anime/banner/14713-t6RcaL0IqwlW.jpg',
    screenshots: [
      'https://img1.ak.crunchyroll.com/i/spire1-tmb/fd5516529eea79af42add291afcc11081419764294_full.jpg',
      'https://img1.ak.crunchyroll.com/i/spire1-tmb/27e0db8e6e51efa143e0564a5b5a32181419765285_full.jpg',
      'https://img1.ak.crunchyroll.com/i/spire4-tmb/757ef59b1c44e333432b1cf9677127781419765907_full.jpg',
    ],
    characters: [
      {
        name: 'Tomoe',
        aliases: ['Tomoe'],
        imageUrl: 'https://s4.anilist.co/file/anilistcdn/character/large/b18344-2d8Ao1wHDZ7U.png',
      },
      {
        name: 'Nanami Momozono',
        aliases: ['Nanami'],
        imageUrl: 'https://s4.anilist.co/file/anilistcdn/character/large/b18343-YU7AhH28tElo.jpg',
      },
      {
        name: 'Mizuki',
        aliases: ['Mizuki'],
        imageUrl: 'https://s4.anilist.co/file/anilistcdn/character/large/b37872-y9ECZBxdEZwS.jpg',
      },
    ],
    visualClues: [
      'A mossy hilltop Shinto shrine lit by glowing foxfire and cherry blossoms.',
      'A sharp-tongued silver fox yokai reluctantly serves a newly crowned teenage land god.',
      'Homeless Nanami gets kissed on the forehead by Mikage and inherits the shrine — plus Tomoe!',
    ],
    iconicQuote: '“If you want my loyalty, try earning it, Land God.”',
    synopsis: 'Suddenly gifted a Shinto shrine and its godhood, Nanami Momozono navigates spirits, school, and her stubborn fox familiar Tomoe.',
    opTitle: 'Kamisama Hajimemashita',
    opArtist: 'Hanae',
    opQuery: 'Hanae Kamisama Hajimemashita',
  },
  {
    id: 'soul-eater',
    title: 'Soul Eater',
    altTitles: ['Soul Eater'],
    year: 2008,
    studio: 'Bones',
    source: 'Manga',
    score: 7.7,
    genres: ['Action', 'Adventure', 'Comedy', 'Fantasy', 'Supernatural'],
    tags: ['Super Power', 'Ensemble Cast', 'Shounen', 'Magic'],
    palette: ['#09090b', '#facc15', '#ef4444'],
    coverImage: 'https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/bx3588-fSMggQoFSbUI.png',
    bannerImage: 'https://s4.anilist.co/file/anilistcdn/media/anime/banner/3588-rpnVOMaLD3is.jpg',
    screenshots: [
      'https://img1.ak.crunchyroll.com/i/spire1-tmb/f5f7ac15029a636e3c6822e34fb53c291497826757_full.jpg',
      'https://img1.ak.crunchyroll.com/i/spire1-tmb/f959f6132cc17e707608f8dd19f8afdf1497871800_full.jpg',
      'https://img1.ak.crunchyroll.com/i/spire3-tmb/f3d4829d5a8f1dbb51b521eef475588e1497886630_full.jpg',
    ],
    characters: [
      {
        name: 'Maka Albarn',
        aliases: ['Maka'],
        imageUrl: 'https://s4.anilist.co/file/anilistcdn/character/large/b8439-5TIyWlfClnMs.png',
      },
      {
        name: 'Soul Eater Evans',
        aliases: ['Soul', 'Soul Evans'],
        imageUrl: 'https://s4.anilist.co/file/anilistcdn/character/large/b8456-GtNbISpXhkvd.png',
      },
      {
        name: 'Death the Kid',
        aliases: ['Kid'],
        imageUrl: 'https://s4.anilist.co/file/anilistcdn/character/large/b8455-0Ztel4ew5bNd.png',
      },
    ],
    visualClues: [
      'A gigantic laughing yellow moon hangs over Death City’s spiky Halloween rooftops.',
      '99 evil human souls and 1 witch soul turn a scythe partner into a Death Scythe.',
      'Maka Albarn, Soul, Black Star, and symmetry-obsessed Death the Kid attend DWMA.',
    ],
    iconicQuote: '“A sound soul dwells within a sound mind and a sound body.”',
    synopsis: 'Weapon meisters and their shapeshifting partners train at Death Weapon Meister Academy to collect evil souls and stop the Kishin.',
    opTitle: 'Resonance',
    opArtist: 'T.M.Revolution',
    opQuery: 'T.M.Revolution Resonance',
  },
  {
    id: 'fool-night',
    title: 'Fool Night',
    altTitles: ['Fūru Naito', 'Fool Night (Manga)', 'Fool Night Anime'],
    year: 2026,
    studio: 'Shaft / Sunrise',
    source: 'Manga',
    score: 8.2,
    genres: ['Drama', 'Psychological', 'Sci-Fi', 'Thriller'],
    tags: ['Politics', 'Class Struggle', 'Human Experimentation', 'Eco-Horror'],
    palette: ['#052e16', '#10b981', '#cbd5e1'],
    coverImage: 'https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/bx213457-gN5p1GZjK3zi.jpg',
    bannerImage: 'https://s4.anilist.co/file/anilistcdn/media/anime/banner/213457-5Y8ybSHL7utP.jpg',
    screenshots: [
      'https://www.foolnight.com/assets/webp/common/special/scene_01.webp',
      'https://www.foolnight.com/assets/webp/common/special/scene_05.webp',
      'https://www.foolnight.com/assets/webp/common/special/scene_12.webp',
    ],
    characters: [
      {
        name: 'Toshiro Kamiya',
        aliases: ['Toushirou Kamiya', 'Kamiya'],
        imageUrl: 'https://s4.anilist.co/file/anilistcdn/character/large/b305110-5RzUuMq295FD.png',
      },
      {
        name: 'Yomiko Hourai',
        aliases: ['Yomiko'],
        imageUrl: 'https://s4.anilist.co/file/anilistcdn/character/large/b305111-3Em0oU2NvLS6.png',
      },
      {
        name: 'Saeko Kanaeno',
        aliases: ['Saeko'],
        imageUrl: 'https://s4.anilist.co/file/anilistcdn/character/large/b330905-voXixojeV8qD.png',
      },
    ],
    visualClues: [
      'A bleak sunless sky blanketed by black clouds forces humanity to create oxygen a haunting way.',
      '“Transfloration” plants a glowing seed inside the dying to turn them into living trees.',
      'Toshiro Kamiya accepts transfloration to save his family — and discovers he can hear plants speak.',
    ],
    iconicQuote: '“Even in a sunless century, the plants still whisper.”',
    synopsis: 'Based on Kasumi Yasuda’s acclaimed seinen manga: in a world shrouded in clouds for 100 years, Toshiro undergoes Transfloration and uncovers a chilling conspiracy.',
    opTitle: 'Fool Night Theme',
    opArtist: 'Kasumi Yasuda / Shaft & Sunrise',
    opQuery: 'Fool Night soundtrack',
  },
];

export interface CharacterSlot {
  mediaId: string;
  charIdx: 0 | 1 | 2;
}

export interface MomoGuessrPack {
  id: string;
  label: string;
  visualIds: [string, string, string];
  characterRounds: [CharacterSlot[], CharacterSlot[], CharacterSlot[]];
  openingIds: [string, string, string];
  momodleTargetId: string;
}

export const MOMOGUESSR_PACKS: MomoGuessrPack[] = [
  {
    id: 'mg-day-1',
    label: 'Pack 1 · Our Watchlist I',
    visualIds: ['your-name', 'jojo-part-1', 'skip-and-loafer'],
    characterRounds: [
      [
        { mediaId: 'skip-and-loafer', charIdx: 0 },
        { mediaId: 'kamisama-kiss', charIdx: 0 },
        { mediaId: 'jojo-part-1', charIdx: 1 },
        { mediaId: 'naruto', charIdx: 0 },
      ],
      [
        { mediaId: 'your-name', charIdx: 0 },
        { mediaId: 'soul-eater', charIdx: 0 },
        { mediaId: 'jojo-part-2', charIdx: 0 },
        { mediaId: 'skip-beat', charIdx: 0 },
      ],
      [
        { mediaId: 'jojo-part-3', charIdx: 0 },
        { mediaId: 'fool-night', charIdx: 0 },
        { mediaId: 'kamisama-kiss', charIdx: 1 },
        { mediaId: 'naruto', charIdx: 2 },
      ],
    ],
    openingIds: ['jojo-part-2', 'kamisama-kiss', 'soul-eater'],
    momodleTargetId: 'skip-and-loafer',
  },
  {
    id: 'mg-day-2',
    label: "Pack 2 · Momo's Favorites",
    visualIds: ['kamisama-kiss', 'skip-beat', 'fool-night'],
    characterRounds: [
      [
        { mediaId: 'skip-and-loafer', charIdx: 1 },
        { mediaId: 'skip-beat', charIdx: 1 },
        { mediaId: 'kamisama-kiss', charIdx: 2 },
        { mediaId: 'your-name', charIdx: 1 },
      ],
      [
        { mediaId: 'soul-eater', charIdx: 1 },
        { mediaId: 'jojo-part-1', charIdx: 2 },
        { mediaId: 'jojo-part-2', charIdx: 1 },
        { mediaId: 'jojo-part-3', charIdx: 1 },
      ],
      [
        { mediaId: 'fool-night', charIdx: 1 },
        { mediaId: 'naruto', charIdx: 1 },
        { mediaId: 'skip-and-loafer', charIdx: 2 },
        { mediaId: 'soul-eater', charIdx: 2 },
      ],
    ],
    openingIds: ['your-name', 'naruto', 'skip-and-loafer'],
    momodleTargetId: 'kamisama-kiss',
  },
  {
    id: 'mg-day-3',
    label: 'Pack 3 · JoJo, Soul Eater & Fool Night',
    visualIds: ['jojo-part-2', 'soul-eater', 'jojo-part-3'],
    characterRounds: [
      [
        { mediaId: 'jojo-part-1', charIdx: 0 },
        { mediaId: 'jojo-part-2', charIdx: 2 },
        { mediaId: 'jojo-part-3', charIdx: 2 },
        { mediaId: 'fool-night', charIdx: 2 },
      ],
      [
        { mediaId: 'skip-beat', charIdx: 2 },
        { mediaId: 'your-name', charIdx: 2 },
        { mediaId: 'kamisama-kiss', charIdx: 0 },
        { mediaId: 'soul-eater', charIdx: 0 },
      ],
      [
        { mediaId: 'naruto', charIdx: 0 },
        { mediaId: 'jojo-part-3', charIdx: 0 },
        { mediaId: 'skip-and-loafer', charIdx: 0 },
        { mediaId: 'fool-night', charIdx: 0 },
      ],
    ],
    openingIds: ['jojo-part-1', 'jojo-part-3', 'skip-beat'],
    momodleTargetId: 'fool-night',
  },
];

export function getMediaById(id: string): MediaEntry {
  return MEDIA_DB.find((m) => m.id === id) || MEDIA_DB[0];
}
