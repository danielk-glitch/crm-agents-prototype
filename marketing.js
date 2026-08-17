/* ===========================================================================
   marketing.js — Marketing agent (social media coordinator) state.

   Kept out of app.js deliberately: `main` and the unmerged `isa-mvp` /
   `ideation-automation-threads` branches are all appending to app.js and
   style.css, so anything that can live in its own file does.

   Registered as an Alpine *store* rather than a nested x-data component, so any
   subtree (drawer tab, scaffold-note toggles, settings page) reads one source
   as $store.marketing.

   Scope right now: the Marketing Calendar shell only — grid data, month label,
   and view scope. Buttons are rendered but intentionally inert; each gets wired
   as its own piece of work.
   =========================================================================== */

const MK_MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const MK_WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const MK_MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// "Create" menu options. Each drops a starter prompt into a fresh Coordinator chat
// rather than opening a form — the post gets built conversationally, so the prompt
// is written as the user's own opening ask and left open-ended enough that the
// agent has to come back with follow-up questions.
const MK_NEW_POST_OPTIONS = [
  {
    id: 'social',
    label: 'Social Media Post',
    prompt: 'Create a new social media post for me. Help me pick which listing or topic it should cover, then draft the graphic and caption.',
  },
  {
    id: 'blog',
    label: 'Blog Post',
    prompt: 'Write a new blog post for me. Help me settle on a topic and angle first, then draft it.',
  },
];

// Seeded to match the Figma frame (June 2026, today = the 9th) rather than the
// real clock, so the prototype renders the designed month. Swap these two to
// move the view; the grid derives everything else.
const MK_VIEW = { year: 2026, month: 5 }; // month is 0-indexed
const MK_TODAY = { year: 2026, month: 5, day: 9 };

/* ---------- Calendar content ----------
   Posts and holidays keyed by `Y-M-D` (month 0-indexed, matching cell.key) so a day
   cell is one map lookup rather than a filter over every post.

   Statuses: draft | approval | scheduled | published | error
   Types:    social | blog        — drives the Post Type Indicator
   `byAi`:   who authored the post. Carried for future use — it no longer affects the
             card border, which is gradient only while the status is `approval`.
   `text`:   the social caption for social posts, the headline for blogs. One field
             because the week card renders it in the same slot either way.

   Thumbnails are hand-authored SVGs rather than photographs (see assets/) — no
   stock library is available here. At the 16px month size they read fine; the week
   view will show them at 124px. */
const MK_THUMBS = {
  exteriorDay: 'assets/thumb-exterior-day.svg',
  exteriorDusk: 'assets/thumb-exterior-dusk.svg',
  interior: 'assets/thumb-interior.svg',
  market: 'assets/thumb-market-report.svg',
};

const MK_HOLIDAYS = {
  '2026-5-14': 'Flag Day',
  '2026-5-19': 'Juneteenth',
  '2026-5-21': "Father's Day",
  '2026-6-4': 'Independence Day',
};

