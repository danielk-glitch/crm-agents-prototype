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

  Alpine.store('marketing', {
    weekdays: MK_WEEKDAYS,
    monthsShort: MK_MONTHS_SHORT,
    newPostOptions: MK_NEW_POST_OPTIONS,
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
    openMenu: null, // null | 'date' | 'filter' | 'newpost' | 'daynew'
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
  });
});
