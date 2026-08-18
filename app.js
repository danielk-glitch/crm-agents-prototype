/* ---------- Demo chat flows (ported from shared/gabbi-drawer.js) ----------
   Fake response flows used to demo the AI chat surface: a "Simulate response" button
   on the loading bubble opens a picker of these flows so any of the four can be
   previewed on demand, rather than the drawer always resolving to a fixed canned reply. */

// Light-touch verb mapping — turns the user's prompt into a contextual loading status.
const LOADER_VERB_PAIRS = [
  ['reach out', 'Reaching out'],
  ['re-engage', 'Re-engaging'],
  ['reengage', 'Re-engaging'],
  ['draft', 'Drafting'],
  ['write', 'Writing'],
  ['find', 'Finding'],
  ['show', 'Showing'],
  ['schedule', 'Scheduling'],
  ['send', 'Sending'],
  ['qualify', 'Qualifying'],
  ['book', 'Booking'],
  ['create', 'Creating'],
  ['update', 'Updating'],
  ['refresh', 'Refreshing'],
  ['surface', 'Surfacing'],
  ['score', 'Scoring'],
  ['coordinate', 'Coordinating'],
  ['identify', 'Identifying'],
  ['segment', 'Segmenting'],
  ['generate', 'Generating'],
  ['pull', 'Pulling'],
  ['ping', 'Pinging'],
  ['pick', 'Picking'],
];

const DEMO_OPTIONS = [
  { id: 'basic', icon: 'fa-comment', label: 'Basic answer' },
  { id: 'followup', icon: 'fa-circle-question', label: 'Follow up questions' },
  { id: 'tool', icon: 'fa-wrench', label: 'Tool call flow demo' },
  { id: 'approval-v2', icon: 'fa-paper-plane', label: 'Final send approval flow' },
  { id: 'post-approval', icon: 'fa-calendar-check', label: 'Post approval cards' },
];

const FOLLOWUP_QUESTIONS = [
  {
    text: 'When should I send the campaign?',
    options: [
      { text: 'Tomorrow at 9am — peak open rate', recommended: true },
      { text: 'Friday morning' },
      { text: 'Spread it over 3 days' },
    ],
  },
  {
    text: 'Who should the campaign target?',
    options: [
      { text: 'All 247 households in 98052', recommended: true },
      { text: "Just first-time buyer prospects" },
      { text: "Leads I haven't contacted in 30+ days" },
    ],
  },
  {
    text: 'Which tone fits this audience?',
    options: [
      { text: 'Warm and conversational', recommended: true },
      { text: 'Direct with a clear CTA' },
      { text: 'Light-touch, no CTA' },
    ],
  },
];

/* ===========================================================================
   Suggested automations — the "Plan Automation" flow
   ===========================================================================
   Each entry backs one Routine Card on the Automations settings page's Suggested
   tab. Clicking Plan Automation opens the drawer on a fresh Coordinator chat named
   "Create New Automation - <name>", sends `prompt` as the user's opening message,
   and then walks `questions` through the existing follow-up takeover before landing
   an approval card.

   The questions are what turns a one-line prompt into an automation: each one pins
   down a decision the agent would otherwise have to guess, and the answers are what
   get written into the approval card's Instructions. Recommended options are the
   first in each list, matching the follow-up UI's convention.

   Content follows Figma "Automations" (10854:57447) for the cards and the
   "Weekly Social Post Schedule" thread (10857:58553) for the scripted exchange. */
const AUTOMATION_PLANS = {
  'new-listing-social': {
    name: 'New Listing Social Post',
    group: 'Marketing',
    trigger: 'New Listing',
    prompt: 'Generate a social media post on all of my accounts celebrating the new listing.',
    questions: [
      {
        text: 'Which accounts should it post to?',
        options: [
          { text: 'All connected accounts', recommended: true },
          { text: 'Facebook and Instagram only' },
          { text: 'Just my business page' },
        ],
      },
      {
        text: 'What should the post lead with?',
        options: [
          { text: "The listing's hero photo", recommended: true },
          { text: 'A carousel of the full photo gallery' },
          { text: 'A branded "Just Listed" graphic' },
        ],
      },
      {
        text: 'Should it wait for your review before publishing?',
        options: [
          { text: 'Yes — send it to me for approval', recommended: true },
          { text: 'No — publish it automatically' },
        ],
      },
    ],
  },

  'sold-listing-social': {
    name: 'Sold Listing Social Post',
    group: 'Marketing',
    trigger: 'Sold Listing',
    prompt: 'Whenever a listing gets sold, generate a social post on all of my accounts celebrating the sale.',
    questions: [
      {
        text: 'Should the post include the sale price?',
        options: [
          { text: 'No — celebrate without the numbers', recommended: true },
          { text: 'Yes, include the sale price' },
          { text: 'Only when it sold over asking' },
        ],
      },
      {
        text: 'Who should the post credit?',
        options: [
          { text: 'Me and the sellers', recommended: true },
          { text: 'Just our team' },
          { text: 'Me, the sellers, and the co-op agent' },
        ],
      },
      {
        text: 'Should it wait for your review before publishing?',
        options: [
          { text: 'Yes — send it to me for approval', recommended: true },
          { text: 'No — publish it automatically' },
        ],
      },
    ],
  },

  'open-house-social': {
    name: 'Open House Social Post',
    group: 'Marketing',
    trigger: 'New Open House',
    prompt: 'Whenever an open house is added in Brivity, create a social post inviting people to the property.',
    questions: [
      {
        text: 'When should it post?',
        options: [
          { text: 'Three days ahead, then again that morning', recommended: true },
          { text: 'As soon as the open house is added' },
          { text: 'The day before' },
        ],
      },
      {
        text: 'What should the caption lead with?',
        options: [
          { text: 'Date, time, and address', recommended: true },
          { text: "The property's best features" },
          { text: 'A question, to draw comments' },
        ],
      },
      {
        text: 'Should it wait for your review before publishing?',
        options: [
          { text: 'Yes — send it to me for approval', recommended: true },
          { text: 'No — publish it automatically' },
        ],
      },
    ],
  },

  // The scripted example in Figma. Questions and their wording come from that thread.
  'weekly-social': {
    name: 'Weekly Social Post Schedule',
    group: 'Marketing',
    trigger: 'Every Monday at 7 AM',
    prompt: 'Every Monday morning at 7 AM, create 5 to 7 social posts about the local market, buyer and seller guides, and our team. Schedule them throughout the week.',
    questions: [
      {
        text: 'What platforms would you like to post on?',
        options: [
          { text: 'Facebook and Instagram', recommended: true },
          { text: 'All connected accounts' },
          { text: 'Just Facebook' },
        ],
      },
      {
        text: 'Would you like to feature both video and image based posts?',
        options: [
          { text: 'No — only images', recommended: true },
          { text: 'Both video and images' },
          { text: 'Video only' },
        ],
      },
      {
        text: 'Should I use templates from Marketer, or generate the graphics on the fly?',
        options: [
          { text: 'Only use Marketer templates', recommended: true },
          { text: 'Generate the graphics on the fly' },
          { text: 'A mix of both' },
        ],
      },
    ],
  },

  'weekly-blog': {
    name: 'Weekly Blog Schedule',
    group: 'Marketing',
    trigger: 'Every Monday at 7 AM',
    prompt: 'Every Monday at 7 AM, write a blog post that engages readers in my local service area.',
    questions: [
      {
        text: 'How long should each post be?',
        options: [
          { text: '800–1,200 words', recommended: true },
          { text: 'A short 400-word update' },
          { text: 'A long-form 2,000-word guide' },
        ],
      },
      {
        text: 'Where should the topics come from?',
        options: [
          { text: 'Local market data and neighborhood news', recommended: true },
          { text: 'The buyer and seller questions I get most' },
          { text: "Whatever's trending in my service area" },
        ],
      },
      {
        text: 'Should it publish automatically once written?',
        options: [
          { text: 'No — send it to me for approval', recommended: true },
          { text: 'Yes, publish it' },
        ],
      },
    ],
  },
};

/* ===========================================================================
   Created automations — the Chats sidebar's Automations entry
   ===========================================================================
   Implements Figma 10953:24863: the Chats sidebar gains an "Automations" row above
   the chat sections, which drills into a list of the automations that exist, and
   picking one opens its thread.

   An automation's thread is just a chat: same object shape, same renderer, with
   `run-divider` messages marking where one run ends and the next begins. That's why
   there's no separate thread component — selecting an automation only sets
   selectedChatId, and the composer, header and scroller all keep working.

   Automations live in their own `automationIds` list rather than chatSidebarOrder, so
   they stay out of All Chats and out of chat search.

   `state` drives the leading dot and the entry row's summary:
     new     an unread run is waiting            (counts toward the badge)
     error   the last run failed                 (counts toward the badge)
     ok      ran fine, nothing to look at
     paused  not currently running               (muted dot)

   Every run carries a divider, including the earliest. The design only draws one
   above the latest run, leaving the run before it unlabelled — fine in a static frame
   scrolled to the bottom, but in a real thread you can't tell what you're looking at. */
const AUTOMATION_THREADS = [
  /* The scripted example from Figma 10958:25323: a run that produced a batch of posts
     needing approval. First in the list because it's the one worth opening. */
  {
    id: 'auto-weekly-posts',
    name: 'Weekly Post Schedule',
    schedule: 'Every Monday at 7:00 AM',
    state: 'new',
    runs: [
      {
        label: 'Previous run · Mon Jun 1, 7:00 AM',
        messages: [
          { type: 'ai', text: '7 posts drafted and scheduled across the week. You approved six and asked me to redo the Thursday one.' },
          { type: 'ai', text: "All good, I've made those edits for you." },
        ],
      },
      {
        label: 'Latest run · Today 7:00 AM',
        messages: [
          { type: 'ai', text: 'Here are 7 social media posts ready for your approval' },
          () => mkPostApproval({
            headline: 'Monday Social Post',
            editMode: 'global',
            intro: 'The first post, which is set to publish later today, will be about your new listing at 1313 Alaska Drive.',
          }),
          () => mkPostApproval({
            headline: 'Tuesday Social Post',
            editMode: 'per-platform',
            publishDate: 'August 10, 2026 at 8:15 AM',
            intro: 'Tuesday’s post is a market snapshot. I wrote it per platform — LinkedIn and X read differently from the rest.',
            caption: 'Bellingham’s median sale price held in the mid-$600,000s through June, with more homes on the market than this time last year.',
            perPlatform: {
              x: { caption: 'Bellingham median sale price: still mid-$600Ks in June. More inventory than last year. #pnwrealestate' },
              linkedin: { caption: 'June data has Bellingham’s median sale price holding in the mid-$600,000s, with inventory up year over year. For sellers that means pricing matters more than it did in 2024; for buyers it means room to compare. Happy to walk through what it means for a specific street.' },
            },
          }),
        ],
      },
    ],
  },
  {
    id: 'auto-daily-leads',
    name: 'Daily Lead Follow-up',
    schedule: 'Mon-Fri · 8:00 AM',
    state: 'new',
    runs: [
      {
        label: 'Previous run · Yesterday 8:00 AM',
        messages: [
          { type: 'ai', text: '6 leads had gone quiet for three days or more. I drafted a follow-up for each and sent them — Marcus Chen and Dana Whitfield both replied within the hour.' },
          { type: 'user', text: 'nice. loop me in if anyone asks about financing' },
          { type: 'ai', text: "Will do — I'll route financing questions straight to you instead of answering them myself." },
        ],
      },
      {
        label: 'Latest run · Today 8:00 AM',
        messages: [
          { type: 'ai', text: '9 leads to follow up with today: 3 are new from the Maple Dr open house, and 6 have gone quiet since last week. Drafts are ready for all nine.' },
          { type: 'user', text: 'send the open house ones, hold the rest for now' },
          { type: 'ai', text: 'Sent the three open-house follow-ups. The other six are saved as drafts — want me to revisit them Thursday if they still have not replied?' },
        ],
      },
    ],
  },
  {
    id: 'auto-pipeline-review',
    name: 'Weekly Pipeline Review',
    schedule: 'Mondays · 9:00 AM',
    state: 'new',
    runs: [
      {
        label: 'Previous run · Mon Jun 1, 9:00 AM',
        messages: [
          { type: 'ai', text: '14 active deals. Two are past their inspection deadline: 88 Birch St and 212 Birchwood Ln. Everything else is on schedule.' },
          { type: 'user', text: 'whats holding up birch st' },
          { type: 'ai', text: "The inspection report came back on the 28th and the repair addendum hasn't been sent yet. That one's on our side." },
        ],
      },
      {
        label: 'Latest run · Mon Jun 8, 9:00 AM',
        messages: [
          { type: 'ai', text: '16 active deals, up two from last week. 88 Birch St cleared its addendum. One new risk: 3301 Harbor View Ct has an appraisal due Friday with no appointment booked yet.' },
          { type: 'user', text: 'book it and tell the sellers' },
          { type: 'ai', text: "Appraisal is booked for Thursday at 2 pm and I've let the Harbor View sellers know. I'll confirm once the appraiser checks in." },
        ],
      },
    ],
  },
  {
    id: 'auto-listing-alert',
    name: 'New Listing Alert',
    schedule: 'Event-triggered (MLS)',
    state: 'error',
    runs: [
      {
        label: 'Previous run · Sat Jun 6, 11:42 AM',
        messages: [
          { type: 'ai', text: '2 new listings matched your saved searches in Bellingham. I sent both to the buyers watching that price band — 7 contacts in total.' },
        ],
      },
      {
        label: 'Latest run · Today 6:14 AM',
        messages: [
          { type: 'ai', text: "I couldn't finish this run. The MLS feed returned an authentication error, so I never got the new listings and nothing was sent. Reconnecting the MLS credentials under Tools & Connectors should clear it — want me to retry after that?" },
        ],
      },
    ],
  },
  {
    id: 'auto-price-drop',
    name: 'Price Drop Notification',
    schedule: 'Event-triggered',
    state: 'paused',
    runs: [
      {
        label: 'Last run before pausing · Fri May 29, 3:20 PM',
        messages: [
          { type: 'ai', text: '90 Sunset Ter dropped to $649,000. I notified the 11 buyers who had it saved.' },
          { type: 'user', text: "let's pause this one, it's too noisy during the spring rush" },
          { type: 'ai', text: "Paused. It won't run again until you turn it back on, and I'll keep tracking the drops so you can catch up when you do." },
        ],
      },
    ],
  },
];