// The remaining days of the current week (Jun 9–13, today onward) each carry an
// approval — five in total, which is what the header badge counts. Jun 7 and 8 are in
// the past, so their posts are published rather than still awaiting a decision. The
// rest of the month covers the other statuses, both post types, and both origins.
const MK_POSTS = {
  '2026-5-4': [
    { id: 'p-0604', type: 'social', status: 'error', byAi: true, time: '9:45AM', thumb: MK_THUMBS.exteriorDay, text: "Welcome to 123 Dove Street! This home features a chef's kitchen, vaulted ceilings, and a backyard built for summer." },
  ],
  // Jun 5 carries the two remaining failure cases so every modal variant the design
  // covers is reachable from the seeded calendar: a per-platform social post and a
  // blog post that both missed their slot. Past date, which is what `error` requires.
  '2026-5-5': [
    { id: 'p-0605a', type: 'social', status: 'error', byAi: true, time: '8:00AM', thumb: MK_THUMBS.interior, text: 'Three kitchen upgrades that pay for themselves when you sell.' },
    { id: 'p-0605b', type: 'blog', status: 'error', byAi: true, time: '6:30AM', thumb: MK_THUMBS.market, text: 'How rate changes are reshaping Whatcom County buying power' },
  ],
  '2026-5-7': [
    { id: 'p-0607', type: 'social', status: 'published', byAi: true, time: '9:45AM', thumb: MK_THUMBS.exteriorDay, text: 'Open house this weekend at 88 Birch St — stop by Saturday 11–2 and see this craftsman in person.' },
  ],
  '2026-5-8': [
    { id: 'p-0608a', type: 'blog', status: 'published', byAi: true, time: '9:45AM', thumb: MK_THUMBS.market, text: 'Top 10 Reasons to Live in Bellingham' },
    { id: 'p-0608b', type: 'social', status: 'published', byAi: false, time: '2:15PM', thumb: MK_THUMBS.interior, text: "Just listed in Maplewood! 4 beds, 2.5 baths, and a wraparound porch you won't want to leave." },
  ],
  '2026-5-9': [
    { id: 'p-0609', type: 'social', status: 'approval', byAi: true, time: '9:45AM', thumb: MK_THUMBS.exteriorDusk, text: "Welcome to 123 Dove Street! This home features a chef's kitchen, vaulted ceilings, and a backyard built for summer." },
  ],
  '2026-5-10': [
    { id: 'p-0610', type: 'social', status: 'approval', byAi: true, time: '9:45AM', thumb: MK_THUMBS.exteriorDay, text: 'Price improvement on 90 Sunset Ter — now offered at $649,000. Book a tour before the weekend.' },
  ],
  '2026-5-11': [
    { id: 'p-0611', type: 'blog', status: 'approval', byAi: true, time: '9:45AM', thumb: MK_THUMBS.market, text: 'What $600k buys you in Redmond right now' },
  ],
  '2026-5-12': [
    { id: 'p-0612', type: 'social', status: 'approval', byAi: true, time: '9:45AM', thumb: MK_THUMBS.interior, text: 'Under contract in record time. 212 Birchwood Ln found its people in just six days.' },
  ],
  '2026-5-13': [
    { id: 'p-0613', type: 'social', status: 'approval', byAi: true, time: '9:45AM', thumb: MK_THUMBS.exteriorDusk, text: 'Golden hour at 3301 Harbor View Ct. Evening tours available all week — send us a message.' },
  ],
  '2026-5-16': [
    { id: 'p-0616', type: 'social', status: 'draft', byAi: false, time: '9:45AM', thumb: MK_THUMBS.exteriorDay, text: 'Neighborhood spotlight: Grant Park. Tree-lined streets, a Sunday farmers market, and some of the best schools in the county.' },
    { id: 'p-0616b', type: 'social', status: 'draft', byAi: true, time: '1:00PM', thumb: MK_THUMBS.exteriorDusk, text: 'Evening walkthrough at 77 Larkspur Ln — book a twilight tour this week.' },
  ],
  '2026-5-22': [
    { id: 'p-0622', type: 'blog', status: 'scheduled', byAi: true, time: '7:00AM', thumb: MK_THUMBS.market, text: 'Summer 2026 pricing guide for Bellingham sellers' },
  ],
  '2026-5-19': [
    { id: 'p-0619', type: 'social', status: 'approval', byAi: true, time: '9:45AM', thumb: MK_THUMBS.interior, text: 'Today we honor Juneteenth. Our offices are closed so our team can spend the day with family and community.' },
  ],
  '2026-5-24': [
    { id: 'p-0624', type: 'social', status: 'scheduled', byAi: true, time: '9:45AM', thumb: MK_THUMBS.exteriorDay, text: 'Just sold! Congratulations to the Ashford Way sellers on a smooth close and a great result.' },
  ],
  '2026-5-26': [
    { id: 'p-0626', type: 'social', status: 'scheduled', byAi: true, time: '11:00AM', thumb: MK_THUMBS.interior, text: 'Kitchen reveal at 14 Country Club Rd — quartz counters, custom cabinetry, and a window right over the sink.' },
  ],
  '2026-5-29': [
    { id: 'p-0629', type: 'blog', status: 'draft', byAi: false, time: '9:45AM', thumb: MK_THUMBS.market, text: 'Q3 market outlook for Whatcom County' },
  ],
};

const MK_STATUS_LABELS = {
  draft: 'Draft',
  approval: 'Approval',
  scheduled: 'Scheduled',
  published: 'Published',
  error: 'Error',
};

/* ===========================================================================
   Post detail — everything the preview modal needs and the calendar card doesn't
   ===========================================================================

   The connected social accounts. Figma draws these with FA v6 brand glyphs
   (the nodes are named v6/solid/facebook-circle, v6/regular/tiktok, …), and
   brands ship in the Font Awesome *Free* build this page already loads — so
   unlike the Pro-only hand-wave and calendar-star, these need no exported SVG.
   `account` is the handle or page name shown next to the icon. */
