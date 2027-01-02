// The portfolio, one entry per company (Zach, 2027-01-02). A company's pieces are the chapters of its case study.
// Copy is drawn from Zach's published Upwork text: no dates, metrics or invented results.
//
// company: name · industry and made (the line above the name on the card) · desc · label (a tag on the card, default
//   none) · media: the card's { poster, video, cue } · bg: 3 colours · featured: on the home page
//   The order matters: the grid runs wide, 5/7, 7/5 (src/work-grid.js), so the 5s should suit an almost square crop.
// piece: id (also works as a link, /work/#work/<id>) · title (only shown when there is more than one piece) · role ·
//   tags · story · poster, video (the film at the top) · shots: the gallery, one array per row. Images in a row share a
//   height and are never cropped, so w and h must be the real size · link, linkLabel

export const PROJECTS = [
  {
    id: "flag-hill-farm",
    name: "flag hill farm",
    industry: "drinks",
    made: "product film • landing page",
    desc: "a 3d product film and a scroll-led landing page for sapsucker hard cider.",
    featured: true,
    media: { poster: "/work/sapsucker-loop/03-splash.webp", video: "/work/sapsucker-loop/loop.mp4" },
    bg: ["#7ec8ea", "#f4f2ee", "#c45a2a"],
    pieces: [
      {
        id: "sapsucker-loop",
        title: "the product film",
        role: "3d product animator",
        tags: "product film • 3d • launch ad",
        story: "a 10-second 3d product loop for sapsucker farms yellow belly, a vermont extra dry organic hard cider. a water sphere bursts to reveal the bottle among apple slices and droplets, the camera sweeps the label, the cap pops, and it lands on a clean hero shot. made as a product loop for social and launch ads.",
        poster: "/work/sapsucker-loop/03-splash.webp",
        video: "/work/sapsucker-loop/loop.mp4",
        shots: [
          [{ src: "/work/sapsucker-loop/02-cap-pop.webp", w: 1600, h: 898, alt: "close-up of the cider label under condensation" }, { src: "/work/sapsucker-loop/01-cover.webp", w: 1600, h: 898, alt: "the final hero shot: the bottle standing between cut apples" }],
        ],
      },
      {
        id: "flag-hill-farm",
        title: "the landing page",
        role: "designer & developer",
        tags: "landing page • cider • motion",
        story: "flag hill farm makes extra dry organic hard cider in vermont. a plain product page would not show why this cider is different, so the landing page keeps the bottle and four-pack in view, then walks through the farm, the apples and the pour. further down it lists what a buyer checks: extra dry, certified organic, real apples, gluten-free.",
        poster: "/work/flag-hill-farm/02-desktop-hero.webp",
        shots: [
          [{ src: "/work/flag-hill-farm/03-desktop-section-1.webp", w: 1600, h: 1000, alt: "a section of the page: the bottle, apples and the line one solar powered vermont farm" }, { src: "/work/flag-hill-farm/04-mobile.webp", w: 739, h: 1600, alt: "the landing page on a phone" }],
        ],
        link: "https://lekkerai.dev/flaghill-farm",
        linkLabel: "see the live page",
      },
    ],
  },
  {
    id: "car-lover-club",
    name: "car lover club",
    industry: "automotive",
    made: "3d gallery • landing page",
    desc: "a 3d gallery that walks through six car services.",
    featured: true,
    media: { poster: "/work/car-lover-club/01-cover.webp" },
    bg: ["#2a2824", "#1a3d28", "#c9a463"],
    pieces: [
      {
        id: "car-lover-club",
        role: "designer & developer",
        tags: "3d gallery • landing page",
        story: "car lover club offers six specialist car services, and five of them are mobile. a normal services list would not show the cars, the rooms, or who does each job, so the page is a scroll-through gallery that walks room by room. each room pairs a car with one service, the specialist, what is included, and a booking action.",
        poster: "/work/car-lover-club/01-cover.webp",
        shots: [
          [{ src: "/work/car-lover-club/03-desktop-section-1.webp", w: 1600, h: 1000, alt: "the gallery entrance, with a car waiting in the first room" }, { src: "/work/car-lover-club/04-mobile.webp", w: 739, h: 1600, alt: "the opening screen on a phone" }],
        ],
        link: "https://lekkerai.dev/car-lover-club",
        linkLabel: "see the live page",
      },
    ],
  },
  {
    id: "marshall-gstar",
    name: "marshall × G-STAR",
    industry: "audio × denim",
    made: "renders • film • pitch page",
    desc: "product renders, a short film and a pitch page for a denim marshall speaker.",
    label: "self-initiated concept",
    featured: true,
    media: { poster: "/p/gstar-x-marshall/img/teaser-poster-1280.jpg", video: "/p/gstar-x-marshall/media/teaser-loop.mp4", cue: 1.8 },
    bg: ["#0b0b0b", "#2a2620", "#b8954f"],
    pieces: [
      {
        id: "marshall-gstar",
        role: "designer, 3d & motion",
        tags: "product renders • film • pitch page",
        story: "a special-edition marshall speaker finished in G-STAR denim. we made the idea, the product renders, a short studio reveal film and the pitch page. the page walks through the denim strap, brass hardware, gold script, amp grille and tolex casing, then a launch plan in four beats: tease, reveal, play it loud, and a limited numbered run.",
        poster: "/p/gstar-x-marshall/img/teaser-poster-1280.jpg",
        video: "/p/gstar-x-marshall/media/teaser-loop.mp4",
        shots: [
          [{ src: "/p/gstar-x-marshall/img/product-2000.webp", w: 2000, h: 1125, alt: "the speaker from above: brass controls and a stitched denim strap" }, { src: "/p/gstar-x-marshall/img/detail-strap.webp", w: 620, h: 830, alt: "close-up of the denim strap and brass rivets" }],
          [{ src: "/work/marshall-gstar/02-desktop-hero.webp", w: 1600, h: 1000, alt: "the pitch page cover on desktop" }, { src: "/work/marshall-gstar/03-mobile.webp", w: 739, h: 1600, alt: "the pitch page cover on a phone" }],
        ],
        link: "/p/gstar-x-marshall/",
        linkLabel: "see the full pitch",
      },
    ],
  },
  {
    id: "kinetic-type",
    name: "kinetic type",
    industry: "motion design",
    made: "explainers • breakdown",
    desc: "2d kinetic typography explainers and a process breakdown.",
    featured: true,
    media: { poster: "/work/kinetic-type/02-idea-to-real.webp", video: "/work/kinetic-type/loop.mp4" },
    bg: ["#1a1a1a", "#e8e6e2", "#2a6ad8"],
    pieces: [
      {
        id: "kinetic-type",
        title: "the explainers",
        role: "motion designer & editor",
        tags: "kinetic type • explainers • motion",
        story: "a short series of 2d kinetic typography explainers. one asks how an idea becomes something real, then moves through start small, take the first step, choose, build and repeat. another uses a paper plane to show learning, in two cuts. a split-screen shows two versions side by side.",
        poster: "/work/kinetic-type/02-idea-to-real.webp",
        video: "/work/kinetic-type/loop.mp4",
        shots: [
          [{ src: "/work/kinetic-type/01-cover.webp", w: 1600, h: 1200, alt: "pixel-art icons circling in a loop" }, { src: "/work/kinetic-type/03-paper-plane-fold.webp", w: 1600, h: 1200, alt: "the word fold, with a paper plane looping overhead" }],
          [{ src: "/work/kinetic-type/04-alt-cut-now-change.webp", w: 1600, h: 1200, alt: "two glowing hands around a paper plane, with the words now change" }, { src: "/work/kinetic-type/05-version-comparison.webp", w: 1600, h: 646, alt: "two versions of the explainer side by side" }],
        ],
      },
      {
        id: "kinetic-breakdown",
        title: "the process breakdown",
        role: "motion designer & sound designer",
        tags: "after effects • kinetic type • sound",
        story: "a process breakdown of a kinetic typography piece about change. a four-up split shows the final film beside the raw animations, the 3d camera setup in after effects and the sound design timeline, with voiceover, whooshes and clicks synced to the type.",
        poster: "/work/kinetic-breakdown/01-cover.webp",
        video: "/work/kinetic-breakdown/loop.mp4",
        shots: [
          [{ src: "/work/kinetic-breakdown/02-mid.webp", w: 1600, h: 1200, alt: "the final film beside its animation, camera and sound layers" }, { src: "/work/kinetic-breakdown/03-love.webp", w: 1600, h: 1200, alt: "a later frame of the same four-up breakdown" }],
        ],
      },
    ],
  },
  {
    id: "onebet",
    name: "onebet",
    industry: "casino & sportsbook",
    made: "brand film • web app",
    desc: "a 3d brand film, a social cutdown and a casino and sportsbook lobby.",
    featured: true,
    media: { poster: "/work/onebet-film/02-soccer-ball.webp", video: "/work/onebet-film/loop.mp4" },
    bg: ["#050805", "#0a3d28", "#2dff8a"],
    pieces: [
      {
        id: "onebet-film",
        title: "the brand film",
        role: "3d motion designer & editor",
        tags: "brand film • 3d • social cut",
        story: "a 30-second 3d brand film for onebet, plus a 15-second social cutdown. on a dark field with neon-green light, a soccer ball morphs into a casino chip, then a roulette wheel, then cards and dice, and ends on the onebet lockup, \"the house is yours.\"",
        poster: "/work/onebet-film/02-soccer-ball.webp",
        video: "/work/onebet-film/loop.mp4",
        shots: [
          [{ src: "/work/onebet-film/03-roulette.webp", w: 1600, h: 898, alt: "frame from the film: a neon green roulette wheel" }, { src: "/work/onebet-film/04-originals.webp", w: 1600, h: 898, alt: "frame from the film: cards and dice in a ring of green light" }],
          [{ src: "/work/onebet-film/02-soccer-ball.webp", w: 1600, h: 898, alt: "frame from the film: a soccer ball in a lit stadium" }, { src: "/work/onebet-film/01-cover.webp", w: 1600, h: 898, alt: "the closing onebet lockup: the house is yours" }],
        ],
      },
      {
        id: "onebet-lobby",
        title: "the lobby",
        role: "ui designer & developer",
        tags: "web app • ui • lobby",
        story: "a lobby web app for onebet: a login and signup screen, then a lobby that groups casino, slots, live casino, roulette, blackjack and originals, with live sports and a game grid below. a side menu covers home, favourites, rewards and the sportsbook. on mobile, a bottom bar holds lobby, casino, menu and account.",
        poster: "/work/onebet-lobby/01-cover.webp",
        shots: [
          [{ src: "/work/onebet-lobby/02-desktop-hero.webp", w: 1600, h: 1000, alt: "the login screen on desktop" }, { src: "/work/onebet-lobby/03-mobile.webp", w: 739, h: 1600, alt: "the login screen on a phone" }],
        ],
      },
    ],
  },
  {
    id: "cara-saven",
    name: "cara saven",
    industry: "interiors",
    made: "landing page • visualiser",
    desc: "a page that shows wallpaper designs on your own wall.",
    featured: false,
    media: { poster: "/work/cara-saven/01-cover.webp" },
    bg: ["#f4f0ea", "#c4783a", "#2a4a32"],
    pieces: [
      {
        id: "cara-saven",
        role: "designer & developer",
        tags: "landing page • visualiser",
        story: "cara saven sells custom printed wallpaper, and a flat product photo does not show how a design will look on a customer's wall. the visualiser page opens on a before-and-after room, then three steps: pick a design, open the visualiser, and upload a photo of your wall.",
        poster: "/work/cara-saven/02-desktop-hero.webp",
        shots: [
          [{ src: "/work/cara-saven/01-cover.webp", w: 1600, h: 1200, alt: "the before-and-after room at the top of the visualiser page" }, { src: "/work/cara-saven/03-mobile.webp", w: 739, h: 1600, alt: "the visualiser page on a phone" }],
        ],
        link: "https://carasaven.com/wallpaper-room-visualiser/",
        linkLabel: "see the live page",
      },
    ],
  },
  {
    id: "lekkerai",
    name: "lekkerai",
    industry: "interiors",
    made: "landing page • product preview",
    desc: "a site where customers preview wallpaper in their own room.",
    featured: true,
    media: { poster: "/work/lekkerai/02-desktop-hero.webp" },
    bg: ["#dfe8d8", "#f4f2ee", "#1a1a1a"],
    pieces: [
      {
        id: "lekkerai",
        role: "co-founder, designer & developer",
        tags: "landing page • product preview",
        story: "wallpaper buyers often cannot tell if a pattern will work in their own room. lekkerai lets customers upload a room photo and preview a brand's wallpaper there, with the brand's catalogue and branding. the page explains the preview, a short demo, and how a preview can become an enquiry that already includes the room, the design and the customer's details.",
        poster: "/work/lekkerai/02-desktop-hero.webp",
        shots: [
          [{ src: "/work/lekkerai/03-desktop-section-1.webp", w: 1600, h: 1000, alt: "the wallpaper preview working on a room photo" }, { src: "/work/lekkerai/04-mobile.webp", w: 739, h: 1600, alt: "the page on a phone" }],
        ],
        link: "https://lekkerai.dev",
        linkLabel: "see the live page",
      },
    ],
  },
  {
    id: "offskript-site",
    name: "Offskript",
    industry: "creative studio",
    made: "studio site • motion",
    desc: "the animated studio site for launch ads, product films and pages.",
    featured: false,
    media: { poster: "/work/offskript-site/02-desktop-hero.webp" },
    bg: ["#3a2418", "#f4f2ee", "#ff6b5b"],
    pieces: [
      {
        id: "offskript-site",
        role: "designer & developer",
        tags: "studio site • motion • web",
        story: "the studio site for Offskript. an animated page around a glass mark, with the manifesto, selected work, five services and a process section that shows a brief being read, the cliché found, and the idea put in motion.",
        poster: "/work/offskript-site/02-desktop-hero.webp",
        shots: [
          [{ src: "/work/offskript-site/03-desktop-section-1.webp", w: 1600, h: 1000, alt: "the selected work section" }, { src: "/work/offskript-site/04-mobile.webp", w: 739, h: 1600, alt: "the home page on a phone" }],
        ],
        link: "https://offskript.studio",
        linkLabel: "see the live page",
      },
    ],
  },
];

export const FEATURED = PROJECTS.filter((p) => p.featured);