/* Flattens each automation's runs into one message list, putting a `run-divider`
   ahead of every run. The divider is a message rather than a wrapper so the thread
   stays a flat array — which is what the scroller, the search indexer and the
   composer all already assume. */
function mkAutomationChats() {
  const out = {};
  AUTOMATION_THREADS.forEach(auto => {
    const messages = [];
    auto.runs.forEach(run => {
      messages.push({ type: 'run-divider', label: run.label });
      // A run entry may be a plain message or a thunk. Thunks are for messages that
      // carry their own mutable state — an approval card owns its carousel position
      // and selected tab, so each one has to be built fresh rather than shallow-copied
      // from a shared literal.
      run.messages.forEach(m => messages.push(typeof m === 'function' ? m() : { ...m }));
    });
    out[auto.id] = {
      name: auto.name,
      role: 'automation',
      actions: [],
      messages,
      // Shown in the thread header next to the title.
      schedule: auto.schedule,
    };
  });
  return out;
}

/* ===========================================================================
   Post approval cards — Figma "Social Media Approval Card" (10746:13684)
   ===========================================================================
   Shown in a thread whenever the agent produces a post that needs a decision, whether
   the user asked for it in chat or an automation run created it. The card carries the
   whole artifact (date, destinations, media, caption) so approving never requires
   opening anything else.

   Two designed variants, keyed off the post's edit mode — the same global vs
   per-platform split the calendar's preview modal uses:
     global        one caption and media set, destinations as a flat list
     per-platform  a tab strip, each tab with its own destinations/media/caption

   One detail differs from the preview modal: here the per-platform strip groups
   Facebook and Instagram into a single "Meta" tab, so it's four tabs rather than five.
   That's what the component draws, so that's what MK_APPROVAL_TABS encodes.

   The blog variant is NOT in the Figma file — it's derived from the blog body of the
   preview modal plus the "Edit Blog Directly" action, so blog posts created in chat
   have a card too. Flagged here so nobody mistakes it for a designed spec. */
const MK_APPROVAL_TABS = [
  { key: 'meta', label: 'Meta', icon: 'fa-meta', platforms: ['facebook', 'instagram'] },
  { key: 'tiktok', label: 'TikTok', icon: 'fa-tiktok', platforms: ['tiktok'] },
  { key: 'linkedin', label: 'LinkedIn', icon: 'fa-linkedin', platforms: ['linkedin'] },
  { key: 'x', label: 'X', icon: 'fa-x-twitter', platforms: ['x'] },
];

/* The connected accounts, for the "Publishing To" rows. Deliberately a second copy of
   marketing.js's MK_PLATFORMS rather than a reference to it: app.js is loaded by all
   fourteen shells and marketing.js by only two, so reaching across would break the
   other twelve the moment an approval card appeared there. */
const APPROVAL_ACCOUNTS = {
  facebook:  { label: 'Facebook',  icon: 'fa-facebook',  color: '#1877F2', account: 'BKT Washington (Feed and Story)' },
  instagram: { label: 'Instagram', icon: 'fa-instagram', color: '#E4405F', account: 'BKT Washington (Feed and Story)' },
  tiktok:    { label: 'TikTok',    icon: 'fa-tiktok',    color: '#111111', account: '@bkt_washington' },
  linkedin:  { label: 'LinkedIn',  icon: 'fa-linkedin',  color: '#0A66C2', account: 'BKT Washington' },
  x:         { label: 'X',         icon: 'fa-x-twitter', color: '#111111', account: '@bkt_washington' },
};

const APPROVAL_MEDIA = [
  'assets/thumb-exterior-dusk.svg', 'assets/thumb-exterior-day.svg',
  'assets/thumb-interior.svg', 'assets/thumb-market-report.svg',
];

const APPROVAL_CAPTION = '✨ Just Listed! ✨ Welcome to 1313 Alaska Drive — a beautifully maintained home that perfectly blends comfort and style. Featuring 2 spacious bedrooms, 3 full bathrooms, and thoughtful design throughout, this home offers flexible living for today’s lifestyle. Priced at $599K, it’s an incredible opportunity to own a standout property in a great location. Whether you’re entertaining guests or enjoying a quiet night in, this home checks all the boxes. #beautifulhome #pnw #realestate';

/* Builds one approval-card message. `overrides` lets a caller vary the parts that
   actually differ between cards (headline, intro, caption, date, edit mode) without
   restating the whole artifact each time. */
function mkPostApproval(overrides = {}) {
  const kind = overrides.kind || 'social';
  return {
    type: 'post-approval',
    kind,
    editMode: overrides.editMode || 'global',
    headline: overrides.headline || (kind === 'blog' ? 'Publish Blog Post' : 'Schedule Social Post'),
    intro: overrides.intro || 'Take a look at the content I’ve created for you. After you approve this post, I’ll go ahead and put it on your calendar for publishing.',
    time: overrides.time || '1h ago',
    unread: overrides.unread !== false,
    state: 'pending',
    // Carousel position and selected platform tab are per-card, so two cards in the
    // same thread don't move together.
    mediaIndex: 0,
    tab: 'meta',
    post: {
      publishDate: overrides.publishDate || 'August 9, 2026 at 12:30 PM',
      title: overrides.title || 'Bellingham Real Estate Market Update',
      caption: overrides.caption || APPROVAL_CAPTION,
      media: overrides.media || APPROVAL_MEDIA.slice(),
      platforms: overrides.platforms || ['facebook', 'instagram', 'tiktok', 'linkedin', 'x'],
      perPlatform: overrides.perPlatform || {},
    },
  };
}