const MK_PLATFORMS = {
  facebook:  { label: 'Facebook',  icon: 'fa-facebook',  color: '#1877F2', account: 'BKT Washington (Feed and Story)' },
  instagram: { label: 'Instagram', icon: 'fa-instagram', color: '#E4405F', account: 'BKT Washington (Feed and Story)' },
  tiktok:    { label: 'TikTok',    icon: 'fa-tiktok',    color: '#111111', account: '@bkt_washington' },
  linkedin:  { label: 'LinkedIn',  icon: 'fa-linkedin',  color: '#0A66C2', account: 'BKT Washington' },
  x:         { label: 'X',         icon: 'fa-x-twitter', color: '#111111', account: '@bkt_washington' },
};
const MK_PLATFORM_ORDER = ['facebook', 'instagram', 'tiktok', 'linkedin', 'x'];

// The Edit split-button's menu. Both routes lead out of the modal, which is why
// neither is "edit here" — the modal is a preview surface, not an editor.
const MK_EDIT_OPTIONS = [
  { id: 'chat', label: 'Edit with Chat' },
  { id: 'marketer', label: 'Edit in Marketer' },
];

/* Media is the four hand-authored SVGs again — the modal shows them at 250px in a
   carousel, so a post gets a plausible multi-image set rather than one thumbnail
   repeated. Still not photographs; see the MK_THUMBS note. */
const MK_DEFAULT_MEDIA = [
  MK_THUMBS.exteriorDusk, MK_THUMBS.exteriorDay, MK_THUMBS.interior, MK_THUMBS.market,
];

const MK_DEFAULT_BLOG_BODY = [
  'Bellingham’s real estate market is active this summer, but it is not moving in quite the same way it did during the most competitive years of the recent past. Buyers have more choices than they have had in a while, sellers still benefit from steady demand, and success depends more than ever on pricing, preparation, and a clear strategy.',
  'For local homeowners, prospective buyers, and anyone watching the market, the headline is simple: Bellingham remains a desirable place to live, but today’s market rewards informed decisions rather than assumptions.',
  'Recent Northwest Multiple Listing Service reporting puts the median sale price in the mid-$600,000s. Different data providers measure slightly different property sets and time periods, so the exact figure varies, but the broader trend is consistent: prices have been relatively steady compared with last year rather than making dramatic jumps.',
  'At the same time, the number of homes available for sale has improved. That gives buyers more opportunities to compare neighborhoods, home styles, condition, and value before making an offer. It also means sellers cannot rely on scarcity alone to create urgency.',
];

/* Modal-only detail, keyed by post id, kept out of MK_POSTS so that fixture stays
   readable as calendar data. Everything here is optional — mkSeedPostDetail fills
   the rest in. The two fields worth understanding:

   `editMode`  'global' (one caption and media set for every platform) or
               'per-platform' (each platform has its own). This drives the whole
               left side of a social modal: global gets a flat Publishing To list,
               per-platform gets a tabbed card. Published posts always read as
               per-platform regardless, because performance is per-platform by
               nature — that's why the Figma global and per-platform Published
               frames are pixel-identical.
   `pages`     per-platform destinations. On a published post an entry can be
               `deleted: true`, which replaces its actions with a warning. */