const TOOL_DEMO_SEQUENCE = [
  {
    name: 'SearchListings', durMs: 1500, needsPermission: false,
    params: { area: '98052', propertyType: 'single_family', status: 'active', minBeds: 3, minBaths: 2, priceMax: 750000, daysOnMarketMax: 30, sort: 'days_on_market:asc', limit: 25 },
    result: {
      matched: 42, returned: 25, tookMs: 384,
      listings: [
        { mls: '2298471', address: '14206 NE Park Pl', price: 689000, beds: 4, baths: 2.5, dom: 3 },
        { mls: '2299013', address: '5522 148th Ave NE', price: 725000, beds: 3, baths: 2, dom: 6 },
        { mls: '2297850', address: '11330 NE 63rd St', price: 649000, beds: 3, baths: 2, dom: 11 },
      ],
      facets: { priceBuckets: { '600-650k': 9, '650-700k': 14, '700-750k': 19 } },
    },
  },
  {
    name: 'ComposeCampaign', durMs: 1800, needsPermission: false,
    params: { audienceId: 'aud_98052_active_buyers', listingCount: 25, cadence: '30_day', channels: ['email'], tone: 'warm_professional', template: 'new_listings_digest', personalization: { firstName: true, neighborhood: true } },
    result: {
      campaignId: 'cmp_7f31a9', touchpoints: 5, estOpenRate: 0.41, tookMs: 512,
      drafts: [
        { day: 0, subject: "5 new homes in 98052 you'll want to see" },
        { day: 7, subject: 'Still looking? 3 just dropped in price' },
        { day: 14, subject: 'Your weekend open-house shortlist' },
      ],
    },
  },
  {
    name: 'SendCampaign', durMs: 1800, needsPermission: true,
    permission: { title: 'Send campaign via MailChimp', detail: 'I want to push the drafted 30-day campaign into MailChimp and schedule the first send for tomorrow at 9:00 am.' },
    params: { campaignId: 'cmp_7f31a9', provider: 'mailchimp', listId: '9d2f0c7a41', scheduleFirstSend: '2026-07-28T09:00:00-07:00', doubleOptIn: true },
    result: { status: 'scheduled', providerCampaignId: 'mc_44821', recipients: 247, firstSendAt: '2026-07-28T09:00:00-07:00', tookMs: 921 },
  },
  {
    name: 'UpdateCRM', durMs: 1200, needsPermission: false,
    params: { object: 'campaign', crm: 'brivity', linkTo: { audience: 'aud_98052_active_buyers' }, tags: ['farm-98052', 'q3-2026'], logActivity: true },
    result: { updated: 247, created: { activities: 247, campaignRecord: 1 }, contactsTagged: 247, tookMs: 268 },
  },
];
const TOOL_DEMO_FINAL_SUMMARY = 'Used 4 tools, used MailChimp + Brivity CRM';
const TOOL_DEMO_DENIED_SUMMARY = 'Stopped — permission denied';
const TOOL_DEMO_FINAL_TEXT = "Done! I've drafted and queued the campaign. First send goes out tomorrow at 9:00 am — want to review the touch points?";

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/* Alpine root component for this prototype. Grows as more state gets added. */
function app() {
  return {
    drawerOpen: false,
    touchpointFlattening: false, // true only mid-flatten, so the touchpoint stays visible/animating past drawerOpen flipping true
    _touchpointRestBox: null, // pre-flatten box, captured in openDrawer, so closeDrawer can retarget back to it if interrupted mid-flatten
    sidebarTab: 'chats', // 'jobs' | 'chats'
    sidebarCollapsed: false,
    selectedChatId: null, // starts on the "new chat" empty state
    prefersReducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,

    // Plan & context info panel — mirrors shared/gabbi-drawer.js's V3 right-sidebar
    // pattern: above a width breakpoint it auto-docks alongside the chat pane; below
    // it, the trigger button opens the same content as an anchored popover instead.
    // Width is tracked off the drawer panel's own size (see the ResizeObserver in
    // index.html), not the viewport's, since the drawer is user-resizable.
    infoPanelWide: false,
    infoPanelCollapsed: false, // docked panel was explicitly collapsed back to a trigger button
    infoPanelOpen: false, // popover open state, only meaningful while not docked
    get infoPanelDocked() {
      return this.infoPanelWide && !this.infoPanelCollapsed;
    },
    syncInfoPanelWidth(width) {
      const wide = width >= 1200;
      if (wide === this.infoPanelWide) return;
      this.infoPanelWide = wide;
      this.infoPanelOpen = false; // avoid a stale-open popover reappearing after a dock/undock
    },
    toggleInfoPanel() {
      if (this.infoPanelWide) {
        this.infoPanelCollapsed = false;
      } else {
        this.infoPanelOpen = !this.infoPanelOpen;
      }
    },

    // Chrome opt-in — swaps the drawer's header/pill/icon/body-wrapper styling to
    // match the newer Figma chrome mockup, without touching any agent content below it.
    // Always starts on 'default' — not persisted across reloads, so the
    // prototype's baseline chrome is guaranteed regardless of prior toggling.
    chromeStyle: 'default', // 'default' | 'alt'
    setChromeStyle(style) {
      this.chromeStyle = style;
    },

    // Coordinator pattern opt-in — 'separated' is the original header, where AI
    // Coordinator is its own larger pill beside the ISA/Marketing/Ops group.
    // 'combined' folds it into that same pill group (first, same sizing) and
    // is the default going forward. Always starts on 'combined' — not
    // persisted across reloads, same reasoning as chromeStyle above.
    coordinatorPattern: 'combined', // 'separated' | 'combined'
    setCoordinatorPattern(pattern) {
      this.coordinatorPattern = pattern;
    },

    // Opens the drawer. The touchpoint rests at translateX(0) (flush, right:0)
    // and the panel at rest sits at translateX(100%) — which, since that
    // percentage is of the panel's OWN width, puts the panel's leading (left)
    // edge exactly at that same flush point. So driving the touchpoint from
    // translateX(0) to translateX(-panelWidth) with the identical duration/
    // easing as the panel's own transform keeps the touchpoint's trailing
    // edge glued to the panel's advancing edge for the whole animation, not
    // just the endpoints — both start from a true rendered state, so there's
    // no jump, and no arbitrary nudge/delay tuning needed. (Earlier passes
    // tried a fixed-magnitude nudge run concurrently, then a fully sequential
    // handoff, then a tuned partial-overlap delay — all worked around a
    // mismatch that turns out not to exist once the distance is the panel's
    // real width instead of a guessed value.)
    openDrawer(event) {
      const touchpoint = event.currentTarget;
      const panel = this.$refs.drawerPanel;
      if (this.chromeStyle !== 'alt' || this.prefersReducedMotion || !touchpoint || !panel) {
        this.drawerOpen = true;
        return;
      }

      // Pin the touchpoint's current on-screen position as literal inline
      // top/width/height (replacing its top:50%/translateY(-50%) centering,
      // which can't be transitioned smoothly), so the next frame can flip to
      // the flattened target and transition from a real, painted start state.
      const start = touchpoint.getBoundingClientRect();
      const panelWidth = panel.offsetWidth;
      const startStyle = getComputedStyle(touchpoint);
      this._touchpointRestBox = {
        top: start.top,
        height: start.height,
        width: start.width,
        borderRadius: startStyle.borderRadius,
        paddingLeft: startStyle.paddingLeft,
        paddingRight: startStyle.paddingRight,
        borderLeftWidth: startStyle.borderLeftWidth,
      };
      touchpoint.style.transition = 'none';
      touchpoint.style.top = `${start.top}px`;
      touchpoint.style.height = `${start.height}px`;
      touchpoint.style.width = `${start.width}px`;
      touchpoint.style.transform = 'none';
      touchpoint.classList.add('right-edge-touchpoint--flattening');
      this.touchpointFlattening = true;

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          // .45s, not .32s — matches .drawer-panel--alt-chrome's own slide
          // duration (bumped from the base .32s so the flatten has enough
          // time to actually read as flattening instead of just vanishing
          // under the incoming panel). Must stay equal to the panel's
          // transform duration/easing for the edge-tracking math above to hold.
          touchpoint.style.transition =
            'top .45s var(--easing), width .45s var(--easing), height .45s var(--easing), ' +
            'border-radius .45s var(--easing), padding-left .45s var(--easing), ' +
            'padding-right .45s var(--easing), border-left-width .45s var(--easing), ' +
            'transform .45s var(--easing)';
          touchpoint.style.top = '0';
          touchpoint.style.height = `${panel.offsetHeight}px`;
          touchpoint.style.width = '0';
          touchpoint.style.borderRadius = '0';
          // box-sizing:border-box floors an element's width at its own
          // border+padding sum — zero those out too so the box can actually
          // reach 0 instead of stalling at ~21px (border-left + horizontal
          // padding) partway through the transition.
          touchpoint.style.paddingLeft = '0';
          touchpoint.style.paddingRight = '0';
          touchpoint.style.borderLeftWidth = '0';
          touchpoint.style.transform = `translateX(-${panelWidth}px)`;

          // Same frame the touchpoint's real target values commit, so both
          // transitions start together and stay in lockstep the whole way.
          this.drawerOpen = true;
        });
      });

      const cleanup = (e) => {
        if (e.target !== touchpoint || e.propertyName !== 'width') return;
        touchpoint.removeEventListener('transitionend', cleanup);
        touchpoint.classList.remove('right-edge-touchpoint--flattening');
        touchpoint.style.transition = '';
        touchpoint.style.top = '';
        touchpoint.style.height = '';
        touchpoint.style.width = '';
        touchpoint.style.transform = '';
        touchpoint.style.borderRadius = '';
        touchpoint.style.paddingLeft = '';
        touchpoint.style.paddingRight = '';
        touchpoint.style.borderLeftWidth = '';
        this.touchpointFlattening = false;
      };
      touchpoint.addEventListener('transitionend', cleanup);
    },

    // Escape and the header close button both route here instead of setting
    // drawerOpen directly. If they land mid-flatten, a raw `drawerOpen = false`
    // would leave the touchpoint's in-flight transition to finish "opening" on
    // its own timeline — fully merging into the panel's edge — and only pop
    // back to its normal shape once its own transitionend fires, uncorrelated
    // with the panel already sliding back closed. Instead, retarget the still-
    // transitioning inline styles back to the pre-flatten box captured in
    // openDrawer: CSS retargets an in-progress transition from its current
    // computed value, so this un-flattens in place, and since both start/end
    // states are coincident and it uses the same duration/easing as the
    // panel's own closing transform, the edge-tracking math holds in reverse
    // too (see openDrawer's comment).
    closeDrawer() {
      const touchpoint = this.$refs.touchpoint;
      if (!this.touchpointFlattening || !touchpoint || !this._touchpointRestBox) {
        this.drawerOpen = false;
        return;
      }

      const rest = this._touchpointRestBox;
      touchpoint.style.top = `${rest.top}px`;
      touchpoint.style.height = `${rest.height}px`;
      touchpoint.style.width = `${rest.width}px`;
      touchpoint.style.borderRadius = rest.borderRadius;
      touchpoint.style.paddingLeft = rest.paddingLeft;
      touchpoint.style.paddingRight = rest.paddingRight;
      touchpoint.style.borderLeftWidth = rest.borderLeftWidth;
      touchpoint.style.transform = 'none';

      this.drawerOpen = false;
    },

    activeAgent: 'coordinator', // 'coordinator' | 'isa' | 'marketing' | 'ops' — which agent pill is selected

    // Ops view — scroll-linked reveal for below-the-fold sections (capability tiles,
    // closing CTA band). Root is the panel's own scrollable column, not the viewport,
    // since the drawer scrolls internally. Reduced-motion just shows the end state.
    opsReveal(el) {
      if (this.prefersReducedMotion) { el.classList.add('is-revealed'); return; }
      const root = el.closest('.drawer-ops-scroll');
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            el.classList.add('is-revealed');
            io.unobserve(el);
          }
        });
      }, { root, threshold: 0.2 });
      io.observe(el);
    },

    // ISA view — a lead/contact list + per-contact SMS-style thread. Contact identities/copy
    // are invented (not the Figma mockup's repeated "Jane Doe" placeholder) so the
    // click-to-swap interaction between rows is actually demonstrable.
    selectedContactId: 'contact-1',
    contacts: {
      'contact-1': {
        name: 'Jane Doe', initials: 'JD', texts: 12, emails: 5,
        draft: "Hey Jane! Just a reminder we have our walkthrough appointment at 10:00am today!",
        messages: [
          { type: 'contact', text: "Hi, is the Maple Ave listing still available?" },
          { type: 'mine', text: "Yes it is! Want to grab a showing time this week?" },
          { type: 'contact', text: "Thursday afternoon could work." },
        ],
      },
      'contact-2': {
        name: 'Marcus Chen', initials: 'MC', texts: 8, emails: 2,
        draft: "Hi Marcus, following up on the pre-approval letter — did your lender send it over yet?",
        messages: [
          { type: 'mine', text: "Hi Marcus, just checking in — how's the loan pre-approval coming along?" },
          { type: 'contact', text: "Lender said another day or two." },
        ],
      },
      'contact-3': {
        name: 'Sarah Whitfield', initials: 'SW', texts: 21, emails: 9,
        draft: "Sarah, I found two new listings that match your criteria — want me to send them over?",
        messages: [
          { type: 'contact', text: "Any new listings under $500k in Hillcrest?" },
          { type: 'mine', text: "A couple just came on — sending details now." },
          { type: 'contact', text: "Perfect, thank you!" },
        ],
      },
      'contact-4': {
        name: 'David Kim', initials: 'DK', texts: 3, emails: 1,
        draft: "David, welcome! Let me know what neighborhoods you'd like to focus on.",
        messages: [
          { type: 'mine', text: "Thanks for reaching out — what area are you looking to buy in?" },
        ],
      },
      'contact-5': {
        name: 'Priya Patel', initials: 'PP', texts: 15, emails: 6,
        draft: "Hi Priya, the seller countered at $612k — want to hop on a call to discuss?",
        messages: [
          { type: 'mine', text: "Offer's in — I'll let you know as soon as I hear back." },
          { type: 'contact', text: "Sounds good, keep me posted." },
          { type: 'mine', text: "Seller countered at $612k." },
        ],
      },
      'contact-6': {
        name: 'Tyler Brooks', initials: 'TB', texts: 6, emails: 3,
        draft: "Tyler, are you still interested in the 2-bed on Elm St?",
        messages: [
          { type: 'contact', text: "Is the Elm St unit pet friendly?" },
          { type: 'mine', text: "Yes — small dogs and cats are fine." },
        ],
      },
      'contact-7': {
        name: 'Amara Okafor', initials: 'AO', texts: 18, emails: 4,
        draft: "Amara, just a reminder your inspection is scheduled for Friday at 9am.",
        messages: [
          { type: 'mine', text: "Inspection's confirmed for Friday at 9am." },
          { type: 'contact', text: "Great, I'll be there." },
        ],
      },
      'contact-8': {
        name: 'Liam Sanders', initials: 'LS', texts: 2, emails: 0,
        draft: "Hi Liam, thanks for submitting the rental inquiry — do you have a move-in date in mind?",
        messages: [
          { type: 'contact', text: "Looking for a 2-bed under $2,400/mo." },
        ],
      },
      'contact-9': {
        name: 'Natalie Reyes', initials: 'NR', texts: 27, emails: 11,
        draft: "Natalie, closing is confirmed for next Thursday at 2pm.",
        messages: [
          { type: 'contact', text: "What's left before closing?" },
          { type: 'mine', text: "Just the final walkthrough and wire confirmation." },
          { type: 'contact', text: "Got it, thank you!" },
        ],
      },
      'contact-10': {
        name: 'Omar Haddad', initials: 'OH', texts: 9, emails: 5,
        draft: "Omar, the CMA for your listing is ready whenever you'd like to review it.",
        messages: [
          { type: 'mine', text: "CMA came back — I'd recommend listing around $455k." },
          { type: 'contact', text: "Let's go with that." },
        ],
      },
      'contact-11': {
        name: 'Grace Lindqvist', initials: 'GL', texts: 5, emails: 2,
        draft: "Grace, just checking in after your open house visit — any thoughts?",
        messages: [
          { type: 'mine', text: "Thanks for stopping by the open house Saturday!" },
          { type: 'contact', text: "We liked it a lot, thinking it over." },
        ],
      },
      'contact-12': {
        name: 'Jordan Ellis', initials: 'JE', texts: 4, emails: 2,
        draft: "Hi Jordan! Saw you're looking in 98052 — want me to send a few first-time buyer programs?",
        messages: [
          { type: 'contact', text: "We're just starting to look, still learning the process." },
          { type: 'mine', text: "No rush at all — happy to walk you through first-time buyer programs whenever." },
          { type: 'contact', text: "That'd be great, we're especially curious about down payment assistance." },
        ],
      },
    },
    get activeContact() {
      return this.contacts[this.selectedContactId] || null;
    },

    // Marketing view — a routine/trigger list + the deliverable-card bundle each routine
    // produces. Six distinct routines (not the Figma mockup's repeated "Monday market
    // briefing" placeholders) so the click-to-swap interaction between rows is demonstrable,
    // spanning the three trigger kinds shown in the mock: listing-status (house icon),
    // recurring schedule (refresh icon), and one-time date (date badge).
    selectedRoutineId: 'routine-1',
    marketingRoutines: {
      'routine-1': {
        name: 'Listing Shenanigans', kind: 'house', badge: 4,
        triggerIcon: 'bolt', triggerText: 'When listings go active',
        description: 'Builds a full listing launch package — social posts, mailer, and door hanger — the moment one of your listings goes active.',
        cards: [
          { address: '1847 Maple Ridge Dr', subtitle: 'Maplewood, NJ · Single Family Residence', deliverables: '4 Social Posts, Mailer, Door Hanger, Flyer', target: 'Oct 24, 2025', by: 'Joe' },
          { address: '212 Birchwood Ln', subtitle: 'Fairview, NJ · Townhome', deliverables: '3 Social Posts, Mailer, Yard Sign', target: 'Oct 28, 2025', by: 'Joe' },
          { address: '90 Sunset Ter', subtitle: 'Ridgewood, NJ · Condo', deliverables: '4 Social Posts, Door Hanger, Flyer', target: 'Nov 2, 2025', by: 'Priya' },
          { address: '3301 Harbor View Ct', subtitle: 'Edgewater, NJ · Single Family Residence', deliverables: '5 Social Posts, Mailer, Door Hanger, Flyer, Yard Sign', target: 'Nov 6, 2025', by: 'Joe' },
        ],
      },
      'routine-2': {
        name: 'Withdrawal Win-Back', kind: 'house', badge: 2,
        triggerIcon: 'bolt', triggerText: 'When listings go inactive',
        description: 'Drafts a win-back email and postcard sequence whenever a listing is pulled off market.',
        cards: [
          { address: '58 Ashford Way', subtitle: 'Glen Rock, NJ · Single Family Residence', deliverables: '2 Emails, Postcard', target: 'Sep 30, 2025', by: 'Joe' },
          { address: '14 Country Club Rd', subtitle: 'Ridgewood, NJ · Single Family Residence', deliverables: '2 Emails, Postcard', target: 'Oct 3, 2025', by: 'Priya' },
        ],
      },
      'routine-3': {
        name: 'Monday Market Briefing', kind: 'refresh', badge: 3,
        triggerIcon: 'calendar', triggerText: 'Every Mon · 9:00 AM',
        description: 'Weekly market snapshot — new listings, price changes, and closed sales across your farm areas.',
        cards: [
          { address: 'Maplewood Farm Area', subtitle: 'ZIP 07040 · 42 active listings', deliverables: 'Market Snapshot, Email Digest', target: 'Weekly', by: 'Gabbi' },
          { address: 'Fairview Farm Area', subtitle: 'ZIP 07022 · 18 active listings', deliverables: 'Market Snapshot, Email Digest', target: 'Weekly', by: 'Gabbi' },
          { address: 'Ridgewood Farm Area', subtitle: 'ZIP 07450 · 31 active listings', deliverables: 'Market Snapshot, Email Digest', target: 'Weekly', by: 'Gabbi' },
        ],
      },
      'routine-4': {
        name: 'Quarterly Farm Postcard', kind: 'refresh', badge: 1,
        triggerIcon: 'calendar', triggerText: 'Every 1st of quarter',
        description: 'Sends a quarterly just-sold postcard to your full farm list.',
        cards: [
          { address: 'Full Farm List', subtitle: '1,240 households', deliverables: 'Postcard', target: 'Jan 1, 2026', by: 'Joe' },
        ],
      },
      'routine-5': {
        name: 'Client Anniversary Touch', kind: 'date', dateLabel: { month: 'JUN', day: '16' },
        triggerIcon: 'calendar', triggerText: 'Jun 16, 2026 · one-time',
        description: 'A one-time home-anniversary card for clients who closed on this date last year.',
        cards: [
          { address: 'The Whitfields', subtitle: '21 Hillcrest Ave · Closed Jun 16, 2025', deliverables: 'Card, Email', target: 'Jun 16, 2026', by: 'Joe' },
          { address: 'The Kims', subtitle: '8 Larkspur Ct · Closed Jun 16, 2025', deliverables: 'Card, Email', target: 'Jun 16, 2026', by: 'Priya' },
        ],
      },
      'routine-6': {
        name: 'Fall Newsletter Send', kind: 'date', dateLabel: { month: 'OCT', day: '01' },
        triggerIcon: 'calendar', triggerText: 'Oct 1, 2025 · one-time',
        description: 'One-time fall newsletter blast to the full client list.',
        cards: [
          { address: 'Full Client List', subtitle: '3,402 recipients', deliverables: 'Newsletter Email', target: 'Oct 1, 2025', by: 'Gabbi' },
        ],
      },
      'routine-7': {
        name: '98052 Farm Campaign', kind: 'house', badge: 1,
        triggerIcon: 'bolt', triggerText: 'Drafted by AI Coordinator · in progress',
        description: 'A 30-day farm outreach campaign for 98052 — first-time buyer email plus a follow-up cadence, built from the Coordinator’s sold-listing analysis.',
        cards: [
          { address: '98052 Farm Area', subtitle: 'Redmond, WA · 247 households', deliverables: 'Outreach Email, Landing Page', target: 'Draft · day 2 of 30', by: 'AI Coordinator' },
        ],
      },
    },
    get activeRoutine() {
      return this.marketingRoutines[this.selectedRoutineId] || null;
    },

    // Jobs view — mirrors shared/gabbi-drawer.js's pipeline (Upcoming = queued + scheduled
    // combined, In Progress, Needs Input, Completed, Failed). Ported flat-divider layout
    // rather than Figma's white-capsule grouping, per the "essentially what we had prior"
    // steer for this view's sidebar.
    pipelineSection: 'needs-input',
    pipelineSections: {
      upcoming: { title: 'Upcoming', count: 12, meta: '3 scheduled, 1 queued', sub: 'Scheduled jobs and requests waiting in the queue' },
      'in-progress': { title: 'In Progress', count: 5, meta: '5 tasks running', sub: 'Jobs actively running right now' },
      'needs-input': { title: 'Needs Input', count: 3, meta: 'oldest 18m', sub: 'Jobs paused until you weigh in', unread: true },
      completed: { title: 'Completed', count: 47, meta: '42 today', sub: 'Finished in the last 24 hours, mixed across agents', unread: true },
      failed: { title: 'Failed', count: 2, meta: 'needs review', sub: 'Needs review — these stopped before finishing' },
    },
    get activePipelineSection() {
      return this.pipelineSections[this.pipelineSection];
    },

    composerText: '',
    sendState: 'idle', // 'idle' | 'loading' | 'success'

    // Demo response flows (ported from shared/gabbi-drawer.js) — see the constants
    // above app() (LOADER_VERB_PAIRS, DEMO_OPTIONS, FOLLOWUP_QUESTIONS, TOOL_DEMO_SEQUENCE).
    demoOptions: DEMO_OPTIONS,

    // Suggested automations, rendered as Routine Cards by the Automations settings
    // page. Exposed as a list so the markup is one x-for rather than five copies.
    get suggestedAutomations() {
      return Object.entries(AUTOMATION_PLANS).map(([id, plan]) => ({ id, ...plan }));
    },

    followup: {
      active: false,
      questions: [],
      index: 0,
      collapsed: false,
      answers: [],
      selectedIdx: null,
      writeInText: '',
      // Called with (chat, answers) once every question is answered or skipped, after
      // the summary artifact lands. The automation planner uses it to follow the
      // questions with an approval card; the plain follow-up demo leaves it null.
      onComplete: null,
    },

    approvalV2: {
      active: false,
      state: 'idle', // 'idle' | 'loading' | 'success' | 'exiting'
    },

    /* ---------- Replying to an approval card ----------
       Set by the card's reply arrow, cleared by the chip's × or by sending. While it's
       set, a reply-context chip sits above the composer naming the post being edited —
       that chip exists only in this state, which is the point: the composer is
       otherwise addressed to the thread, not to one post in it. */
    replyTarget: null,
    approvalTabs: MK_APPROVAL_TABS,
    accountMeta(key) {
      return APPROVAL_ACCOUNTS[key] || { label: key, icon: 'fa-share-nodes', color: '#666666', account: '' };
    },

    // Chat search (Chats tab) — mirrors shared/gabbi-drawer.js's setupChatSearch():
    // live, 3-char minimum, scored across title > toolcall/"artifact" > message,
    // recency tiebreak, single best highlighted snippet per chat.
    chatSearchQuery: '',
    chatSearchActive: false, // expands the quickbar's search slot into the full field
    openChatSearch() {
      this.sidebarTab = 'chats'; // results/list below are gated on this tab already
      this.chatSearchActive = true;
      this.filterMenuOpen = false;
      this.$nextTick(() => this.$refs.chatSearchInput && this.$refs.chatSearchInput.focus());
    },
    closeChatSearch() {
      this.chatSearchActive = false;
      this.chatSearchQuery = '';
    },

    // Filter dropdown (Chats tab) — role invoked + actions performed, applied
    // against each chat's role/actions metadata (see chats{} below). Mutually
    // exclusive with chat search so only one popover is open at a time.
    filterMenuOpen: false,
    filterRole: 'all', // 'all' | 'coordinator' | 'isa' | 'marketing' | 'ops'
    filterActions: [],
    roleFilterOptions: [
      { key: 'all', label: 'All' },
      { key: 'coordinator', label: 'Coordinator' },
      { key: 'isa', label: 'ISA' },
      { key: 'marketing', label: 'Marketing' },
      { key: 'ops', label: 'Ops' },
    ],
    actionFilterOptions: [
      { key: 'texted', label: 'Leads texted' },
      { key: 'emailed', label: 'Emails sent' },
      { key: 'campaign', label: 'Marketing campaigns generated' },
      { key: 'images', label: 'Images generated' },
      { key: 'documents', label: 'Documents generated' },
      { key: 'mls', label: 'MLS updates' },
    ],
    toggleFilterMenu() {
      this.filterMenuOpen = !this.filterMenuOpen;
      if (this.filterMenuOpen) this.closeChatSearch();
    },
    closeFilterMenu() {
      this.filterMenuOpen = false;
    },
    setFilterRole(key) {
      this.filterRole = key;
    },
    toggleFilterAction(key) {
      const i = this.filterActions.indexOf(key);
      if (i === -1) this.filterActions.push(key);
      else this.filterActions.splice(i, 1);
    },
    clearFilters() {
      this.filterRole = 'all';
      this.filterActions = [];
    },
    get filtersActive() {
      return this.filterRole !== 'all' || this.filterActions.length > 0;
    },
    get filterActiveCount() {
      return (this.filterRole !== 'all' ? 1 : 0) + this.filterActions.length;
    },
    chatMatchesFilters(id) {
      if (!this.filtersActive) return true;
      const chat = this.chats[id];
      if (!chat) return false;
      if (this.filterRole !== 'all' && (chat.role || 'coordinator') !== this.filterRole) return false;
      if (this.filterActions.length > 0) {
        const actions = chat.actions || [];
        if (!this.filterActions.some(a => actions.includes(a))) return false;
      }
      return true;
    },
    get hasVisiblePinnedChats() {
      return ['pin-1', 'pin-2', 'pin-3'].some(id => this.chatMatchesFilters(id));
    },
    get hasVisibleAllChats() {
      const staticIds = ['all-1', 'all-2', 'all-3', 'all-4', 'all-5', 'all-6', 'all-7', 'all-8', 'all-9', 'all-10', 'all-11'];
      return this.newChatIds.some(id => this.chatMatchesFilters(id)) || staticIds.some(id => this.chatMatchesFilters(id));
    },
    get noFilteredChats() {
      return this.filtersActive && !this.hasVisiblePinnedChats && !this.hasVisibleAllChats;
    },
    chatSidebarOrder: [
      'pin-1', 'pin-2', 'pin-3',
      'all-1', 'all-2', 'all-3', 'all-4', 'all-5', 'all-6', 'all-7', 'all-8', 'all-9', 'all-10', 'all-11',
    ],

    /* ---------- Automations in the Chats sidebar ----------
       Two views of the same sidebar: 'chats' is the normal list with an Automations
       entry row on top, 'automations' is that row drilled into. Deliberately not a
       third sidebarTab — Jobs/Chats is a persistent toggle, this is a drill-down that
       the breadcrumb comes back out of.
       Kept out of chatSidebarOrder so automations don't leak into All Chats or search;
       their threads still live in `chats`, since a thread is a chat here. */
    chatsView: 'chats', // 'chats' | 'automations'
    automationIds: AUTOMATION_THREADS.map(a => a.id),
    automationMeta: AUTOMATION_THREADS.reduce((acc, a) => {
      acc[a.id] = { id: a.id, name: a.name, schedule: a.schedule, state: a.state, runCount: a.runs.length };
      return acc;
    }, {}),

    get automationList() {
      return this.automationIds.map(id => this.automationMeta[id]).filter(Boolean);
    },
    // Things wanting attention: unread runs plus failures. Drives the entry row's badge.
    get automationAlertCount() {
      return this.automationList.filter(a => a.state === 'new' || a.state === 'error').length;
    },
    // "2 New · 1 Error" — only the parts that apply, so a quiet list reads "4 automations".
    get automationSummary() {
      const list = this.automationList;
      const parts = [];
      const newCount = list.filter(a => a.state === 'new').length;
      const errCount = list.filter(a => a.state === 'error').length;
      if (newCount) parts.push(`${newCount} New`);
      if (errCount) parts.push(`${errCount} Error${errCount === 1 ? '' : 's'}`);
      if (!parts.length) parts.push(`${list.length} automation${list.length === 1 ? '' : 's'}`);
      return parts.join(' · ');
    },
    get viewingAutomation() {
      return Boolean(this.activeChat) && this.activeChat.role === 'automation';
    },

    openAutomationsList() {
      this.chatsView = 'automations';
      this.sidebarTab = 'chats';
      this.chatSearchQuery = '';
      this.chatSearchActive = false;
    },
    backToAllChats() {
      this.chatsView = 'chats';
      // Leaving the list shouldn't strand the thread of an automation you can no longer
      // see in the sidebar, so drop the selection when one was open.
      if (this.viewingAutomation) this.selectedChatId = null;
    },
    selectAutomation(id) {
      const meta = this.automationMeta[id];
      if (!meta) return;
      this.selectedChatId = id;
      // Opening it is what marks the run as seen; an errored one stays flagged, since
      // reading about a failure doesn't fix it.
      if (meta.state === 'new') meta.state = 'ok';
      this.$nextTick(() => this.scrollThreadToBottom());
    },
    // Chats created via startNewChat() → sendMessage()'s lazy-creation path (mirrors
    // shared/gabbi-drawer.js's addChatSidebarItem(), which inserts at the top of "All
    // chats"). The static <li> rows above cover the seed data; this array is rendered
    // via a small x-for at the top of that same list for chats created at runtime.
    newChatIds: [],

    chats: {
      // An automation's thread is a chat like any other, so it goes in here and the
      // existing renderer handles it — see mkAutomationChats().
      ...mkAutomationChats(),

      'pin-1': {
        name: 'Riverside listing follow-up',
        role: 'ops',
        actions: ['mls'],
        messages: [
          { type: 'user', text: 'Did the Riverside sellers respond to our follow-up email?' },
          { type: 'ai', text: "Yes — they replied this morning. They're ready to move forward with the price reduction we discussed." },
          { type: 'toolcall', label: 'Updated listing status in MLS' },
        ],
      },
      'pin-2': {
        name: 'Q3 buyer nurture sequence',
        role: 'marketing',
        actions: ['emailed', 'campaign'],
        messages: [
          { type: 'user', text: 'Kick off the Q3 nurture sequence for cold buyer leads.' },
          { type: 'ai', text: "Starting now — I'll segment by last activity and stagger the first touch over the next three days." },
          { type: 'inprogress', label: 'Building segment 2 of 4…' },
        ],
      },
      'pin-3': {
        name: 'New lead — Sarah Chen',
        role: 'isa',
        actions: [],
        messages: [
          { type: 'user', text: 'New lead just came in from the Zillow contact form — Sarah Chen.' },
          { type: 'ai', text: "I've qualified her as warm — she's pre-approved and looking in the next 60 days. I think this one's worth a personal call rather than an automated follow-up." },
        ],
      },
      'all-1': {
        name: 'Open house prep — Maple Ave',
        role: 'marketing',
        actions: ['images', 'documents'],
        messages: [
          { type: 'user', text: "Can you help me prep for Saturday's open house at Maple Ave?" },
          { type: 'ai', text: "Sure thing. I'll put together a sign-in sheet, a comps flyer, and a social post draft — want me to schedule reminder posts too?" },
        ],
      },
      'all-2': {
        name: 'Urban outreach initiative - 10234',
        role: 'marketing',
        actions: ['emailed', 'campaign'],
        messages: [
          { type: 'user', text: 'Can you pull together an outreach plan for the Urban Outreach Initiative list?' },
          { type: 'ai', text: "Sure — I'll segment the list by last-contact date, draft a personalized email for each tier, and flag anyone who needs a call instead. Starting with the MLS lookup now." },
          { type: 'toolcall', label: 'Searched MLS for comparable listings' },
          { type: 'inprogress', label: 'Drafting outreach email…', time: 'Just now' },
        ],
      },
      'all-3': {
        name: 'Listing description — 88 Birch St',
        role: 'marketing',
        actions: ['documents'],
        messages: [
          { type: 'user', text: 'Write a listing description for 88 Birch St.' },
          { type: 'ai', text: 'Done — here\'s a draft: "Charming 3-bed craftsman just blocks from downtown, featuring an updated kitchen, private backyard, and original hardwood floors throughout." Want a longer version for the MLS remarks?' },
        ],
      },
      'all-4': {
        name: 'MLS sync error — Hillcrest',
        role: 'ops',
        actions: ['mls'],
        messages: [
          { type: 'ai', text: 'Heads up — the Hillcrest listing failed to sync to MLS. The lot size field is missing a unit.' },
          { type: 'toolcall', label: 'Retried MLS sync — failed (2 of 2 attempts)' },
          { type: 'user', text: 'Can you fix the field and try again?' },
          { type: 'ai', text: "I don't have permission to edit MLS fields directly — you'll need to add the unit before I can retry the sync." },
        ],
      },
      'all-5': {
        name: 'Closing checklist — 42 Ocean Dr',
        role: 'ops',
        actions: ['documents'],
        messages: [
          { type: 'user', text: "What's left on the closing checklist for 42 Ocean Dr?" },
          { type: 'ai', text: 'Just the final walkthrough and the wire transfer confirmation — both are scheduled for Thursday.' },
        ],
      },
      'all-6': {
        name: 'Seller net sheet — Grant Park',
        role: 'ops',
        actions: ['documents'],
        messages: [
          { type: 'user', text: 'Put together a seller net sheet for the Grant Park listing at $625k.' },
          { type: 'ai', text: "Done — after commission, payoff, and closing costs, the sellers should net approximately $541,200. I've attached the full breakdown." },
        ],
      },
      'all-7': {
        name: 'New lead — Marcus Ferreira',
        role: 'isa',
        actions: [],
        messages: [
          { type: 'user', text: 'Another new lead — Marcus Ferreira, submitted the rental inquiry form.' },
          { type: 'ai', text: "He's looking for a 2-bed under $2,400/mo, move-in within 30 days. I'd recommend a quick call — he mentioned a tight timeline in his message." },
        ],
      },
      'all-8': {
        name: 'Referral follow-up — Diaz family',
        role: 'isa',
        actions: ['emailed'],
        messages: [
          { type: 'user', text: 'Did the Diaz family referral get a follow-up yet?' },
          { type: 'ai', text: "Not yet — I have a draft email ready to go whenever you want me to send it." },
        ],
      },
      'all-9': {
        name: 'Comparative market analysis — Elm St',
        role: 'ops',
        actions: ['documents'],
        messages: [
          { type: 'user', text: 'Run a CMA for the Elm St property.' },
          { type: 'ai', text: "Based on 6 comparable sales in the last 90 days, I'd price it between $448,000–$462,000. Full report is ready for review." },
        ],
      },
      'all-10': {
        name: 'Rental market snapshot — Q3',
        role: 'ops',
        actions: ['documents'],
        messages: [
          { type: 'user', text: 'Give me a rental market snapshot for Q3.' },
          { type: 'inprogress', label: 'Pulling comparable rental data…', time: 'Just now' },
        ],
      },
      'all-11': {
        name: 'Vendor outreach — home inspectors',
        role: 'ops',
        actions: ['emailed'],
        messages: [
          { type: 'user', text: 'Reach out to our usual home inspectors to confirm availability for next month.' },
          { type: 'ai', text: "I've drafted outreach messages to all three — want me to send them now or hold for your review?" },
        ],
      },

      // Job-card chats — one per card in the Jobs pane, so "View Chat" (or clicking
      // the card head) has somewhere real to land. Fake data, same shape as above.
      'job-upcoming-1': {
        name: 'Schedule open house follow-ups',
        role: 'isa',
        actions: ['emailed'],
        messages: [
          { type: 'user', text: 'Can you set up follow-ups for everyone who came through the Maple Ave open house?' },
          { type: 'ai', text: "On it — I'll queue personalized follow-up emails for all 22 attendees and send them Monday at 8am unless you'd like to review first." },
          { type: 'toolcall', label: 'Pulled open house sign-in sheet (22 attendees)' },
        ],
      },
      'job-upcoming-2': {
        name: 'Weekly first-time buyer digest',
        role: 'marketing',
        actions: ['emailed', 'campaign'],
        messages: [
          { type: 'user', text: 'Set up a recurring weekly digest for first-time buyer leads.' },
          { type: 'ai', text: 'Done — every Monday at 8am I\'ll send a curated digest of new listings to all 214 first-time buyer leads. Want me to include a market update section too?' },
        ],
      },
      'job-upcoming-3': {
        name: '98052 farm — sold-over-asking update',
        role: 'marketing',
        actions: ['emailed', 'campaign'],
        messages: [
          { type: 'user', text: 'Draft a sold-over-asking update for the 98052 farm list.' },
          { type: 'ai', text: "Scheduled for Friday at 9am — I'll highlight the three recent sales that closed over asking and include a quick market snapshot." },
        ],
      },
      'job-inprogress-1': {
        name: 'Nurture — Amara Okafor',
        role: 'isa',
        actions: ['emailed'],
        messages: [
          { type: 'user', text: 'Kick off the nurture sequence for Amara Okafor.' },
          { type: 'ai', text: "Started — she's on the standard 5-touch sequence. First email went out this morning, next one's scheduled for Thursday." },
          { type: 'inprogress', label: 'Waiting on reply before next touch…', time: 'Just now' },
        ],
      },
      'job-inprogress-2': {
        name: 'Drafting Q1 farm campaign for 98052',
        role: 'marketing',
        actions: ['campaign', 'documents'],
        messages: [
          { type: 'user', text: 'Start drafting the Q1 farm campaign for 98052.' },
          { type: 'ai', text: "Working through it now — postcard copy and the first email are done, I'm on the landing page next (step 2 of 4)." },
          { type: 'inprogress', label: 'Drafting landing page copy…', time: 'Just now' },
        ],
      },
      'job-inprogress-3': {
        name: 'Qualifying 8 new Zillow leads',
        role: 'isa',
        actions: [],
        messages: [
          { type: 'user', text: 'New batch of 8 Zillow leads just came in — can you qualify them?' },
          { type: 'ai', text: "On it — 5 of 8 are done so far. Two look hot (pre-approved, ready to tour this week) — I'll flag those for you separately." },
          { type: 'inprogress', label: 'Qualifying lead 6 of 8…', time: 'Just now' },
        ],
      },
      'job-needsinput-1': {
        name: 'Which subject line should I use?',
        role: 'marketing',
        actions: ['emailed'],
        messages: [
          { type: 'user', text: 'Draft the next buyer nurture email.' },
          { type: 'ai', text: "Draft's ready — I've got three subject line options and need your call on which one to use before I send it." },
        ],
      },
      'job-needsinput-2': {
        name: 'Access Requested — Marcus Lee',
        role: 'isa',
        actions: [],
        messages: [
          { type: 'user', text: "Can you keep Marcus Lee's nurture sequence updated automatically?" },
          { type: 'ai', text: "I can, but I'd need ongoing access to his record to keep it current — want me to go ahead?" },
        ],
      },
      'job-needsinput-3': {
        name: 'Send follow-up email? — Riley Park',
        role: 'isa',
        actions: ['emailed'],
        messages: [
          { type: 'user', text: 'Follow up with Riley Park after the Maple Ave walkthrough.' },
          { type: 'ai', text: 'Drafted — want me to send this follow-up now, or hold it for your review?' },
        ],
      },
      'job-completed-1': {
        name: 'Welcome drip sent to 14 new Zillow leads',
        role: 'isa',
        actions: ['emailed'],
        messages: [
          { type: 'user', text: "Send the welcome drip to this week's new Zillow leads." },
          { type: 'ai', text: 'Done — all 14 leads received the welcome sequence. Open rate so far is 64%, above our usual average.' },
          { type: 'toolcall', label: 'Sent welcome drip to 14 leads' },
        ],
      },
      'job-completed-2': {
        name: 'Listing agreement filed — 1234 Main St',
        role: 'ops',
        actions: ['documents'],
        messages: [
          { type: 'user', text: 'File the signed listing agreement for 1234 Main St.' },
          { type: 'ai', text: 'Filed and logged in the transaction record — let me know if you need the signed copy sent to the sellers too.' },
          { type: 'toolcall', label: 'Filed listing agreement — 1234 Main St' },
        ],
      },
      'job-completed-3': {
        name: 'Daily morning briefing',
        role: 'coordinator',
        actions: [],
        messages: [
          { type: 'ai', text: 'Good morning — here\'s your briefing: 3 new leads overnight, 2 showings today, and the Hillcrest MLS sync still needs your attention.' },
        ],
      },
      'job-failed-1': {
        name: 'Nurture — Grant Ellis',
        role: 'isa',
        actions: ['texted'],
        messages: [
          { type: 'user', text: 'Kick off the nurture sequence for Grant Ellis.' },
          { type: 'ai', text: 'Started, but the first SMS bounced — his carrier rejected the number. Want me to retry or switch him to email-only?' },
          { type: 'toolcall', label: 'SMS send failed — provider rejected number' },
        ],
      },
      'job-failed-2': {
        name: 'DocuSign send to Park family — bounced',
        role: 'ops',
        actions: ['documents'],
        messages: [
          { type: 'user', text: 'Send the DocuSign packet to the Park family.' },
          { type: 'ai', text: "The send bounced — looks like the email on file may be out of date. Want me to retry once you've confirmed it?" },
          { type: 'toolcall', label: 'DocuSign send failed — bounced' },
        ],
      },
    },

    get activeChat() {
      return this.chats[this.selectedChatId] || null;
    },

    escapeHtml(s) {
      return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    },
    escapeRegex(s) {
      return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    },
    highlightText(text, q) {
      const safe = this.escapeHtml(text);
      if (!q) return safe;
      return safe.replace(new RegExp(this.escapeRegex(this.escapeHtml(q)), 'gi'), m => `<mark>${m}</mark>`);
    },
    truncateAround(text, q) {
      const max = 140;
      if (text.length <= max) return text;
      const idx = text.toLowerCase().indexOf(q.toLowerCase());
      if (idx < 0) return text.slice(0, max) + '…';
      const start = Math.max(0, idx - 40);
      const end = Math.min(text.length, idx + q.length + 80);
      let snippet = text.slice(start, end);
      if (start > 0) snippet = '…' + snippet;
      if (end < text.length) snippet = snippet + '…';
      return snippet;
    },

    get chatSearchResults() {
      const q = this.chatSearchQuery.trim();
      if (q.length < 3) return [];
      const needle = q.toLowerCase();
      const out = [];

      this.chatSidebarOrder.forEach((id, idx) => {
        const chat = this.chats[id];
        if (!chat) return;

        let score = 0, snippet = null, source = null;

        if (chat.name.toLowerCase().includes(needle)) {
          score = 100; snippet = chat.name; source = 'title';
        }
        if (score < 60) {
          const hit = chat.messages.find(m => m.type === 'toolcall' && m.label.toLowerCase().includes(needle));
          if (hit) { score = 60; snippet = hit.label; source = 'artifact'; }
        }
        if (score < 30) {
          const hit = chat.messages.find(m => m.text && m.text.toLowerCase().includes(needle));
          if (hit) { score = 30; snippet = hit.text; source = 'message'; }
        }

        if (score > 0) {
          out.push({
            id, score,
            recency: this.chatSidebarOrder.length - idx,
            titleHtml: this.highlightText(chat.name, q),
            snippetHtml: source !== 'title' ? this.highlightText(this.truncateAround(snippet, q), q) : '',
          });
        }
      });

      out.sort((a, b) => (b.score - a.score) || (b.recency - a.recency));
      return out;
    },

    selectSearchResult(id) {
      this.selectedChatId = id;
      this.closeChatSearch();
    },

    // Jobs pane → Chats: used by the card head click target and "View Chat" actions.
    openJobChat(id) {
      this.selectedChatId = id;
      this.sidebarTab = 'chats';
    },

    // ISA "Chat about this lead" → AI Coordinator: opens (or creates) a chat for the active contact.
    openLeadChat() {
      const contact = this.activeContact;
      if (!contact) return;
      const id = `lead-${this.selectedContactId}`;
      if (!this.chats[id]) {
        this.chats[id] = {
          name: `Chat about ${contact.name}`,
          role: 'isa',
          actions: [],
          messages: [
            { type: 'user', text: `Can you help me with ${contact.name}?` },
            { type: 'ai', text: `Sure — I have the full text history with ${contact.name} pulled up. What would you like to do?` },
          ],
        };
      }
      this.selectedChatId = id;
      this.sidebarTab = 'chats';
      this.activeAgent = 'coordinator';
    },

    // Quickbar "New chat" → mirrors shared/gabbi-drawer.js's startNewChat(): deselect
    // the current chat and clear the composer, rather than creating a sidebar entry
    // right away. The entry itself is only created lazily, on first send (sendMessage()).
    startNewChat() {
      this.sidebarTab = 'chats';
      this.selectedChatId = null;
      this.composerText = '';
      this.sendState = 'idle';
      this.$nextTick(() => {
        const ta = this.$refs.composerTextarea;
        if (!ta) return;
        this.autoGrow(ta);
        ta.focus();
      });
    },

    // New-chat empty state → suggestion chip click: drops the prompt into the
    // composer for the user to review/edit rather than sending it immediately.
    useSuggestion(text) {
      this.composerText = text;
      this.$nextTick(() => {
        const ta = this.$refs.composerTextarea;
        if (!ta) return;
        this.autoGrow(ta);
        ta.focus();
      });
    },

    // CSS field-sizing handles this in layout (see .drawer-composer-textarea), which
    // is the only approach that works when the composer is measured while hidden —
    // scrollHeight reads 0 then, which used to pin the box to one line and clip any
    // longer text handed in from another agent tab. Clear the inline height so the
    // stylesheet wins, and keep the measured path for browsers without support.
    autoGrow(el) {
      if (!el) return;
      if (window.CSS && CSS.supports && CSS.supports('field-sizing', 'content')) {
        if (el.style.height) el.style.height = '';
        return;
      }
      el.style.height = 'auto';
      el.style.height = Math.min(el.scrollHeight, 160) + 'px';
    },

    handleComposerEnter(e) {
      if (e.shiftKey) return;
      e.preventDefault();
      this.sendMessage();
    },

    scrollThreadToBottom() {
      const el = this.$refs.thread;
      if (el) el.scrollTop = el.scrollHeight;
    },

    sendMessage() {
      const value = this.composerText.trim();
      if (!value || this.sendState === 'loading') return;

      // New-chat state (selectedChatId cleared by startNewChat()): lazily create the
      // sidebar entry now, titled from this first message — same 38-char truncation
      // shared/gabbi-drawer.js's addChatSidebarItem() uses.
      if (!this.selectedChatId) {
        const id = `new-${this.newChatIds.length + 1}`;
        const title = value.length > 38 ? value.slice(0, 38).trim() + '…' : value;
        this.chats[id] = { name: title, role: 'coordinator', actions: [], messages: [] };
        this.newChatIds.unshift(id);
        this.chatSidebarOrder.unshift(id);
        this.selectedChatId = id;
      }

      const chat = this.activeChat;
      if (!chat) return;

      // Replying to an approval card is its own exchange: the message is about one
      // post, so it carries that post's reference and gets answered directly, rather
      // than dropping into the demo picker the way an open-ended prompt does.
      if (this.replyTarget) {
        this.sendApprovalReply(chat, value);
        return;
      }

      chat.messages.push({ type: 'user', text: value });
      this.composerText = '';
      this.sendState = 'loading';
      chat.messages.push({ type: 'loading', label: this.loadingTextFromPrompt(value) });
      this.$nextTick(() => {
        this.autoGrow(this.$refs.composerTextarea);
        this.scrollThreadToBottom();
      });
    },

    /* Sends an edit request against the post named by the reply chip. The user message
       keeps a copy of the chip's label and excerpt, so scrolling back later still shows
       which post the request was about — the chip itself is gone by then. */
    async sendApprovalReply(chat, value) {
      const target = this.replyTarget;
      chat.messages.push({
        type: 'user',
        text: value,
        replyTo: { label: target.label, excerpt: target.excerpt, thumb: target.thumb },
      });
      this.composerText = '';
      this.replyTarget = null;
      this.sendState = 'loading';
      chat.messages.push({ type: 'loading', label: 'Reworking that post' });
      this.$nextTick(() => {
        this.autoGrow(this.$refs.composerTextarea);
        this.scrollThreadToBottom();
      });

      await new Promise(r => setTimeout(r, 1100));
      chat.messages.pop(); // drop the loader
      this.sendState = 'idle';
      chat.messages.push({ type: 'ai', text: "All good, I've made those edits for you." });
      this.$nextTick(() => this.scrollThreadToBottom());
    },

    // Turns the user's prompt into a contextual "Reaching out…"-style loading label,
    // mirroring shared/gabbi-drawer.js's loadingTextFromPrompt().
    loadingTextFromPrompt(text) {
      const trimmed = (text || '').trim();
      if (!trimmed) return 'Working on it…';
      const lower = trimmed.toLowerCase();
      for (const [verb, ing] of LOADER_VERB_PAIRS) {
        if (lower === verb || lower.startsWith(verb + ' ')) {
          const rest = trimmed.slice(verb.length).trim();
          const short = rest.length > 60 ? rest.slice(0, 60).trim() + '…' : rest;
          return short ? `${ing} ${short}…` : `${ing}…`;
        }
      }
      return 'Working on it…';
    },

    // Prototype-only: "Simulate response" button on the loading bubble — swaps the
    // loading message for a picker of the demo flows below, instead of auto-resolving.
    showDemoPicker(idx) {
      const chat = this.activeChat;
      if (!chat) return;
      chat.messages.splice(idx, 1, { type: 'demo-picker' });
      this.sendState = 'idle';
      this.$nextTick(() => this.scrollThreadToBottom());
    },

    // Demo dispatch — each demo flow renders a different style of agent response.
    // `idx` is the demo-picker message's index, removed before the flow renders its own messages.
    runDemo(idx, demoId) {
      const chat = this.activeChat;
      if (!chat) return;
      chat.messages.splice(idx, 1);
      switch (demoId) {
        case 'basic':
          this.appendBasicAnswer(chat);
          break;
        case 'followup':
          this.startFollowup(chat);
          break;
        case 'tool':
          this.runToolCallDemo(chat);
          break;
        case 'post-approval':
          this.runPostApprovalDemo(chat);
          break;
        case 'approval-v2':
          this.runApprovalV2Demo(chat);
          break;
      }
    },

    appendBasicAnswer(chat) {
      chat.messages.push({ type: 'ai', text: "Great! I've put that together for you. Want me to keep doing this automatically?" });
      this.$nextTick(() => this.scrollThreadToBottom());
    },

    // ============== Follow-up mode (composer transforms into a question UI) ==============
    // `questions` and `onComplete` are optional — the demo picker calls this bare and
    // gets the canned FOLLOWUP_QUESTIONS, while the automation planner passes its own
    // set plus a callback to continue the flow afterwards.
    startFollowup(chat, questions, onComplete) {
      this.followup.questions = questions || FOLLOWUP_QUESTIONS;
      this.followup.index = 0;
      this.followup.collapsed = false;
      this.followup.answers = [];
      this.followup.selectedIdx = null;
      this.followup.writeInText = '';
      this.followup.onComplete = onComplete || null;
      this.followup.active = true;
      this.$nextTick(() => this.scrollThreadToBottom());
    },

    followupSelectPill(idx) {
      this.followup.selectedIdx = idx;
      this.followup.writeInText = '';
    },

    followupWriteInChanged() {
      if (this.followup.writeInText.trim()) this.followup.selectedIdx = null;
    },

    get followupHasAnswer() {
      return this.followup.selectedIdx !== null || this.followup.writeInText.trim().length > 0;
    },

    followupStoreAnswer() {
      const q = this.followup.questions[this.followup.index];
      const answer = this.followup.selectedIdx !== null
        ? q.options[this.followup.selectedIdx].text
        : (this.followup.writeInText.trim() || '(skipped)');
      this.followup.answers[this.followup.index] = {
        q: q.text, answer, pillIdx: this.followup.selectedIdx, writeInText: this.followup.writeInText.trim(),
      };
    },

    // Restores whatever was previously answered for `targetIdx`, or resets to blank —
    // used by prev/next/dot navigation, which (unlike Submit) never searches for gaps.
    followupGoTo(targetIdx) {
      if (targetIdx === this.followup.index) return;
      if (targetIdx < 0 || targetIdx >= this.followup.questions.length) return;
      if (this.followup.selectedIdx !== null || this.followup.writeInText.trim()) this.followupStoreAnswer();
      this.followup.index = targetIdx;
      const stored = this.followup.answers[targetIdx];
      if (stored && stored.pillIdx !== null && stored.pillIdx !== undefined) {
        this.followup.selectedIdx = stored.pillIdx;
        this.followup.writeInText = '';
      } else if (stored && stored.writeInText) {
        this.followup.selectedIdx = null;
        this.followup.writeInText = stored.writeInText;
      } else {
        this.followup.selectedIdx = null;
        this.followup.writeInText = '';
      }
    },

    followupSkip(chat) {
      const q = this.followup.questions[this.followup.index];
      this.followup.answers[this.followup.index] = { q: q.text, answer: '(skipped)', pillIdx: null, writeInText: '' };
      const next = this.followup.index + 1;
      if (next >= this.followup.questions.length) {
        this.followup.active = false;
        this.appendFollowupSummary(chat);
      } else {
        this.followup.index = next;
        const stored = this.followup.answers[next];
        this.followup.selectedIdx = stored && stored.pillIdx != null ? stored.pillIdx : null;
        this.followup.writeInText = stored && stored.writeInText ? stored.writeInText : '';
      }
    },

    // Send tries to finalize, but only if every question has been addressed. If any are
    // still untouched (the user jumped around and left a gap), Send hops to the first
    // unanswered one instead of closing the flow — mirrors shared/gabbi-drawer.js's submit().
    followupSubmit(chat) {
      if (!this.followupHasAnswer) return;
      this.followupStoreAnswer();
      const n = this.followup.questions.length;
      let nextUnanswered = -1;
      for (let step = 1; step <= n; step++) {
        const i = (this.followup.index + step) % n;
        if (!this.followup.answers[i]) { nextUnanswered = i; break; }
      }
      if (nextUnanswered === -1) {
        this.followup.active = false;
        this.appendFollowupSummary(chat);
      } else {
        this.followup.index = nextUnanswered;
        this.followup.selectedIdx = null;
        this.followup.writeInText = '';
      }
    },

    appendFollowupSummary(chat) {
      const answers = this.followup.answers.slice();
      chat.messages.push({ type: 'followup-summary', answers });
      this.followup.collapsed = false;
      const done = this.followup.onComplete;
      this.followup.onComplete = null; // one-shot, so a later plain follow-up isn't hijacked
      if (done) done.call(this, chat, answers);
      this.$nextTick(() => this.scrollThreadToBottom());
    },

    /* ============== Plan an automation ==============
       Entry point for the Suggested tab's "Plan Automation" buttons. Unlike the demo
       picker, this creates the chat itself rather than letting sendMessage() do it
       lazily: the thread needs the automation's name as its title ("Create New
       Automation - Weekly Social Post Schedule"), not the 38-char truncation of the
       opening prompt that sendMessage() would derive. */
    async planAutomation(planId) {
      if (!AUTOMATION_PLANS[planId]) {
        console.warn('[automations] no such plan:', planId);
        return;
      }
      // The id is the map key, so carry it on the plan — the approval card needs it to
      // name the automation it creates.
      const plan = { id: planId, ...AUTOMATION_PLANS[planId] };

      this.drawerOpen = true;
      this.activeAgent = 'coordinator';
      this.sidebarTab = 'chats';
      this.followup.active = false;
      this.approvalV2.active = false;

      const id = `auto-${planId}-${this.newChatIds.length + 1}`;
      this.chats[id] = {
        name: `Create New Automation - ${plan.name}`,
        role: 'coordinator',
        actions: [],
        messages: [{ type: 'user', text: plan.prompt }],
      };
      this.newChatIds.unshift(id);
      this.chatSidebarOrder.unshift(id);
      this.selectedChatId = id;
      this.composerText = '';
      this.sendState = 'idle';

      const chat = this.chats[id];
      this.$nextTick(() => this.scrollThreadToBottom());

      // A beat of thinking before the opener, so it reads as a reply rather than
      // markup that was already there.
      chat.messages.push({ type: 'loading', label: 'Planning this automation' });
      this.$nextTick(() => this.scrollThreadToBottom());
      await new Promise(r => setTimeout(r, 900));
      chat.messages.pop();

      chat.messages.push({
        type: 'ai',
        text: "I can certainly do that for you. Let's plan out this automation — I have a few questions first.",
      });
      this.$nextTick(() => this.scrollThreadToBottom());
      await new Promise(r => setTimeout(r, 350));

      this.startFollowup(chat, plan.questions, (c, answers) => {
        this.appendAutomationApproval(c, plan, answers);
      });
    },

    /* The approval card that closes the flow. Instructions are the original prompt
       plus each answer as its own line — the answers are the whole point of having
       asked, so this is where they end up rather than being dropped once the
       follow-up summary collapses. */
    appendAutomationApproval(chat, plan, answers) {
      const kept = (answers || []).filter(a => a && a.answer && a.answer !== '(skipped)');
      chat.messages.push({
        type: 'automation-approval',
        // Carried so approving can mint the automation's id from the plan it came from.
        planId: plan.id || 'plan',
        title: 'Approve Automation',
        intro: "I've gone ahead and prepared your automation. Ready to add it?",
        name: plan.name,
        trigger: plan.trigger,
        instructions: [plan.prompt, ...kept.map(a => a.answer)],
        state: 'pending', // 'pending' | 'approved' | 'denied'
      });
      this.$nextTick(() => this.scrollThreadToBottom());
    },

    resolveAutomationApproval(msg, chat, decision) {
      if (!msg || msg.state !== 'pending') return;
      msg.state = decision;
      // Approving is what actually creates it, so this is where it joins the
      // Automations list in the Chats sidebar.
      if (decision === 'approved') this.registerAutomation(msg);
      chat.messages.push({
        type: 'ai',
        text: decision === 'approved'
          // Trigger keeps its own casing — it's a label ("New Listing", "Every Monday
          // at 7 AM"), so lowercasing it into the sentence read as a typo.
          ? `Done — “${msg.name}” is live. It'll run on its trigger: ${msg.trigger}. You'll find it under Your Automations, and I'll send anything it produces to you for review.`
          : `No problem — I haven't added “${msg.name}”. The plan is saved in this thread, so tell me what to change and I'll rework it.`,
      });
      this.$nextTick(() => this.scrollThreadToBottom());
    },

    /* Adds a just-approved automation to the Chats sidebar's Automations list, with a
       thread of its own. It has no runs yet, so instead of run history the thread opens
       with what it's waiting for — otherwise clicking straight in lands on nothing.

       Goes to the top of the list, since you've just made it and that's where you'll
       look. State is 'ok' rather than 'new': 'new' means an unread run is waiting, and
       nothing has run yet, so it shouldn't inflate the attention badge. */
    registerAutomation(msg) {
      // The same suggestion can be planned more than once, so the id is de-duped
      // rather than overwriting the earlier automation.
      let id = `auto-${msg.planId}`;
      let n = 2;
      while (this.automationMeta[id]) id = `auto-${msg.planId}-${n++}`;

      this.chats[id] = {
        name: msg.name,
        role: 'automation',
        actions: [],
        schedule: msg.trigger,
        messages: [
          { type: 'run-divider', label: 'Created just now' },
          {
            type: 'ai',
            text: `This automation is set up and waiting on its trigger: ${msg.trigger}. Nothing has run yet — I'll post each run in this thread as it happens.`,
          },
        ],
      };
      this.automationMeta[id] = { id, name: msg.name, schedule: msg.trigger, state: 'ok', runCount: 0 };
      this.automationIds.unshift(id);
      return id;
    },

    /* ============== Post approval cards ============== */

    /* Demo-picker entry: the agent comes back with a batch, one global and one
       per-platform, so both designed variants are on screen at once — and a blog card,
       since a chat can produce either kind. */
    runPostApprovalDemo(chat) {
      chat.messages.push({ type: 'ai', text: 'Here are 3 posts ready for your approval.' });
      chat.messages.push(mkPostApproval({
        headline: 'Schedule Social Post',
        editMode: 'global',
        time: 'just now',
      }));
      chat.messages.push(mkPostApproval({
        headline: 'Schedule Social Post',
        editMode: 'per-platform',
        time: 'just now',
        publishDate: 'August 11, 2026 at 9:00 AM',
        caption: 'Open house this Saturday, 11–2, at 1313 Alaska Drive. Come see the chef’s kitchen in person.',
        perPlatform: {
          x: { caption: 'Open house Sat 11–2 · 1313 Alaska Drive. Come take a look. #pnwrealestate' },
          linkedin: { caption: 'Hosting an open house this Saturday from 11 to 2 at 1313 Alaska Drive. A good look at what mid-$500s buys in this corridor — message me to arrange a private walkthrough instead.' },
        },
      }));
      chat.messages.push(mkPostApproval({
        kind: 'blog',
        time: 'just now',
        publishDate: 'August 12, 2026 at 7:00 AM',
        title: 'What $600k buys you in Bellingham right now',
        intro: 'Here’s the blog post draft. Approve it and I’ll schedule it to publish on your site.',
      }));
      this.$nextTick(() => this.scrollThreadToBottom());
    },

    // Which accounts a card lists. Global shows them all; per-platform shows only the
    // ones belonging to the selected tab, since that tab is what you're reviewing.
    approvalAccounts(msg) {
      if (!msg) return [];
      if (msg.editMode !== 'per-platform') return msg.post.platforms;
      const tab = MK_APPROVAL_TABS.find(t => t.key === msg.tab) || MK_APPROVAL_TABS[0];
      return tab.platforms.filter(p => msg.post.platforms.includes(p));
    },
    // Per-platform cards can override the caption per tab; unset tabs read through to
    // the shared one, same as the calendar's preview modal.
    approvalCaption(msg) {
      if (!msg) return '';
      if (msg.editMode !== 'per-platform') return msg.post.caption;
      const per = msg.post.perPlatform[msg.tab];
      return (per && per.caption) || msg.post.caption;
    },
    approvalMedia(msg) {
      if (!msg) return [];
      if (msg.editMode === 'per-platform') {
        const per = msg.post.perPlatform[msg.tab];
        if (per && per.media) return per.media;
      }
      return msg.post.media;
    },
    approvalStepMedia(msg, delta) {
      const n = this.approvalMedia(msg).length;
      if (!n) return;
      msg.mediaIndex = (msg.mediaIndex + delta + n) % n;
    },
    approvalSelectTab(msg, key) {
      msg.tab = key;
      msg.mediaIndex = 0; // each tab has its own media set
    },

    resolvePostApproval(msg, chat, decision) {
      if (!msg || msg.state !== 'pending') return;
      msg.state = decision;
      msg.unread = false;
      // Approving this card shouldn't leave a reply chip pointing at it.
      if (this.replyTarget && this.replyTarget.msg === msg) this.replyTarget = null;
      const what = msg.kind === 'blog' ? 'blog post' : 'post';
      chat.messages.push({
        type: 'ai',
        text: decision === 'approved'
          ? `Approved — I've put the ${what} on your calendar for ${msg.post.publishDate}.`
          : `Understood, I won't publish that ${what}. Tell me what missed the mark and I'll take another run at it.`,
      });
      this.$nextTick(() => this.scrollThreadToBottom());
    },

    /* The reply arrow. Captures what the chip needs to show rather than a live
       reference to the card's fields, except `msg` — kept so sending can tie the reply
       back to the right card, and so approving can dismiss a stale chip. */
    startApprovalReply(msg) {
      if (!msg) return;
      const media = this.approvalMedia(msg);
      this.replyTarget = {
        msg,
        label: msg.kind === 'blog' ? 'Editing blog post' : 'Editing social post',
        timestamp: msg.post.publishDate,
        excerpt: msg.kind === 'blog' ? msg.post.title : this.approvalCaption(msg),
        thumb: media[msg.mediaIndex] || media[0] || null,
      };
      this.$nextTick(() => {
        const ta = this.$refs.composerTextarea;
        if (!ta) return;
        this.autoGrow(ta);
        ta.focus();
      });
    },
    cancelApprovalReply() {
      this.replyTarget = null;
    },

    // ============== Tool-call chain (with a mid-chain permission gate) ==============
    async runToolCallDemo(chat) {
      chat.messages.push({ type: 'toolgroup', collapsed: false, summary: '', rows: [] });
      const groupIdx = chat.messages.length - 1;
      this.$nextTick(() => this.scrollThreadToBottom());

      let grantedTool = null;
      for (const tool of TOOL_DEMO_SEQUENCE) {
        if (tool.needsPermission) {
          chat.messages.push({ type: 'permission', title: tool.permission.title, detail: tool.permission.detail, _resolve: null });
          const permIdx = chat.messages.length - 1;
          this.$nextTick(() => this.scrollThreadToBottom());
          const grant = await new Promise(resolve => { chat.messages[permIdx]._resolve = resolve; });
          chat.messages.splice(permIdx, 1);

          const isDeny = grant === 'deny';
          chat.messages[groupIdx].rows.push({
            kind: 'approval',
            toolName: tool.name,
            granted: !isDeny,
            pillText: isDeny ? 'Denied' : (grant === 'always' ? 'Always Allow for Job' : 'Allow Once'),
            icon: isDeny ? 'fa-circle-xmark' : 'fa-circle-check',
          });

          if (isDeny) {
            chat.messages[groupIdx].collapsed = true;
            chat.messages[groupIdx].summary = TOOL_DEMO_DENIED_SUMMARY;
            await delay(400);
            chat.messages.push({ type: 'ai', text: "Okay, I'll hold off. Let me know when you're ready and I can pick it back up." });
            this.$nextTick(() => this.scrollThreadToBottom());
            return;
          }
          grantedTool = tool.name;
        }

        chat.messages[groupIdx].rows.push({ kind: 'tool', name: tool.name, status: 'running', open: false });
        const rowIdx = chat.messages[groupIdx].rows.length - 1;
        await delay(tool.durMs);
        chat.messages[groupIdx].rows[rowIdx].status = 'done';
        chat.messages[groupIdx].rows[rowIdx].detail = { params: tool.params, result: tool.result };
      }

      chat.messages[groupIdx].collapsed = true;
      chat.messages[groupIdx].summary = grantedTool ? `Used 4 tools, you granted ${grantedTool} access` : TOOL_DEMO_FINAL_SUMMARY;
      await delay(400);
      chat.messages.push({ type: 'ai', text: TOOL_DEMO_FINAL_TEXT });
      this.$nextTick(() => this.scrollThreadToBottom());
    },

    toggleToolGroup(groupIdx) {
      const chat = this.activeChat;
      if (!chat) return;
      chat.messages[groupIdx].collapsed = !chat.messages[groupIdx].collapsed;
    },

    toggleToolDetail(groupIdx, rowIdx) {
      const chat = this.activeChat;
      if (!chat) return;
      chat.messages[groupIdx].rows[rowIdx].open = !chat.messages[groupIdx].rows[rowIdx].open;
    },

    prettyJSON(value) {
      return JSON.stringify(value, null, 2);
    },

    // ============== Approval flow v2 — composer-takeover send + celebration ==============
    runApprovalV2Demo(chat) {
      chat.messages.push({
        type: 'ai',
        text: "Drafted the open-house follow-up for the Maple Dr cohort. 14,000 first-time buyer contacts in 98052 will get this tomorrow at 9 am. Want me to send it?",
      });
      this.approvalV2.state = 'idle';
      this.approvalV2.active = true;
      this.$nextTick(() => this.scrollThreadToBottom());
    },

    approvalV2Cancel() {
      const chat = this.activeChat;
      this.approvalV2.active = false;
      this.approvalV2.state = 'idle';
      if (!chat) return;
      chat.messages.push({
        type: 'celebration',
        held: true,
        text: 'Held the "Following up on Maple Dr" send to 14,000 contacts · tell me what to change and I’ll redo it',
      });
      this.$nextTick(() => this.scrollThreadToBottom());
    },

    async approvalV2Send() {
      const chat = this.activeChat;
      if (!chat) return;
      this.approvalV2.state = 'loading';
      await delay(1650);
      this.approvalV2.state = 'success';
      await delay(950);
      chat.messages.push({
        type: 'celebration',
        held: false,
        text: '"Following up on Maple Dr" sent to 14,000 contacts · first send tomorrow at 9:00 am',
      });
      this.$nextTick(() => this.scrollThreadToBottom());
      this.approvalV2.state = 'exiting';
      await delay(340);
      this.approvalV2.active = false;
      this.approvalV2.state = 'idle';
    },
  };
}

/* ---------- Resizable drawer (drag the left edge) ----------
   Same affordance/interaction details as shared/gabbi-drawer.js's drawer-resize-handle:
   pointer capture, delta = startX - clientX (drawer is right-anchored, so dragging the
   left edge left widens it), min-width clamp, cursor lock + .resizing class for the
   hover-highlight CSS, and a viewport-resize listener to re-clamp. */
document.addEventListener('DOMContentLoaded', function () {
  const handle = document.getElementById('drawerResizeHandle');
  const panel = document.querySelector('.drawer-panel');
  if (!handle || !panel) return;

  const MIN_WIDTH = 480;
  const maxWidth = () => window.innerWidth;
  let resizeState = null;

  handle.addEventListener('pointerdown', (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    e.preventDefault();
    resizeState = {
      startX: e.clientX,
      startWidth: panel.getBoundingClientRect().width,
      pointerId: e.pointerId,
    };
    try { handle.setPointerCapture(e.pointerId); } catch {}
    panel.classList.add('resizing');
    document.body.style.cursor = 'ew-resize';
  });

  handle.addEventListener('pointermove', (e) => {
    if (!resizeState) return;
    const delta = resizeState.startX - e.clientX;
    let newWidth = resizeState.startWidth + delta;
    newWidth = Math.max(MIN_WIDTH, Math.min(maxWidth(), newWidth));
    panel.style.width = newWidth + 'px';
  });

  const endResize = () => {
    if (!resizeState) return;
    try { handle.releasePointerCapture(resizeState.pointerId); } catch {}
    resizeState = null;
    panel.classList.remove('resizing');
    document.body.style.cursor = '';
  };
  handle.addEventListener('pointerup', endResize);
  handle.addEventListener('pointercancel', endResize);

  window.addEventListener('resize', () => {
    const w = panel.getBoundingClientRect().width;
    const max = maxWidth();
    if (w > max) panel.style.width = Math.max(MIN_WIDTH, max) + 'px';
  });
});