const MK_POST_DETAIL = {
  // Awaiting approval — one global, one per-platform, so both social layouts are
  // reachable from the seeded calendar.
  'p-0609': {
    editMode: 'global',
    caption: '✨ Just Listed! ✨ Welcome to 123 Dove Street — a beautifully maintained home that perfectly blends comfort and style. Featuring 2 spacious bedrooms, 3 full bathrooms, and thoughtful design throughout, this home offers flexible living for today’s lifestyle. Priced at $599K, it’s an incredible opportunity to own a standout property in a great location. #beautifulhome #pnw #realestate',
  },
  'p-0610': {
    editMode: 'per-platform',
    caption: 'Price improvement on 90 Sunset Ter — now offered at $649,000. Book a tour before the weekend.',
    perPlatform: {
      x: { caption: 'Price drop: 90 Sunset Ter is now $649,000. Tours open all week. #pnwrealestate' },
      linkedin: { caption: 'A price improvement on 90 Sunset Ter brings this property to $649,000 — a strong entry point for buyers watching this corridor. Reach out to arrange a walkthrough.' },
    },
  },
  'p-0612': { editMode: 'per-platform' },
  'p-0613': { editMode: 'global' },
  'p-0619': { editMode: 'global' },

  // Scheduled
  'p-0624': { editMode: 'global' },
  'p-0626': { editMode: 'per-platform' },

  // Failed to publish — the only status that shows the error banner.
  'p-0604': { editMode: 'global' },
  'p-0605a': { editMode: 'per-platform' },

  // Per-platform draft, so the tabbed body is reachable at draft too.
  'p-0616b': { editMode: 'per-platform' },

  // Published — carries engagement stats and the per-page result list. "My random
  // page" is deleted, which is the case the design calls out explicitly.
  'p-0607': {
    editMode: 'global',
    stats: { interactions: 41, likes: 10, comments: 15, shares: 13, saves: 4 },
    pages: [
      { name: 'BKT Washington' },
      { name: 'Samantha Harris, REALTOR' },
      { name: 'My random page', deleted: true },
    ],
  },
  'p-0608b': {
    editMode: 'global',
    stats: { interactions: 18, likes: 6, comments: 2, shares: 4, saves: 1 },
    pages: [{ name: 'BKT Washington' }],
  },
};

/* "9:45AM" → "9:45 AM". The calendar cards use the tight form the design shows at
   card size; the modal has room for the spaced one. */
function mkPrettyTime(time) {
  return String(time).replace(/\s*([AP]M)$/i, ' $1');
}

/* Fills in the detail fields the modal reads, so the modal never has to branch on
   "did the fixture define this". Runs once at alpine:init.

   This mutates MK_POSTS in place on purpose: the calendar and the modal must show
   the same object, so that (for example) approving a post from the modal would be
   visible on the card behind it. */
function mkSeedPostDetail() {
  Object.entries(MK_POSTS).forEach(([key, posts]) => {
    const [year, month, day] = key.split('-').map(Number);
    posts.forEach(post => {
      Object.assign(post, MK_POST_DETAIL[post.id] || {});
      post.dateKey = key;
      post.dateLabel = `${MK_MONTH_NAMES[month]} ${day}, ${year}`;
      post.publishDate = `${post.dateLabel} at ${mkPrettyTime(post.time)}`;
      // Short form for the header subtitle, matching the design's "07/31/2026 at 12:00PM".
      post.publishDateShort = `${String(month + 1).padStart(2, '0')}/${String(day).padStart(2, '0')}/${year} at ${post.time}`;

      if (post.type === 'blog') {
        post.title = post.title || post.text;
        post.content = post.content || MK_DEFAULT_BLOG_BODY;
        return;
      }
      post.editMode = post.editMode || 'global';
      post.platforms = post.platforms || MK_PLATFORM_ORDER.slice();
      post.caption = post.caption || post.text;
      post.media = post.media || MK_DEFAULT_MEDIA.slice();
      post.perPlatform = post.perPlatform || {};
    });
  });
}


/* Seed-data sanity check. The statuses have a time direction — a future post can't
   already be published, and a past post shouldn't still be scheduled to go out — and
   hand-authored fixtures drift out of sync with MK_TODAY every time a date is edited.
   Warns in the console rather than throwing; this is a prototype guard, not a
   validator anything depends on. */
function mkAuditPosts() {
  const todayTime = new Date(MK_TODAY.year, MK_TODAY.month, MK_TODAY.day).getTime();
  const pastOnly = ['published'];
  const futureOnly = ['scheduled', 'approval'];
  const problems = [];

  Object.entries(MK_POSTS).forEach(([key, posts]) => {
    const [y, m, d] = key.split('-').map(Number);
    const t = new Date(y, m, d).getTime();
    const when = t < todayTime ? 'past' : t > todayTime ? 'future' : 'today';
    posts.forEach(p => {
      if (when === 'future' && pastOnly.includes(p.status)) {
        problems.push(`${p.id} on ${key} is "${p.status}" but that date is in the future`);
      }
      if (when === 'past' && futureOnly.includes(p.status)) {
        problems.push(`${p.id} on ${key} is "${p.status}" but that date is in the past`);
      }
    });
  });

  if (problems.length) {
    console.warn('[marketing] calendar seed data has impossible statuses:\n  ' + problems.join('\n  '));
  }
  return problems;
}

function mkTodayTime(today) {
  return new Date(today.year, today.month, today.day).getTime();
}

/* Per-day flags. The design treats "past" and "outside the viewed month" as two
   independent conditions, which is easy to miss:
     background  → accent only when the day is in the PAST (Jun 7 is washed;
                   Jul 1, a trailing day, is white)
     numeral     → dimmed when the day is past OR outside the month (Jul 1 is
                   white-backed but still dimmed)
   Keying both off one flag gets the trailing days wrong. */
function mkDayCell(d, month, year, today) {
  const inMonth = d.getMonth() === month && d.getFullYear() === year;
  return {
    key: `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`,
    day: d.getDate(),
    // Kept so the add-a-post prompt can name the date without re-parsing `key`.
    monthIndex: d.getMonth(),
    year: d.getFullYear(),
    weekday: d.getDay(),
    inMonth,
    isPast: d.getTime() < mkTodayTime(today),
    isToday: d.getFullYear() === today.year
      && d.getMonth() === today.month
      && d.getDate() === today.day,
  };
}

// "Monday, June 15, 2026" — spelled out for the prompt, so the agent gets an
// unambiguous date rather than a numeric format it has to interpret.
function mkFormatCellDate(cell) {
  return `${MK_WEEKDAYS[cell.weekday]}, ${MK_MONTH_NAMES[cell.monthIndex]} ${cell.day}, ${cell.year}`;
}

/* Builds a month grid padded out to whole weeks, Sunday-first. Returns 35 or 42
   cells depending on how the month falls — June 2026 starts on a Monday and runs
   30 days, so it needs 5 rows, which is what the design shows. */
function mkBuildMonthGrid(year, month, today) {
  const startOffset = new Date(year, month, 1).getDay(); // 0 = Sunday
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cellCount = Math.ceil((startOffset + daysInMonth) / 7) * 7;
  const cells = [];

  for (let i = 0; i < cellCount; i++) {
    cells.push(mkDayCell(new Date(year, month, 1 - startOffset + i), month, year, today));
  }
  return cells;
}

/* Seven columns for the week containing `anchor`, Sunday-first. Same per-day flags
   as the month grid, plus the uppercase weekday label the column headers use. */
function mkBuildWeekGrid(anchor, today) {
  const start = new Date(anchor.getFullYear(), anchor.getMonth(), anchor.getDate() - anchor.getDay());
  const cells = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
    const cell = mkDayCell(d, d.getMonth(), d.getFullYear(), today); // inMonth is moot in week view
    cell.weekdayShort = MK_WEEKDAYS[d.getDay()].slice(0, 3).toUpperCase();
    cells.push(cell);
  }
  return cells;
}

/* "June 7 – 13, 2026", collapsing whatever the two endpoints share. Crossing a
   month gives "June 28 – July 4, 2026"; crossing a year repeats both years. */
function mkWeekRangeLabel(cells) {
  if (!cells.length) return '';
  const a = new Date(cells[0].key.split('-')[0], cells[0].key.split('-')[1], cells[0].day);
  const b = new Date(cells[6].key.split('-')[0], cells[6].key.split('-')[1], cells[6].day);
  const mA = MK_MONTH_NAMES[a.getMonth()];
  const mB = MK_MONTH_NAMES[b.getMonth()];

  if (a.getFullYear() !== b.getFullYear()) {
    return `${mA} ${a.getDate()}, ${a.getFullYear()} – ${mB} ${b.getDate()}, ${b.getFullYear()}`;
  }
  if (a.getMonth() !== b.getMonth()) {
    return `${mA} ${a.getDate()} – ${mB} ${b.getDate()}, ${b.getFullYear()}`;
  }
  return `${mA} ${a.getDate()} – ${b.getDate()}, ${b.getFullYear()}`;
}