/* ---------- Hold-to-reposition touchpoint (press ~0.5s, then drag vertically) ----------
   Holding the touchpoint past HOLD_MS lets it slide up/down along the viewport instead
   of opening the drawer. Any pointer movement before HOLD_MS elapses cancels the hold
   outright, so a normal tap is never affected — release before the threshold always
   falls through to the existing @click="openDrawer". Position is stored as a 0–1 ratio
   (not raw px) in localStorage, same spirit as chromeStyle/coordinatorPattern above, so
   it re-derives correctly after a viewport resize instead of drifting off-screen. */
document.addEventListener('DOMContentLoaded', function () {
  const touchpoint = document.querySelector('.right-edge-touchpoint');
  if (!touchpoint) return;

  const HOLD_MS = 500;
  const REVEAL_MS = 180; // comfortably past a normal tap's press-release time, so the
                          // hold cue below never shows up for (and never risks slowing
                          // down) an ordinary click-to-open
  const EDGE_MARGIN = 12;
  const MOVE_CANCEL_PX = 24; // generous long-press slop — a hand actually trying to
                              // hold a mouse/trackpad still still drifts several px
  const MAX_OVERSHOOT = 64;
  const OVERSHOOT_DAMPING = 0.3;
  const STORAGE_KEY = 'v2DrawerTouchpointTopRatio';
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let gesture = null;

  function readSavedRatio() {
    const raw = parseFloat(localStorage.getItem(STORAGE_KEY));
    return Number.isNaN(raw) ? null : Math.min(1, Math.max(0, raw));
  }

  function bounds(height) {
    const min = EDGE_MARGIN;
    const max = Math.max(min, window.innerHeight - height - EDGE_MARGIN);
    return { min, max };
  }

  function placeFromRatio(ratio) {
    const height = touchpoint.getBoundingClientRect().height;
    const { min, max } = bounds(height);
    touchpoint.style.top = `${min + ratio * (max - min)}px`;
    touchpoint.style.transform = 'scale(1)';
  }

  // Pins whatever's currently on-screen (the CSS default centering, or an already-
  // restored custom spot) as literal top/transform — the same conversion openDrawer's
  // flatten uses — so transform is free for the hold/drag scale feedback below without
  // fighting the base rule's translateY(-50%).
  function pinCurrentPosition() {
    const rect = touchpoint.getBoundingClientRect();
    touchpoint.style.top = `${rect.top}px`;
    touchpoint.style.transform = 'scale(1)';
  }

  function restoreRestingPosition() {
    const saved = readSavedRatio();
    if (saved !== null) {
      placeFromRatio(saved);
    } else {
      touchpoint.style.top = '';
      touchpoint.style.transform = '';
    }
  }

  restoreRestingPosition();
  window.addEventListener('resize', () => {
    if (!gesture) restoreRestingPosition();
  });

  function clearTimers(g) {
    clearTimeout(g.revealTimer);
    clearTimeout(g.holdTimer);
  }

  function beginDrag(pointerId) {
    if (!gesture || gesture.moved) return;
    gesture.dragging = true;
    gesture.height = touchpoint.getBoundingClientRect().height;
    touchpoint.classList.remove('right-edge-touchpoint--holding');
    touchpoint.classList.add('right-edge-touchpoint--dragging');
    touchpoint.style.transform = 'scale(1.06)';
  }

  touchpoint.addEventListener('pointerdown', (e) => {
    if (gesture || (e.button !== undefined && e.button !== 0)) return;

    gesture = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      grabOffsetY: e.clientY - touchpoint.getBoundingClientRect().top,
      dragging: false,
      moved: false,
    };

    // Capture the pointer immediately, not just once dragging begins — otherwise
    // ordinary hand jitter during the hold can drift the cursor off the button, and
    // pointerup fires on whatever's underneath instead of here. Without this the
    // gesture never gets cleared and every future press on the touchpoint is ignored.
    try { touchpoint.setPointerCapture(e.pointerId); } catch {}

    gesture.revealTimer = setTimeout(() => {
      if (!gesture || gesture.moved) return;
      // Pin position and glow only — no scale change here. The one and only
      // growth happens in beginDrag(), together with the icon morph, so
      // engaging drag mode reads as a single stage rather than two.
      pinCurrentPosition();
      requestAnimationFrame(() => {
        if (!gesture || gesture.moved) return;
        touchpoint.classList.add('right-edge-touchpoint--holding');
      });
    }, REVEAL_MS);

    gesture.holdTimer = setTimeout(() => beginDrag(e.pointerId), HOLD_MS);
  });

  touchpoint.addEventListener('pointermove', (e) => {
    if (!gesture || e.pointerId !== gesture.pointerId) return;

    if (!gesture.dragging) {
      const dx = e.clientX - gesture.startX;
      const dy = e.clientY - gesture.startY;
      if (Math.abs(dx) > MOVE_CANCEL_PX || Math.abs(dy) > MOVE_CANCEL_PX) {
        gesture.moved = true;
        clearTimers(gesture);
        touchpoint.classList.remove('right-edge-touchpoint--holding');
        restoreRestingPosition();
      }
      return;
    }

    touchpoint.classList.remove('right-edge-touchpoint--settling');
    const { min, max } = bounds(gesture.height);
    let top = e.clientY - gesture.grabOffsetY;

    // Soft rubber-band resistance past the safe range instead of a hard stop.
    if (top < min) {
      top = min - Math.min((min - top) * OVERSHOOT_DAMPING, MAX_OVERSHOOT);
    } else if (top > max) {
      top = max + Math.min((top - max) * OVERSHOOT_DAMPING, MAX_OVERSHOOT);
    }

    touchpoint.style.top = `${top}px`;
  });

  function finishGesture(e, isCancel) {
    if (!gesture || e.pointerId !== gesture.pointerId) return;
    const g = gesture;
    clearTimers(g);
    gesture = null;
    try { touchpoint.releasePointerCapture(g.pointerId); } catch {}

    if (!g.dragging) {
      touchpoint.classList.remove('right-edge-touchpoint--holding');
      restoreRestingPosition();
      return;
    }

    const { min, max } = bounds(g.height);
    const rawTop = parseFloat(touchpoint.style.top);
    const currentTop = Number.isNaN(rawTop) ? min : rawTop;
    const settledTop = Math.min(max, Math.max(min, currentTop));
    const ratio = max > min ? (settledTop - min) / (max - min) : 0;
    localStorage.setItem(STORAGE_KEY, ratio.toFixed(4));

    touchpoint.classList.remove('right-edge-touchpoint--dragging');
    touchpoint.classList.add('right-edge-touchpoint--settling');
    touchpoint.style.top = `${settledTop}px`;
    touchpoint.style.transform = 'scale(1)';

    const cleanup = (ev) => {
      if (ev && ev.target !== touchpoint) return;
      touchpoint.removeEventListener('transitionend', cleanup);
      touchpoint.classList.remove('right-edge-touchpoint--settling');
    };
    if (prefersReducedMotion) cleanup();
    else touchpoint.addEventListener('transitionend', cleanup);

    // The completed hold must not also open the drawer via the click that follows
    // this pointerup — consumed (and cleared) by the capturing listener below.
    if (!isCancel) touchpoint.dataset.justDragged = 'true';
  }

  touchpoint.addEventListener('pointerup', (e) => finishGesture(e, false));
  touchpoint.addEventListener('pointercancel', (e) => finishGesture(e, true));

  // Attached to document with capture so it runs before the touchpoint's own bubble-
  // phase @click (Alpine's openDrawer), regardless of listener registration order.
  document.addEventListener('click', (e) => {
    if (touchpoint.dataset.justDragged !== 'true') return;
    delete touchpoint.dataset.justDragged;
    if (e.target === touchpoint || touchpoint.contains(e.target)) {
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);
});

/* ---------- "Needs Input" job-card confirmations ----------
   Same interaction as shared/gabbi-drawer.js's runConfirmSend: clicking any non-Skip
   action button on a needs-input job card (Decision Needed / Permission Needed /
   Approval Needed) locks the button, shows a brief spinner, pops a "Resolved" state
   on both the tag and the clicked button (dimming everything else that didn't get
   picked), then slides the whole card out and collapses it. Wired here rather than
   through Alpine's app() because these cards are static markup, shared verbatim
   across index.html and every settings-*.html page via this one script include. */
document.addEventListener('DOMContentLoaded', function () {
  document.querySelectorAll('.job-card').forEach(card => {
    const tag = card.querySelector('.job-card-tag');
    if (!tag || !tag.classList.contains('needs-input')) return;

    const actionsContainer = card.querySelector('.job-card-actions');
    if (!actionsContainer) return;
    const optionsContainer = card.querySelector('.job-card-options');

    if (optionsContainer) wireJobCardOptions(card, optionsContainer, actionsContainer);

    Array.from(actionsContainer.querySelectorAll('.job-btn')).forEach(btn => {
      // "Skip" means "ask me later", not a decision — dismiss immediately, no confirm flow.
      if (btn.textContent.trim() === 'Skip') {
        btn.addEventListener('click', () => slideOutJobCard(card));
        return;
      }
      btn.addEventListener('click', () => {
        if (btn.disabled || actionsContainer.classList.contains('is-resolved')) return;
        runConfirmSend(card, btn, actionsContainer);
      });
    });
  });

  // Wires the pill/write-in picker on Follow-Up-style needs-input cards (e.g. "Which
  // subject line should I use?"): injects the trailing check icon, toggles .is-selected
  // / .is-active, and gates the primary Send button on having an answer.
  function wireJobCardOptions(card, optionsContainer, actionsContainer) {
    const sendBtn = actionsContainer.querySelector('.job-btn.filled-ai');
    const pills = Array.from(optionsContainer.querySelectorAll('.option-pill'));
    const writeInWrap = optionsContainer.querySelector('.option-write-in-wrap');
    const writeIn = optionsContainer.querySelector('.option-write-in');
    let selectedPill = null;

    pills.forEach(pill => {
      if (!pill.querySelector('.option-check')) {
        const check = document.createElement('span');
        check.className = 'option-check';
        check.innerHTML = '<i class="fa-solid fa-check"></i>';
        pill.appendChild(check);
      }
      pill.addEventListener('click', () => selectPill(pill));
    });
    if (writeInWrap && !writeInWrap.querySelector('.option-check')) {
      const check = document.createElement('span');
      check.className = 'option-check';
      check.innerHTML = '<i class="fa-solid fa-check"></i>';
      writeInWrap.appendChild(check);
    }

    function selectPill(pill) {
      pills.forEach(p => p.classList.toggle('is-selected', p === pill));
      selectedPill = pill;
      if (writeIn) {
        writeIn.value = '';
        writeIn.classList.remove('is-active');
      }
      updateSend();
    }

    function onWriteInChange() {
      if (!writeIn) return;
      if (writeIn.value.trim()) {
        pills.forEach(p => p.classList.remove('is-selected'));
        selectedPill = null;
        writeIn.classList.add('is-active');
      } else {
        writeIn.classList.remove('is-active');
      }
      updateSend();
    }

    function updateSend() {
      if (!sendBtn) return;
      sendBtn.disabled = !(selectedPill || (writeIn && writeIn.value.trim()));
    }

    if (writeIn) {
      writeIn.addEventListener('input', onWriteInChange);
      writeIn.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && writeIn.value.trim() && !sendBtn.disabled) {
          e.preventDefault();
          sendBtn.click();
        }
      });
    }

    updateSend(); // starts disabled — nothing picked yet
  }

  // Unified confirm flow shared by every needs-input card flavor. After a brief loading
  // spinner, runs three transitions in parallel — tag crossfades to "Resolved" + check,
  // the clicked button morphs into a 120px white pill with the same check + label, and
  // any sibling buttons / unselected options dim out — then the card slides away.
  async function runConfirmSend(card, btn, actionsContainer) {
    const origWidth = btn.offsetWidth;
    btn.style.width = origWidth + 'px';
    Array.from(actionsContainer.querySelectorAll('.job-btn')).forEach(b => { b.disabled = true; });
    actionsContainer.classList.add('is-resolved');

    // (1) Loading — spinner replaces button label in place
    btn.innerHTML = '<span class="job-btn-spinner"></span>';
    await delay(700);

    // (2) Resolved state
    transitionTagToResolved(card.querySelector('.job-card-tag'));

    btn.style.width = '120px';
    btn.innerHTML =
      '<span class="job-btn-resolved">' +
        '<i class="fa-solid fa-check"></i>' +
        '<span class="resolved-label">Resolved</span>' +
      '</span>';
    btn.classList.add('is-confirmed');

    const optionsContainer = card.querySelector('.job-card-options');
    if (optionsContainer) {
      optionsContainer.classList.add('is-confirmed');
      const writeIn = optionsContainer.querySelector('.option-write-in');
      if (writeIn) {
        writeIn.disabled = true;
        writeIn.blur();
      }
    }

    await delay(750);

    // (3) Slide out + collapse so cards below flow up
    slideOutJobCard(card);
  }

  // Crossfades the top status badge (e.g. "Decision Needed") into the "Resolved" + check
  // chip via a brief opacity dip so the content swap doesn't snap.
  async function transitionTagToResolved(tag) {
    if (!tag) return;
    tag.classList.add('is-changing');
    await delay(180);
    tag.innerHTML = '<i class="fa-solid fa-check"></i><span>Resolved</span>';
    tag.classList.remove('is-changing');
  }

  function slideOutJobCard(card) {
    // Phase 1: slide right + fade
    card.classList.add('is-leaving');
    setTimeout(() => {
      // Phase 2: lock in the current height so max-height has a starting point to
      // animate from, then collapse it to 0.
      card.style.maxHeight = card.offsetHeight + 'px';
      void card.offsetHeight; // force reflow
      card.classList.add('is-collapsing');
      setTimeout(() => card.remove(), 320);
    }, 360);
  }
});