document.addEventListener('alpine:init', () => {
  mkAuditPosts();
  mkSeedPostDetail();

  Alpine.store('marketing', {
    weekdays: MK_WEEKDAYS,
    monthsShort: MK_MONTHS_SHORT,
    newPostOptions: MK_NEW_POST_OPTIONS,
    editOptions: MK_EDIT_OPTIONS,
    platformOrder: MK_PLATFORM_ORDER,
    viewYear: MK_VIEW.year,
    viewMonth: MK_VIEW.month,
    calendarScope: 'month', // 'month' | 'week'
    setScope(scope) {
      if (scope !== 'month' && scope !== 'week') return;
      this.calendarScope = scope;
      // The month picker only applies to Month view, so don't leave it hanging
      // open over a week grid.
      if (scope === 'week') this.closeMenu('date');
    },
    get isWeekScope() {
      return this.calendarScope === 'week';
    },

    get monthLabel() {
      return `${MK_MONTH_NAMES[this.viewMonth]} ${this.viewYear}`;
    },
    get calendarCells() {
      return mkBuildMonthGrid(this.viewYear, this.viewMonth, MK_TODAY);
    },

    /* ---------- Week view ----------
       Anchored on today rather than the viewed month, since Week is entered to see
       "this week". Navigating weeks isn't wired yet, same as month navigation. */
    weekAnchor: new Date(MK_TODAY.year, MK_TODAY.month, MK_TODAY.day),
    get weekCells() {
      return mkBuildWeekGrid(this.weekAnchor, MK_TODAY);
    },
    // Shown in place of the month label in Week view. Plain text, not a trigger —
    // there's no week picker.
    get weekRangeLabel() {
      return mkWeekRangeLabel(this.weekCells);
    },

    /* ---------- Popovers ----------
       One open-popover key rather than a boolean each, so opening one closes any
       other without needing pairwise bookkeeping. */
    openMenu: null, // null | 'date' | 'filter' | 'newpost' | 'daynew' | 'postedit'
    toggleMenu(name) {
      this.openMenu = this.openMenu === name ? null : name;
      // The year stepper is scratch state — reset it each time the picker opens so
      // it always starts on the month currently in view.
      if (this.openMenu === 'date') this.pickerYear = this.viewYear;
      if (this.openMenu !== 'daynew') this.activeDayKey = null;
    },
    closeMenu(name) {
      if (!name || this.openMenu === name) this.openMenu = null;
    },
    isMenuOpen(name) {
      return this.openMenu === name;
    },

    /* ---------- Per-day "add a post" ----------
       The hover plus opens the same two options as the Create button, but anchored
       to the day so the menu appears where the user clicked. Only one cell's menu
       can be open at a time, so `activeDayKey` plus the shared `openMenu` key is
       enough — no per-cell popover state, and only the open one is in the DOM. */
    activeDayKey: null,
    // Past days get no plus; you can't schedule a post into the past.
    canCreateOn(cell) {
      return !cell.isPast;
    },
    openDayMenu(cell) {
      if (!this.canCreateOn(cell)) return;
      const same = this.openMenu === 'daynew' && this.activeDayKey === cell.key;
      this.openMenu = same ? null : 'daynew';
      this.activeDayKey = same ? null : cell.key;
    },
    isDayMenuOpen(cell) {
      return this.openMenu === 'daynew' && this.activeDayKey === cell.key;
    },
    // Same starter prompts as the Create menu, with the clicked date named so the
    // agent schedules rather than asking when.
    dayPrompt(optionId, cell) {
      const when = mkFormatCellDate(cell);
      if (optionId === 'blog') {
        return `Write a new blog post for me and schedule it for ${when}. Help me settle on a topic and angle first, then draft it.`;
      }
      return `Create a new social media post for me and schedule it for ${when}. Help me pick which listing or topic it should cover, then draft the graphic and caption.`;
    },

    /* ---------- Date selector ----------
       Picking a month is deliberately not wired to the grid yet; the stepper and
       selection highlight are live so the interaction reads correctly. */
    pickerYear: MK_VIEW.year,
    stepPickerYear(delta) {
      this.pickerYear += delta;
    },
    isPickedMonth(index) {
      return this.pickerYear === this.viewYear && index === this.viewMonth;
    },

    /* ---------- Filters ----------
       Post-type filters are real: `visibleTypes` is what the day cells will read to
       decide what to render once post elements land. Holiday region filters are
       present but not applied yet — holidays aren't in the grid data.
       Every post carries a `type`, so filtering is a membership test rather than a
       per-flag branch, which keeps adding a third type (video, ad) a data change. */
    postTypeFilters: [
      { key: 'social', label: 'Social Posts' },
      { key: 'blog', label: 'Blogs' },
    ],
    holidayFilters: [
      { key: 'us', label: 'United States' },
      { key: 'ca', label: 'Canada' },
      { key: 'intl', label: 'International' },
    ],
    activeTypes: ['social', 'blog'],
    activeHolidayRegions: ['us', 'intl'],
    toggleType(key) {
      const i = this.activeTypes.indexOf(key);
      if (i === -1) this.activeTypes.push(key);
      else this.activeTypes.splice(i, 1);
    },
    toggleHolidayRegion(key) {
      const i = this.activeHolidayRegions.indexOf(key);
      if (i === -1) this.activeHolidayRegions.push(key);
      else this.activeHolidayRegions.splice(i, 1);
    },
    showsType(type) {
      return this.activeTypes.includes(type);
    },

    /* ---------- Day content ----------
       Posts run through the Type filter; holidays are returned unfiltered for now
       since the region filter isn't applied to the calendar data yet. */
    postsFor(cell) {
      const posts = MK_POSTS[cell.key];
      if (!posts) return [];
      return posts.filter(p => this.showsType(p.type));
    },
    holidayFor(cell) {
      return MK_HOLIDAYS[cell.key] || null;
    },
    hasContent(cell) {
      return this.postsFor(cell).length > 0 || Boolean(this.holidayFor(cell));
    },
    statusLabel(status) {
      return MK_STATUS_LABELS[status] || status;
    },


    /* Posts awaiting approval, across the whole calendar. Deliberately NOT filtered by
       the Type filter — this is a "how much is waiting on you" count, so hiding blogs
       on the calendar shouldn't make the outstanding work look smaller. */
    get approvalCount() {
      return Object.values(MK_POSTS)
        .flat()
        .filter(p => p.status === 'approval')
        .length;
    },
    // Social uses share-nodes on turquoise, blog uses square-rss on coral.
    typeIcon(type) {
      return type === 'blog' ? 'fa-square-rss' : 'fa-share-nodes';
    },
    // Count of filters currently narrowing the view. Not surfaced anywhere yet —
    // the design's Filter button carries no badge, and adding one would show a
    // count on first load, since Canada starts unchecked to match the design.
    // Kept here for whenever we decide how to indicate "the calendar is filtered".
    get filterCount() {
      return (this.postTypeFilters.length - this.activeTypes.length)
        + (this.holidayFilters.length - this.activeHolidayRegions.length);
    },

    /* =====================================================================
       Post preview modal
       =====================================================================
       One modal covers all fifteen Figma frames. They share a header / body /
       footer skeleton, and the variation is small enough to express as data:

         which body    social-global | social-per-platform | blog   (below)
         error banner   status === 'error' only
         footer         per status, via postFooter
         title          Preview Post, except published (Post Performance
                        for social, View Post for blog)

       Two frames in that matrix collapse: draft and scheduled are pixel-
       identical in both types (verified against the exported frames), and
       social published is identical between global and per-platform. */
    activePost: null,
    activePlatform: null,   // which platform tab is selected
    mediaIndex: 0,          // carousel position
    blogExpanded: false,    // "show full post"

    openPost(post) {
      if (!post) return;
      this.activePost = post;
      this.activePlatform = post.type === 'social' ? post.platforms[0] : null;
      this.mediaIndex = 0;
      this.blogExpanded = false;
      this.openMenu = null;
      this.activeDayKey = null;
    },
    closePost() {
      this.activePost = null;
      this.openMenu = null;
    },
    get isPostOpen() {
      return Boolean(this.activePost);
    },

    /* Per-platform bodies also apply to every published social post — engagement
       is reported per platform, which is why Figma's global and per-platform
       Published frames are the same drawing. */
    get postIsPerPlatform() {
      const p = this.activePost;
      if (!p || p.type !== 'social') return false;
      return p.editMode === 'per-platform' || p.status === 'published';
    },
    // Post Performance is a report, not a preview: no footer, and stats replace
    // the publish-date field.
    get postIsPerformance() {
      const p = this.activePost;
      return Boolean(p) && p.type === 'social' && p.status === 'published';
    },
    get postModalTitle() {
      const p = this.activePost;
      if (!p) return '';
      if (p.status !== 'published') return 'Preview Post';
      return p.type === 'blog' ? 'View Post' : 'Post Performance';
    },
    /* Only two variants carry a subtitle, and it isn't arbitrary: a published post
       states when it went out, and a per-platform social post states when it's due,
       because its tabbed body has no room for a Publish Date field. The global
       social and blog bodies both show that date as a field instead. */
    get postModalSubtitle() {
      const p = this.activePost;
      if (!p) return '';
      if (p.status === 'published') {
        return p.type === 'blog' ? '' : `Published ${p.publishDateShort}`;
      }
      if (this.postIsPerPlatform) return `Scheduled to post ${p.publishDateShort}`;
      return '';
    },
    get postShowsError() {
      return Boolean(this.activePost) && this.activePost.status === 'error';
    },
    postErrorMessage: 'This post failed to publish at its scheduled date and time. You can either publish the post now, delete it, or edit the post to choose a new publish date.',

    /* Footer buttons per status. `null` means no footer at all (Post Performance).
       `editIsPrimary` covers draft and scheduled, where there's no third action, so
       Edit becomes the filled button instead of the outlined one. */
    get postFooter() {
      const p = this.activePost;
      if (!p || this.postIsPerformance) return null;
      const byStatus = {
        approval:  { primary: 'Approve' },
        draft:     { editIsPrimary: true },
        scheduled: { editIsPrimary: true },
        error:     { primary: 'Publish Now' },
        published: { primary: 'View on Site', primaryIcon: 'fa-arrow-up-right-from-square' },
      };
      return {
        // Blogs archive, social posts delete — a published blog stays on the site.
        secondary: p.type === 'blog' ? 'Archive' : 'Delete',
        primary: null,
        primaryIcon: null,
        editIsPrimary: false,
        ...(byStatus[p.status] || {}),
      };
    },

    platformMeta(key) {
      return MK_PLATFORMS[key] || { label: key, icon: 'fa-share-nodes', color: '#666666', account: '' };
    },
    selectPlatform(key) {
      this.activePlatform = key;
      this.mediaIndex = 0; // each platform has its own media set
    },
    /* The selected platform's content, falling back to the post-level caption and
       media. A per-platform post only overrides the platforms it actually differs
       on, so most tabs read through to the shared values. */
    get platformContent() {
      const p = this.activePost;
      if (!p) return { caption: '', media: [], pages: [], stats: null };
      const per = p.perPlatform[this.activePlatform] || {};
      return {
        caption: per.caption || p.caption,
        media: per.media || p.media,
        pages: per.pages || p.pages || [{ name: this.platformMeta(this.activePlatform).account }],
        stats: per.stats || p.stats || null,
      };
    },

    /* ---------- Media carousel ----------
       Blogs get a single static image (no chevrons, no dots) — that's the design.
       Social gets the active platform's set when per-platform, the shared set
       otherwise. */
    get postMedia() {
      const p = this.activePost;
      if (!p) return [];
      if (p.type === 'blog') return p.thumb ? [p.thumb] : [];
      return this.postIsPerPlatform ? this.platformContent.media : p.media;
    },
    get currentMedia() {
      return this.postMedia[this.mediaIndex] || null;
    },
    get hasMediaCarousel() {
      return this.postMedia.length > 1;
    },
    stepMedia(delta) {
      const n = this.postMedia.length;
      if (!n) return;
      this.mediaIndex = (this.mediaIndex + delta + n) % n; // wraps both directions
    },

    /* ---------- Blog content ----------
       Collapsed shows the opening paragraphs and a "show full post" toggle, so a
       long body doesn't make the modal taller than the viewport. */
    get blogParagraphs() {
      const p = this.activePost;
      if (!p || p.type !== 'blog') return [];
      return this.blogExpanded ? p.content : p.content.slice(0, 2);
    },
    get blogHasMore() {
      const p = this.activePost;
      return Boolean(p) && p.type === 'blog' && p.content.length > 2;
    },

    // Stat tiles, in the order the design lays them out.
    get postStats() {
      const s = this.postIsPerPlatform ? this.platformContent.stats : (this.activePost && this.activePost.stats);
      if (!s) return [];
      return [
        { key: 'interactions', label: 'Interactions', value: s.interactions },
        { key: 'likes', label: 'Likes & Reactions', value: s.likes },
        { key: 'comments', label: 'Comments', value: s.comments },
        { key: 'shares', label: 'Shares', value: s.shares },
        { key: 'saves', label: 'Saves', value: s.saves },
      ];
    },
    get postPages() {
      if (!this.activePost) return [];
      return this.postIsPerPlatform ? this.platformContent.pages : (this.activePost.pages || []);
    },

    /* The Edit menu's two routes both hand off to the Coordinator, so they read as
       a prompt the same way the Create menu does. Returns the prompt; the caller
       closes the modal and starts the chat. */
    editPrompt(optionId) {
      const p = this.activePost;
      if (!p) return '';
      const what = p.type === 'blog'
        ? `the blog post “${p.title}”`
        : `the social post scheduled for ${p.dateLabel}`;
      if (optionId === 'marketer') {
        return `Open ${what} in Marketer so I can edit it directly.`;
      }
      return `Let's edit ${what} together. Walk me through what you'd change and why, then show me the revision.`;
    },
  });
});
