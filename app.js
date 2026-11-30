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

/* ---------- AI-driven automation creation (settings-automations.html's "Add
   automation with AI" hands off here via ?startAutomation=1) — a scripted
   interview: one shared "what" question branches into a distinct question set
   per automation shape, so the transcript itself demonstrates why a recurring
   brief needs different follow-ups than an event trigger or a one-time task. */
const AUTOMATION_SETUP_KICKOFF_MESSAGE = "Let's set up a scheduled task together. First, explain how scheduled tasks work in Gabbi. Then interview me to figure out what I need scheduled and when it should run.";

const AUTOMATION_SETUP_EXPLAINER_MESSAGES = [
  "Scheduled tasks let me work in the background without you having to kick things off yourself. There are three shapes they can take: a recurring routine that runs on a schedule (like every weekday morning), an automation that reacts the moment something happens (like a new lead coming in), or a one-time task that fires once at a specific date and time.",
  "Every run shows up here as its own entry in this thread, so you can always see what happened and why — nothing gets sent or changed without a chance to review it, unless you tell me otherwise.",
  "Let's set yours up. I'll ask a few quick questions, and depending on what you need, I'll tailor the rest to fit.",
];

const AUTOMATION_SETUP_WHAT_STEP = {
  id: 'what',
  text: 'What should this automation do?',
  options: [
    { text: 'Send me a recurring brief or report', branch: 'recurring', recommended: true },
    { text: 'React when something happens, like a new lead coming in', branch: 'event' },
    { text: 'Run once, at a specific time', branch: 'onetime' },
  ],
};

const AUTOMATION_SETUP_BRANCH_STEPS = {
  recurring: [
    {
      id: 'recurring-when',
      text: 'How often should it run?',
      options: [
        { text: 'Every weekday morning', recommended: true },
        { text: 'Once a week' },
        { text: 'Every day' },
      ],
    },
    {
      id: 'recurring-good',
      text: 'What should a good run look like?',
      options: [
        { text: 'A short prioritized brief — nothing sent automatically', recommended: true },
        { text: 'Draft replies ready for my review' },
        { text: 'Just a summary, no drafts needed' },
      ],
    },
    {
      id: 'recurring-weekends',
      text: 'Should it skip weekends and holidays?',
      options: [
        { text: 'Yes, weekdays only', recommended: true },
        { text: 'No, run every day' },
      ],
    },
    {
      id: 'recurring-drafts',
      text: 'Should I just report back, or prepare next steps too?',
      options: [
        { text: "Just the brief — I'll decide next steps" },
        { text: 'Prepare draft next steps for my review', recommended: true },
      ],
    },
  ],
  event: [
    {
      id: 'event-when',
      text: 'What should trigger it?',
      options: [
        { text: 'A new lead enters the system', recommended: true },
        { text: 'A listing status changes' },
        { text: 'A price changes on a saved listing' },
      ],
    },
    {
      id: 'event-good',
      text: 'What should happen when it fires?',
      options: [
        { text: 'Alert me and prepare next steps for review', recommended: true },
        { text: 'Notify the right teammate automatically' },
        { text: 'Just log it — no action needed yet' },
      ],
    },
    {
      id: 'event-burst',
      text: 'If it fires more than once in a short window, what should happen?',
      options: [
        { text: 'Handle each one separately', recommended: true },
        { text: 'Batch them into a single alert' },
      ],
    },
    {
      id: 'event-notify',
      text: 'Who should be notified when it fires?',
      options: [
        { text: 'Just me', recommended: true },
        { text: 'Me and the right teammate' },
      ],
    },
  ],
  onetime: [
    {
      id: 'onetime-when',
      text: 'When should it run?',
      options: [
        { text: 'Later today' },
        { text: 'Tomorrow morning', recommended: true },
        { text: 'On a specific date' },
      ],
    },
    {
      id: 'onetime-good',
      text: 'What should success look like?',
      options: [
        { text: 'It goes out and I get confirmation', recommended: true },
        { text: 'Draft it for my review before sending' },
      ],
    },
    {
      id: 'onetime-reminder',
      text: 'Want a reminder afterward to check the outcome?',
      options: [
        { text: 'Yes, remind me a day later', recommended: true },
        { text: 'No reminder needed' },
      ],
    },
    {
      id: 'onetime-fallback',
      text: "If something's missing when it's time to run, what should happen?",
      options: [
        { text: 'Skip it and let me know', recommended: true },
        { text: 'Run anyway with your best guess' },
      ],
    },
  ],
};

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/* Alpine root component for this prototype. Grows as more state gets added. */
function app() {
  return {
    // Alpine calls init() automatically once this component's data is ready.
    // settings-automations.html's "Add automation with AI" hands off to this
    // page (which has the real v2/v3-aware drawer) via ?startAutomation=1
    // rather than trying to open the interview inside its own stale embedded
    // drawer copy — see startAutomationCreation().
    init() {
      const params = new URLSearchParams(window.location.search);
      if (params.get('startAutomation') === '1') {
        params.delete('startAutomation');
        const qs = params.toString();
        window.history.replaceState({}, '', window.location.pathname + (qs ? `?${qs}` : ''));
        this.drawerOpen = true;
        this.$nextTick(() => this.startAutomationCreation());
      }
    },
    drawerOpen: false,
    whatsNewOpen: false, // "What's New with Gabbi" modal, opened from the drawer header's Help button
    touchpointFlattening: false, // true only mid-flatten, so the touchpoint stays visible/animating past drawerOpen flipping true
    touchpointHiding: false, // keeps a non-right-docked touchpoint mounted for its short local fade while the right drawer enters
    _touchpointRestBox: null, // pre-flatten box, captured in openDrawer, so closeDrawer can retarget back to it if interrupted mid-flatten
    _touchpointHideTimer: null,
    sidebarTab: 'chats', // 'jobs' | 'chats'
    chatView: 'all', // 'all' | 'automations' — focused collection inside the Chats tab
    _chatBeforeAutomations: null,
    sidebarCollapsed: false,
    selectedChatId: null, // starts on the "new chat" empty state
    prefersReducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,

    // Plan & context info panel — mirrors shared/gabbi-drawer.js's V3 right-sidebar
    // pattern: above a width breakpoint it auto-docks alongside the chat pane; below
    // it, the trigger button opens the same content as an anchored popover instead.
    // Width is tracked off the drawer panel's own size (see the ResizeObserver in
    // index.html), not the viewport's, since the drawer is user-resizable.
    infoPanelWide: false,
    runThreadWide: false,
    infoPanelCollapsed: false, // docked panel was explicitly collapsed back to a trigger button
    infoPanelOpen: false, // popover open state, only meaningful while not docked
    get infoPanelDocked() {
      return this.infoPanelWide && !this.infoPanelCollapsed;
    },
    syncInfoPanelWidth(width) {
      const wide = width >= 1200;
      const runWide = width >= 1100;
      const runLayoutChanged = runWide !== this.runThreadWide;
      if (wide !== this.infoPanelWide) {
        this.infoPanelWide = wide;
        this.infoPanelOpen = false; // avoid a stale-open popover reappearing after a dock/undock
      }
      if (!runLayoutChanged) return;

      const focusWasInRunThread = this.runThreadOpen
        && document.activeElement
        && document.activeElement.closest('[data-run-thread-surface]');
      const focusWasInComposer = focusWasInRunThread
        && document.activeElement.matches('textarea');
      this.runThreadWide = runWide;
      if (this.automationTreatment === 'v3' && this.runThreadOpen) {
        this.$nextTick(() => {
          this.autoGrow(this.activeRunThreadTextarea());
          if (focusWasInComposer) {
            this.activeRunThreadTextarea()?.focus({ preventScroll: true });
          } else if (focusWasInRunThread) {
            this.activeRunThreadCloseControl()?.focus({ preventScroll: true });
          }
        });
      }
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

    // Touchpoint repositioning prototype toggle. "Anywhere" uses the long-press
    // free-dock gesture; "right-edge" exposes a dedicated hover handle and keeps
    // the touchpoint constrained to its original vertical rail.
    repositionInteraction: 'anywhere', // 'anywhere' | 'right-edge'
    setRepositionInteraction(mode) {
      this.repositionInteraction = mode;
      window.drawerTouchpointDock?.setInteractionMode(mode);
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

    // Automation exploration toggle. V1 keeps the full run output inline.
    // V2 keeps one chronological automation chat, with each run represented
    // by an AI-authored message that opens a stacked child thread. V3 keeps
    // that model but adapts the child thread like Slack: a third column when
    // the drawer is wide, or a parent-chat takeover when it is narrow.
    automationTreatment: 'v3', // 'v1' | 'v2' | 'v3'
    automationSidebarDisplay: 'accordion', // 'card' | 'accordion'
    automationAccordionOpen: true,
    activeRunId: null,
    runThreadOpen: false,
    runThreadSkipMotion: false,
    runThreadDraft: '',
    runThreadDrafts: {},
    _runThreadCloseTimer: null,
    _runThreadSendTimers: {},
    _routineSendTimer: null,
    get activeRun() {
      if (!this.activeChat || !Array.isArray(this.activeChat.runs)) return null;
      return this.activeChat.runs.find(run => run.id === this.activeRunId) || null;
    },
    get runThreadInThirdColumn() {
      return this.automationTreatment === 'v3' && this.runThreadWide;
    },
    get runThreadTakesOverMain() {
      return this.automationTreatment === 'v3' && this.runThreadOpen && !this.runThreadWide;
    },
    get runThreadStacksOverMain() {
      return this.automationTreatment === 'v2' && this.runThreadOpen;
    },
    activeRunThreadMessages() {
      return this.runThreadInThirdColumn
        ? this.$refs.runThreadMessagesWide
        : this.$refs.runThreadMessagesNarrow;
    },
    activeRunThreadTextarea() {
      return this.runThreadInThirdColumn
        ? this.$refs.runThreadTextareaWide
        : this.$refs.runThreadTextareaNarrow;
    },
    activeRunThreadCloseControl() {
      if (this.runThreadInThirdColumn) return this.$refs.runThreadCloseWide;
      if (this.automationTreatment === 'v3') return this.$refs.runThreadBack;
      return this.$refs.runThreadCloseNarrow;
    },
    // AI-driven automation creation — scripted interview launched from
    // settings-automations.html's "Add automation with AI" (see init() below)
    // or startAutomationCreation() directly. `thinking` gates the takeover
    // composer between scripted beats so the user can't answer a question
    // that hasn't been "asked" (posted to the thread) yet.
    automationSetup: {
      active: false,
      chatId: null,
      branch: null, // null while on the shared "what" question; set once answered
      branchStepIndex: 0,
      selectedIdx: null,
      writeInText: '',
      thinking: false,
      answers: {},
    },
    get automationSetupStep() {
      if (!this.automationSetup.active) return null;
      if (!this.automationSetup.branch) return AUTOMATION_SETUP_WHAT_STEP;
      const steps = AUTOMATION_SETUP_BRANCH_STEPS[this.automationSetup.branch];
      return (steps && steps[this.automationSetup.branchStepIndex]) || null;
    },
    get automationSetupHasAnswer() {
      return this.automationSetup.selectedIdx !== null || this.automationSetup.writeInText.trim().length > 0;
    },
    automationSetupSelectPill(idx) {
      this.automationSetup.selectedIdx = idx;
      this.automationSetup.writeInText = '';
    },
    automationSetupWriteInChanged() {
      if (this.automationSetup.writeInText.trim()) this.automationSetup.selectedIdx = null;
    },
    // Pushes into chat.messages and invalidates the memoized timeline so the
    // next automationTimeline(chat) read rebuilds from the fresh array —
    // mirrors the source-of-truth used throughout the interview, before
    // chat.trigger exists to route rendering through routineMessages instead.
    automationSetupPushMessage(chat, message) {
      chat.messages.push(message);
      chat.timeline = null;
      this.automationTimeline(chat);
      this.$nextTick(() => this.scrollAutomationTimelineToBottom());
    },
    automationDetectBranch(text) {
      const lower = text.toLowerCase();
      if (/\b(when|trigger|triggered|event|happens|enters|comes in|shows up|changes|goes active|as soon as)\b/.test(lower)) return 'event';
      if (/\b(once|one time|one-time|single|specific date|just this|only once)\b/.test(lower)) return 'onetime';
      return 'recurring';
    },
    automationTitleFromText(text) {
      const trimmed = (text || '').trim();
      if (!trimmed) return 'New automation';
      return trimmed.length > 40 ? trimmed.slice(0, 40).trim() + '…' : trimmed;
    },
    async startAutomationCreation() {
      if (this.automationSetup.active) return;
      const n = this.automationIds.filter(id => id.startsWith('automation-created-')).length + 1;
      const id = `automation-created-${n}`;
      this.chats[id] = {
        name: 'New automation',
        role: 'coordinator',
        actions: [],
        automation: true,
        messages: [],
      };
      this.automations[id] = { title: 'New automation', schedule: 'Setting up…', group: 'active', state: 'active' };
      this.automationIds.unshift(id);

      this.automationSetup = {
        active: true, chatId: id, branch: null, branchStepIndex: 0,
        selectedIdx: null, writeInText: '', thinking: true, answers: {},
      };
      this.closeRunThread(true, false);
      this._chatBeforeAutomations = null;
      this.chatView = 'automations';
      this.sidebarTab = 'chats';
      this.selectedChatId = id;

      const chat = this.chats[id];
      this.automationSetupPushMessage(chat, { type: 'user', text: AUTOMATION_SETUP_KICKOFF_MESSAGE });

      await delay(600);
      for (const text of AUTOMATION_SETUP_EXPLAINER_MESSAGES) {
        this.automationSetupPushMessage(chat, { type: 'ai', text });
        await delay(650);
      }
      this.automationSetupPushMessage(chat, { type: 'ai', text: AUTOMATION_SETUP_WHAT_STEP.text });
      this.automationSetup.thinking = false;
    },
    automationSetupSubmit() {
      if (!this.automationSetupHasAnswer || this.automationSetup.thinking) return;
      const chat = this.chats[this.automationSetup.chatId];
      const step = this.automationSetupStep;
      if (!chat || !step) return;

      const optionIdx = this.automationSetup.selectedIdx;
      const option = optionIdx !== null ? step.options[optionIdx] : null;
      const answerText = option ? option.text : this.automationSetup.writeInText.trim();
      this.automationSetup.answers[step.id] = answerText;

      this.automationSetupPushMessage(chat, { type: 'user', text: answerText });
      this.automationSetup.selectedIdx = null;
      this.automationSetup.writeInText = '';
      this.automationSetup.thinking = true;

      this.automationSetupAdvance(chat, step, option);
    },
    async automationSetupAdvance(chat, step, option) {
      await delay(600);

      if (step.id === 'what') {
        const branch = option ? option.branch : this.automationDetectBranch(this.automationSetup.answers.what);
        this.automationSetup.branch = branch;
        this.automationSetup.branchStepIndex = 0;
        const intro = {
          recurring: "Got it — a recurring routine it is.",
          event: "Got it — this will react the moment something happens.",
          onetime: "Got it — a one-time task.",
        }[branch];
        this.automationSetupPushMessage(chat, { type: 'ai', text: intro });
        await delay(450);
        const nextStep = AUTOMATION_SETUP_BRANCH_STEPS[branch][0];
        this.automationSetupPushMessage(chat, { type: 'ai', text: nextStep.text });
        this.automationSetup.thinking = false;
        return;
      }

      const steps = AUTOMATION_SETUP_BRANCH_STEPS[this.automationSetup.branch];
      const nextIndex = this.automationSetup.branchStepIndex + 1;
      if (nextIndex < steps.length) {
        this.automationSetup.branchStepIndex = nextIndex;
        this.automationSetupPushMessage(chat, { type: 'ai', text: steps[nextIndex].text });
        this.automationSetup.thinking = false;
        return;
      }

      this.finalizeAutomationCreation(chat);
    },
    finalizeAutomationCreation(chat) {
      const id = this.automationSetup.chatId;
      const branch = this.automationSetup.branch;
      const answers = this.automationSetup.answers;
      const whatTitle = this.automationTitleFromText(answers.what);

      const config = {
        recurring: { prefix: 'Recurring', when: answers['recurring-when'] },
        event: { prefix: 'Event', when: answers['event-when'] },
        onetime: { prefix: 'One time', when: answers['onetime-when'] },
      }[branch];

      // Push the closing event while chat.trigger is still unset, so it lands
      // in chat.messages via automationUsesRunThreads' false branch like every
      // other message in this interview — then set trigger and (for recurring)
      // mirror the finished transcript into routineMessages in one shot, to
      // avoid caching a timeline built mid-transition between the two sources.
      this.automationSetupPushMessage(chat, {
        type: 'automation-event', tone: 'success', label: 'Automation created', meta: config.when,
      });

      chat.trigger = `${config.prefix} · ${config.when}`;
      chat.name = whatTitle;
      this.automations[id].title = whatTitle;
      this.automations[id].schedule = config.when;
      this.automations[id].state = 'active';

      chat.routineMessages = chat.messages.slice();
      if (branch === 'recurring') {
        chat.runs = [];
        chat.setupMessageCount = chat.routineMessages.length;
      }

      chat.timeline = null;
      this.automationSetup.active = false;
      this.automationSetup.thinking = false;
      this.$nextTick(() => {
        this.automationTimeline(this.activeChat);
        this.scrollAutomationTimelineToBottom();
      });
    },
    automationUsesRunThreads(chat) {
      return Boolean(chat && typeof chat.trigger === 'string' && chat.trigger.startsWith('Recurring'));
    },
    automationTimeline(chat) {
      if (!chat) return [];
      if (Array.isArray(chat.timeline)) return chat.timeline;

      // One-time and event-triggered work resolves directly in the parent chat.
      // Only recurring schedules create a separate conversation for each run.
      if (!this.automationUsesRunThreads(chat)) {
        chat.timeline = Array.isArray(chat.messages)
          ? chat.messages.filter(message => message.type !== 'run-divider')
          : [];
        return chat.timeline;
      }

      const routine = Array.isArray(chat.routineMessages) ? chat.routineMessages : [];
      const setupCount = chat.setupMessageCount ?? 2;
      const setup = routine.slice(0, setupCount);
      const updates = routine.slice(setupCount);
      const runs = Array.isArray(chat.runs)
        ? [...chat.runs].reverse().map(run => ({ type: 'run', run }))
        : [];
      const latestRunIndex = updates.length > 0 && runs.length > 0 ? runs.length - 1 : runs.length;

      chat.timeline = [
        ...setup,
        ...runs.slice(0, latestRunIndex),
        ...updates,
        ...runs.slice(latestRunIndex),
      ];
      return chat.timeline;
    },
    setAutomationTreatment(treatment) {
      if (!['v1', 'v2', 'v3'].includes(treatment) || treatment === this.automationTreatment) return;
      this.closeRunThread(true, false);
      this.automationTreatment = treatment;
      this.$nextTick(() => {
        if (treatment === 'v2' || treatment === 'v3') {
          this.automationTimeline(this.activeChat);
          this.scrollAutomationTimelineToBottom();
        } else {
          this.scrollThreadToBottom();
        }
      });
    },
    setAutomationSidebarDisplay(display) {
      if (!['card', 'accordion'].includes(display) || display === this.automationSidebarDisplay) return;
      this.automationSidebarDisplay = display;
      if (display === 'accordion' && this.chatView === 'automations') this.closeAutomations();
    },
    openRunThread(id) {
      if (!this.activeChat || !Array.isArray(this.activeChat.runs)) return;
      const run = this.activeChat.runs.find(item => item.id === id);
      if (!run) return;
      if (this.activeRunId && this.runThreadDraft.trim()) {
        this.runThreadDrafts[this.activeRunId] = this.runThreadDraft;
      }
      if (this._runThreadCloseTimer) {
        clearTimeout(this._runThreadCloseTimer);
        this._runThreadCloseTimer = null;
      }
      this.activeRunId = id;
      this.runThreadDraft = this.runThreadDrafts[id] || '';
      this.runThreadSkipMotion = false;
      this.runThreadOpen = true;
      this.$nextTick(() => {
        const messages = this.activeRunThreadMessages();
        if (messages) messages.scrollTop = 0;
        this.autoGrow(this.activeRunThreadTextarea());
        this.activeRunThreadCloseControl()?.focus({ preventScroll: true });
      });
    },
    closeRunThread(skipMotion = false, restoreFocus = true) {
      if (!this.runThreadOpen && !this.activeRunId) return;
      if (this._runThreadCloseTimer) clearTimeout(this._runThreadCloseTimer);
      const closingRunId = this.activeRunId;
      if (closingRunId && this.runThreadDraft.trim()) {
        this.runThreadDrafts[closingRunId] = this.runThreadDraft;
      } else if (closingRunId) {
        delete this.runThreadDrafts[closingRunId];
      }
      this.runThreadSkipMotion = skipMotion;
      this.runThreadOpen = false;
      this.runThreadDraft = '';
      if (restoreFocus && closingRunId) {
        this.$nextTick(() => {
          const sourceCard = document.querySelector(`[data-run-id="${closingRunId}"]`);
          if (sourceCard) sourceCard.focus({ preventScroll: true });
        });
      }
      if (skipMotion) {
        this.activeRunId = null;
        this.$nextTick(() => { this.runThreadSkipMotion = false; });
      } else {
        this._runThreadCloseTimer = setTimeout(() => {
          if (!this.runThreadOpen && this.activeRunId === closingRunId) this.activeRunId = null;
          this._runThreadCloseTimer = null;
        }, 200);
      }
    },
    scrollRunThreadToBottom() {
      const el = this.activeRunThreadMessages();
      if (el) el.scrollTop = el.scrollHeight;
    },
    persistRunThreadDraft() {
      if (!this.activeRunId) return;
      if (this.runThreadDraft.trim()) {
        this.runThreadDrafts[this.activeRunId] = this.runThreadDraft;
      } else {
        delete this.runThreadDrafts[this.activeRunId];
      }
    },
    runThreadMessageCount(run) {
      return run && Array.isArray(run.messages)
        ? run.messages.filter(message => message.type === 'user' || message.type === 'ai').length
        : 0;
    },
    runThreadMessageLabel(run) {
      const count = this.runThreadMessageCount(run);
      return `${count} ${count === 1 ? 'message' : 'messages'}`;
    },
    runThreadReplyFromPrompt(text, run) {
      const question = /^(what|why|how|when|where|which|who|is|are|can|could|does|do|will)\b/i.test(text) || text.endsWith('?');
      if (question) {
        return `For this run, ${run.detail.toLowerCase()}. This conversation stays attached to ${run.label} and will not change future runs.`;
      }
      return `Done for ${run.label}. I kept that adjustment inside this run thread; the automation routine and future runs are unchanged.`;
    },
    sendRunThreadMessage() {
      const run = this.activeRun;
      const text = this.runThreadDraft.trim();
      if (!run || !text || run.pendingReply) return;
      const pendingId = `run-reply-${Date.now()}`;
      run.messages.push({ type: 'user', text });
      run.messages.push({ type: 'loading', id: pendingId, label: 'Working in this run…' });
      run.pendingReply = true;
      this.runThreadDraft = '';
      delete this.runThreadDrafts[run.id];
      this.$nextTick(() => {
        this.autoGrow(this.activeRunThreadTextarea());
        this.scrollRunThreadToBottom();
      });

      this._runThreadSendTimers[run.id] = setTimeout(() => {
        const pendingIdx = run.messages.findIndex(message => message.id === pendingId);
        const reply = { type: 'ai', text: this.runThreadReplyFromPrompt(text, run) };
        if (pendingIdx >= 0) run.messages.splice(pendingIdx, 1, reply);
        else run.messages.push(reply);
        run.pendingReply = false;
        delete this._runThreadSendTimers[run.id];
        if (this.activeRun === run && this.runThreadOpen) {
          this.$nextTick(() => this.scrollRunThreadToBottom());
        }
      }, 520);
    },
    handleRunThreadEnter(event) {
      if (event.shiftKey) return;
      event.preventDefault();
      this.sendRunThreadMessage();
    },

    // The touchpoint can dock on every viewport edge, but the drawer deliberately
    // remains right-anchored. A right-docked dark touchpoint retains the existing
    // edge-merge animation; the other three positions dissolve locally while the
    // panel enters from the right, avoiding any implication that the drawer moved.
    openDrawer(event) {
      const touchpoint = event.currentTarget;
      const panel = this.$refs.drawerPanel;
      const openedFromShortcut = event?.detail?.drawerShortcut === true;
      if (!touchpoint || !panel) {
        this.drawerOpen = true;
        return;
      }

      window.drawerTouchpointDock?.cancelActiveGesture();
      clearTimeout(this._touchpointHideTimer);
      this._touchpointHideTimer = null;
      touchpoint.classList.remove('right-edge-touchpoint--opening-away');

      // A keyboard shortcut should feel immediate. Briefly suppress the panel
      // transition while Alpine commits the open state, then restore the normal
      // transition for later pointer-driven opens and closes.
      if (openedFromShortcut) {
        this.touchpointHiding = false;
        panel.classList.add('drawer-panel--shortcut-open');
        this.drawerOpen = true;
        requestAnimationFrame(() => {
          requestAnimationFrame(() => panel.classList.remove('drawer-panel--shortcut-open'));
        });
        return;
      }

      const dockEdge = touchpoint.dataset.dockEdge || 'right';
      if (dockEdge !== 'right') {
        if (this.prefersReducedMotion) {
          this.drawerOpen = true;
          return;
        }

        this.touchpointHiding = true;
        this.drawerOpen = true;
        requestAnimationFrame(() => {
          if (this.drawerOpen && this.touchpointHiding) {
            touchpoint.classList.add('right-edge-touchpoint--opening-away');
          }
        });
        this._touchpointHideTimer = setTimeout(() => {
          touchpoint.classList.remove('right-edge-touchpoint--opening-away');
          this.touchpointHiding = false;
          this._touchpointHideTimer = null;
        }, 180);
        return;
      }

      if (this.chromeStyle !== 'alt' || this.prefersReducedMotion) {
        this.drawerOpen = true;
        return;
      }

      // Pin the transform-positioned touchpoint as a literal box. With its left
      // edge fixed, shrinking width and translating by (startWidth-panelWidth)
      // keeps its trailing edge locked to the drawer's advancing left edge.
      const start = touchpoint.getBoundingClientRect();
      const panelWidth = panel.offsetWidth;
      const startStyle = getComputedStyle(touchpoint);
      this._touchpointRestBox = {
        left: start.left,
        top: start.top,
        height: start.height,
        width: start.width,
        borderRadius: startStyle.borderRadius,
        paddingLeft: startStyle.paddingLeft,
        paddingRight: startStyle.paddingRight,
        borderLeftWidth: startStyle.borderLeftWidth,
      };
      touchpoint.style.transition = 'none';
      touchpoint.style.left = `${start.left}px`;
      touchpoint.style.top = `${start.top}px`;
      touchpoint.style.right = 'auto';
      touchpoint.style.bottom = 'auto';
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
          touchpoint.style.transform = `translate3d(${start.width - panelWidth}px, 0, 0)`;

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
        touchpoint.style.left = '';
        touchpoint.style.top = '';
        touchpoint.style.right = '';
        touchpoint.style.bottom = '';
        touchpoint.style.height = '';
        touchpoint.style.width = '';
        touchpoint.style.transform = '';
        touchpoint.style.borderRadius = '';
        touchpoint.style.paddingLeft = '';
        touchpoint.style.paddingRight = '';
        touchpoint.style.borderLeftWidth = '';
        this.touchpointFlattening = false;
        window.drawerTouchpointDock?.restore();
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
      this.closeRunThread(true, false);
      const touchpoint = this.$refs.touchpoint;
      const shouldAnimateReturn = this.drawerOpen || this.touchpointHiding;
      clearTimeout(this._touchpointHideTimer);
      this._touchpointHideTimer = null;
      this.touchpointHiding = false;
      touchpoint?.classList.remove('right-edge-touchpoint--opening-away');

      if (!this.touchpointFlattening || !touchpoint || !this._touchpointRestBox) {
        this.drawerOpen = false;
        this.$nextTick(() => {
          window.drawerTouchpointDock?.restore();
          if (shouldAnimateReturn) window.drawerTouchpointDock?.animateReturn();
        });
        return;
      }

      const rest = this._touchpointRestBox;
      touchpoint.style.left = `${rest.left}px`;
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

    followup: {
      active: false,
      questions: [],
      index: 0,
      collapsed: false,
      answers: [],
      selectedIdx: null,
      writeInText: '',
    },

    approvalV2: {
      active: false,
      state: 'idle', // 'idle' | 'loading' | 'success' | 'exiting'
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
    automationIds: [
      'automation-daily-leads',
      'automation-weekly-pipeline',
      'automation-new-listing',
      'automation-price-drop',
      'automation-open-house-followup',
      'automation-lead-reengagement',
      'automation-review-request',
      'automation-birthday-checkin',
      'automation-listing-expiring',
      'automation-referral-thankyou',
      'automation-market-report',
      'automation-anniversary',
      'automation-open-house-invite',
      'automation-holiday-card',
      'automation-listing-video',
    ],
    automations: {
      'automation-daily-leads': {
        title: 'Daily lead follow-up',
        schedule: 'Mon–Fri · 8:00 AM',
        group: 'active',
        state: 'unread',
      },
      'automation-weekly-pipeline': {
        title: 'Weekly pipeline review',
        schedule: 'Mondays · 9:00 AM',
        group: 'active',
        state: 'unread',
      },
      'automation-new-listing': {
        title: 'New listing alert',
        schedule: 'When a listing goes active',
        group: 'active',
        state: 'active',
      },
      'automation-price-drop': {
        title: 'Price drop notification',
        schedule: 'When a listing price changes',
        group: 'active',
        state: 'error',
      },
      'automation-open-house-followup': {
        title: 'Open house follow-up',
        schedule: 'Saturdays · 6:00 PM',
        group: 'active',
        state: 'unread',
      },
      'automation-lead-reengagement': {
        title: 'Cold lead re-engagement',
        schedule: 'Every other Wed · 10:00 AM',
        group: 'active',
        state: 'active',
      },
      'automation-review-request': {
        title: 'Post-closing review request',
        schedule: 'When a deal closes',
        group: 'active',
        state: 'active',
      },
      'automation-birthday-checkin': {
        title: 'Client birthday check-in',
        schedule: 'Daily · 8:00 AM',
        group: 'active',
        state: 'unread',
      },
      'automation-listing-expiring': {
        title: 'Expiring listing alert',
        schedule: 'When a listing nears expiration',
        group: 'active',
        state: 'error',
      },
      'automation-referral-thankyou': {
        title: 'Referral thank-you note',
        schedule: 'When a referral is tagged',
        group: 'active',
        state: 'active',
      },
      'automation-market-report': {
        title: 'Monthly market report',
        schedule: '1st of month · 7:00 AM',
        group: 'active',
        state: 'active',
      },
      'automation-anniversary': {
        title: 'Home anniversary check-in',
        schedule: 'Aug 4, 2026 · one time',
        group: 'completed',
        state: 'complete',
      },
      'automation-open-house-invite': {
        title: 'Open house invite blast',
        schedule: 'Jul 28, 2026 · one time',
        group: 'completed',
        state: 'complete',
      },
      'automation-holiday-card': {
        title: 'Holiday card campaign',
        schedule: 'Dec 15, 2025 · one time',
        group: 'completed',
        state: 'complete',
      },
      'automation-listing-video': {
        title: 'New listing video promo',
        schedule: 'Jul 20, 2026 · one time',
        group: 'completed',
        state: 'complete',
      },
    },
    get isAutomationChat() {
      return Boolean(this.activeChat && this.activeChat.automation);
    },
    automationIdsFor(group) {
      return this.automationIds.filter(id => {
        const automation = this.automations[id];
        return automation && automation.group === group && this.chatMatchesFilters(id);
      });
    },
    openAutomations() {
      this.closeRunThread(true, false);
      if (!this.isAutomationChat) this._chatBeforeAutomations = this.selectedChatId;
      this.chatView = 'automations';
      this.sidebarTab = 'chats';
      this.chatSearchQuery = '';
      this.closeFilterMenu();
      if (!this.isAutomationChat) this.selectedChatId = 'automation-daily-leads';
      this.$nextTick(() => {
        if (this.automationTreatment === 'v2' || this.automationTreatment === 'v3') {
          this.automationTimeline(this.activeChat);
          this.scrollAutomationTimelineToBottom();
        } else {
          this.scrollThreadToBottom();
        }
      });
    },
    closeAutomations() {
      this.closeRunThread(true, false);
      this.chatView = 'all';
      this.chatSearchQuery = '';
      this.selectedChatId = this._chatBeforeAutomations;
      this._chatBeforeAutomations = null;
      this.$nextTick(() => this.scrollThreadToBottom());
    },
    selectAutomation(id) {
      if (!this.automations[id]) return;
      this.closeRunThread(true, false);
      this.selectedChatId = id;
      if (window.innerWidth <= 640) this.sidebarCollapsed = true;
      this.$nextTick(() => {
        if (this.automationTreatment === 'v2' || this.automationTreatment === 'v3') {
          this.automationTimeline(this.activeChat);
          this.scrollAutomationTimelineToBottom();
        } else {
          this.scrollThreadToBottom();
        }
      });
    },
    // Chats created via startNewChat() → sendMessage()'s lazy-creation path (mirrors
    // shared/gabbi-drawer.js's addChatSidebarItem(), which inserts at the top of "All
    // chats"). The static <li> rows above cover the seed data; this array is rendered
    // via a small x-for at the top of that same list for chats created at runtime.
    newChatIds: [],

    chats: {
      'automation-daily-leads': {
        name: 'Daily lead follow-up',
        role: 'isa',
        actions: ['emailed'],
        automation: true,
        trigger: 'Recurring · Mon–Fri at 8:00 AM',
        routineMessages: [
          { type: 'user', text: 'Set up an automation for every weekday at 8:00 AM. Review all open buyer leads and rank the people who need a personal follow-up. Give extra weight to repeat listing views, unanswered questions, and silence after a showing. Exclude anyone already contacted in the last 24 hours. Prepare the priority brief and draft next steps, but do not send anything.' },
          { type: 'ai', text: 'Scheduled. The recurring trigger will run Monday through Friday at 8:00 AM. Each run will scan open buyer leads, apply your priority and exclusion rules, then add a ranked brief and any draft actions for review.' },
          { type: 'user', text: 'For future runs, always put an unanswered lender or financing question ahead of repeat listing views.' },
          { type: 'ai', text: 'Updated. Starting with the next run, unanswered financing questions will be the highest-priority signal. Completed run threads will stay unchanged.' },
          { type: 'automation-update', label: 'Automation updated' },
        ],
        runs: [
          {
            id: 'daily-leads-aug-5',
            label: 'Today, Aug 5 · 8:00 AM',
            status: 'complete',
            statusLabel: 'Completed',
            summary: '6 leads need attention today',
            detail: '2 high intent, 3 quiet after a showing, 1 lender question',
            duration: '18 sec',
            latest: true,
            messages: [
              { type: 'ai', text: 'Six leads need attention today. Sarah Chen and Marcus Ferreira are highest priority because both returned to the same listing overnight.' },
              { type: 'toolcall', label: 'Opened today’s priority follow-up queue (6 leads)' },
              { type: 'user', text: 'Move anyone with a lender question to the top and draft a personal reply.' },
              { type: 'ai', text: 'Done. Jordan Ellis is now first, and I drafted a reply that addresses the down payment assistance question.' },
            ],
          },
          {
            id: 'daily-leads-aug-4',
            label: 'Tuesday, Aug 4 · 8:00 AM',
            status: 'complete',
            statusLabel: 'Completed',
            summary: 'Natalie Reyes moved to the top',
            detail: '6 leads reviewed, 1 priority changed',
            duration: '14 sec',
            messages: [
              { type: 'ai', text: 'Natalie Reyes viewed 42 Ocean Dr three times and reopened yesterday’s pricing email, so I moved her to the top.' },
              { type: 'automation-event', tone: 'success', label: 'Priority queue updated', meta: '6 leads reviewed' },
              { type: 'user', text: 'Good call. Remind me if she has not replied by noon.' },
              { type: 'ai', text: 'Reminder set for noon today.' },
            ],
          },
          {
            id: 'daily-leads-aug-3',
            label: 'Monday, Aug 3 · 8:00 AM',
            status: 'complete',
            statusLabel: 'Completed',
            summary: '5 follow-ups added to the queue',
            detail: 'Sarah Chen and Marcus Ferreira were highest intent',
            duration: '18 sec',
            messages: [
              { type: 'ai', text: 'Five leads stood out this morning. Sarah Chen and Marcus Ferreira are the strongest opportunities because both viewed listings again overnight.' },
              { type: 'automation-event', tone: 'success', label: '5 leads added to the follow-up queue', meta: 'Completed in 18 seconds' },
            ],
          },
        ],
        messages: [
          { type: 'user', text: 'Set up an automation for every weekday at 8:00 AM. Review all open buyer leads and rank the people who need a personal follow-up. Give extra weight to repeat listing views, unanswered questions, and silence after a showing. Exclude anyone already contacted in the last 24 hours. Prepare the priority brief and draft next steps, but do not send anything.' },
          { type: 'ai', text: 'Scheduled. The recurring trigger will run Monday through Friday at 8:00 AM. Each run will scan open buyer leads, apply your priority and exclusion rules, then add a ranked brief and any draft actions to this thread for review.' },
          { type: 'automation-event', tone: 'success', label: 'Automation scheduled', meta: 'Weekdays at 8:00 AM · Drafts require approval' },

          { type: 'run-divider', label: 'Thursday, Jul 30 · 8:00 AM' },
          { type: 'ai', paragraphs: [
            'I reviewed 47 open buyer leads and found five that meet the follow-up rules. The ranking combines recent activity, strength of intent, and how long each conversation has been waiting. I excluded nine leads who received a personal message yesterday and left the remaining 33 in monitoring.',
            'Sarah Chen is first because she returned to 18 Harbor Walk four times after her showing and opened the disclosure package overnight. Marcus Ferreira is next; he saved two homes in the same school district and his question about offer timing has been unanswered since Tuesday. Priya Shah, Daniel Kim, and Olivia Martin round out the list based on renewed search activity after at least five quiet days.',
            'I prepared a short context note and a suggested next step for each person. Sarah’s draft checks in on the disclosures, Marcus’s answers the timing question, and the other three drafts reconnect around the specific property or search behavior that brought them back. Nothing has been sent.'
          ] },
          { type: 'automation-event', tone: 'success', label: 'Priority queue created', meta: '47 scanned · 5 queued · 9 excluded by contact rule' },
          { type: 'toolcall', label: 'Review 5 ranked leads and draft follow-ups' },

          { type: 'run-divider', label: 'Friday, Jul 31 · 8:00 AM' },
          { type: 'ai', paragraphs: [
            'Today’s scan covered 45 open leads and surfaced six for review. Two are carryovers whose intent increased since yesterday, three are newly active, and one has a time-sensitive financing question. Yesterday’s approved contacts were automatically suppressed so the list does not repeat work.',
            'Jordan Ellis moved to the top after asking whether a local down-payment assistance program can be paired with an FHA loan. Behind Jordan, Natalie Reyes viewed 42 Ocean Dr three more times and reopened the pricing analysis. Avery Brooks, Lauren Patel, and the Romero family all resumed searches after a quiet period; Marcus Ferreira remains on the list because his offer-timing question is still open.',
            'I drafted a direct reply for Jordan using the lender guidance already saved in the CRM, but marked the program details for verification before sending. Natalie’s draft offers a quick pricing conversation, while the remaining messages use lighter check-ins. All six are grouped in priority order with the supporting activity attached.'
          ] },
          { type: 'automation-event', tone: 'warning', label: '1 draft needs verification', meta: 'Jordan Ellis · Financing program details' },
          { type: 'toolcall', label: 'Open today’s queue with 6 draft follow-ups' },
          { type: 'user', text: 'For future runs, always put an unanswered lender or financing question ahead of repeat listing views.' },
          { type: 'ai', text: 'Updated. Starting with the next run, unanswered financing questions will be the highest-priority signal. The existing contact and approval rules will stay the same.' },
          { type: 'automation-update', label: 'Automation updated' },
          { type: 'automation-event', tone: 'success', label: 'Priority rule updated', meta: 'Financing questions now rank first' },

          { type: 'run-divider', label: 'Monday, Aug 3 · 8:00 AM' },
          { type: 'ai', paragraphs: [
            'I scanned 51 open buyer leads using the updated priority order. Seven met the follow-up threshold: one unanswered financing question, two strong post-showing signals, and four conversations that became active again after at least five quiet days. Eleven recently contacted leads were excluded automatically.',
            'Jordan Ellis remains first because the assistance-program question is unresolved and a new lender note was added Friday afternoon. Sarah Chen is second after revisiting both the disclosure package and the inspection summary for 18 Harbor Walk. Marcus Ferreira moved to third because he toured a second property in the same neighborhood over the weekend; four lower-intent leads follow with clear reasons for inclusion.',
            'I revised Jordan’s draft to reference the new lender note without presenting unverified terms as final. Sarah and Marcus each have a personalized check-in tied to their most recent activity. The other four suggestions are intentionally lighter, and every draft remains held for approval.'
          ] },
          { type: 'automation-event', tone: 'success', label: '7 leads added to the review queue', meta: '51 scanned · Updated financing rule applied' },
          { type: 'toolcall', label: 'Review evidence and drafts for 7 priority leads' },

          { type: 'run-divider', label: 'Tuesday, Aug 4 · 8:00 AM' },
          { type: 'ai', paragraphs: [
            'This morning’s run reviewed 49 open leads and narrowed the list to six. No financing questions are waiting, so the ranking falls back to post-showing activity, repeat property interest, and revived conversations. Ten leads contacted since yesterday’s run were removed before scoring.',
            'Natalie Reyes is the clearest opportunity today. She viewed 42 Ocean Dr three times, reopened the pricing email, and saved a comparable listing late last night. The Chen and Romero conversations follow because both households returned to documents from recent showings. Three additional leads crossed the re-engagement threshold after updating saved searches or requesting new listing alerts.',
            'I placed Natalie’s pricing-oriented draft first and included the comparable listing as context. The other drafts are organized by intent signal, with a brief explanation of why each person appeared today. None of the lower-confidence leads received a suggested send action; they remain visible for context only.'
          ] },
          { type: 'automation-event', tone: 'success', label: 'Priority queue refreshed', meta: '49 scanned · 6 surfaced · 3 drafts prepared' },
          { type: 'toolcall', label: 'Open ranked follow-up brief for Aug 4' },

          { type: 'run-divider', label: 'Latest run · Today, Aug 5 · 8:00 AM', latest: true },
          { type: 'ai', paragraphs: [
            'Six of 52 open buyer leads need attention today. One has an unanswered lender question, two show strong repeat interest, and three have gone quiet after a showing. I removed 12 leads who were contacted in the last 24 hours before applying the scoring rules.',
            'Jordan Ellis returns to the top because a new question about the pre-approval amount has been waiting since yesterday afternoon. Sarah Chen ranks second after another review of the Harbor Walk disclosures, followed by Natalie Reyes, who saved a second comparable near Ocean Drive. The remaining three leads are post-showing follow-ups that have been quiet for between four and six days.',
            'For Jordan, I drafted a reply that acknowledges the question and offers a lender handoff without guessing at the answer. Sarah and Natalie each have a property-specific note, while the three post-showing drafts ask a single, low-friction question about what did or did not work for them.',
            'The queue is ready in priority order with each activity signal, last-contact timestamp, and draft attached. No messages were sent, and 34 lower-priority leads remain in monitoring for tomorrow’s run.'
          ] },
          { type: 'automation-event', tone: 'warning', label: '6 leads ready for review', meta: '1 financing question · 5 personalized drafts' },
          { type: 'toolcall', label: 'Open today’s priority queue and approve drafts' },
        ],
      },
      'automation-weekly-pipeline': {
        name: 'Weekly pipeline review',
        role: 'coordinator',
        actions: ['documents'],
        automation: true,
        trigger: 'Recurring · Mondays at 9:00 AM',
        routineMessages: [
          { type: 'user', text: 'Create a Monday automation for 9:00 AM that reviews every active opportunity against the prior week. Summarize stage movement, value changes, upcoming deadlines, and anything likely to slip. Group the output into wins, risks, and recommended next actions.' },
          { type: 'ai', text: 'Scheduled for Mondays at 9:00 AM. Each run will compare the active pipeline with the previous snapshot, classify movement and risk, then prepare proposed follow-up tasks for review.' },
          { type: 'user', text: 'Add financing deadlines that expire within 21 days to the risk rules, even if the lender milestone is currently on track.' },
          { type: 'ai', text: 'Added. Future runs will flag every financing deadline inside 21 days, then distinguish between on-track items and missing or late milestones.' },
          { type: 'automation-update', label: 'Automation updated' },
        ],
        runs: [
          {
            id: 'pipeline-aug-3',
            label: 'Monday, Aug 3 · 9:00 AM',
            status: 'attention',
            statusLabel: 'Needs attention',
            summary: '4 buyers advanced, 1 closing is at risk',
            detail: 'The Park family DocuSign packet bounced',
            duration: '31 sec',
            latest: true,
            messages: [
              { type: 'ai', text: 'Two listings moved to pending and four buyers advanced. The Park family closing is the only risk because the DocuSign packet bounced.' },
              { type: 'automation-event', tone: 'warning', label: '1 closing needs attention', meta: 'Park family · DocuSign bounced' },
              { type: 'user', text: 'Ask the transaction coordinator to verify their email address.' },
              { type: 'ai', text: 'Sent. I linked the failed packet and asked for confirmation before retrying.' },
            ],
          },
          {
            id: 'pipeline-jul-27',
            label: 'Monday, Jul 27 · 9:00 AM',
            status: 'attention',
            statusLabel: 'Needs attention',
            summary: 'Pipeline value increased by $1.2M',
            detail: '3 buyers entered touring, 1 listing remained blocked',
            duration: '27 sec',
            messages: [
              { type: 'ai', text: 'Pipeline value increased by $1.2M. Three buyers moved into touring, while the Hillcrest listing is still blocked by its MLS sync issue.' },
              { type: 'automation-event', tone: 'warning', label: '1 deal needs attention', meta: 'Hillcrest · MLS sync' },
            ],
          },
        ],
        messages: [
          { type: 'user', text: 'Create a Monday automation for 9:00 AM that reviews every active opportunity against the prior week. Summarize stage movement, value changes, upcoming deadlines, and anything likely to slip. Group the output into wins, risks, and recommended next actions. You can prepare follow-up tasks, but leave assignment and sending to me.' },
          { type: 'ai', text: 'Scheduled for Mondays at 9:00 AM. Each run will snapshot the active pipeline, compare it with the previous snapshot, classify movement and risk, then add one review brief and its proposed tasks to this thread.' },
          { type: 'automation-event', tone: 'success', label: 'Automation scheduled', meta: 'Mondays at 9:00 AM · Proposed tasks require approval' },

          { type: 'run-divider', label: 'Monday, Jul 6 · 9:00 AM' },
          { type: 'ai', paragraphs: [
            'The first weekly snapshot includes 16 active opportunities worth $12.8M. Three buyers advanced from nurture to active search, one listing moved from preparation to active, and two transactions entered inspection. No opportunities moved backward this week, so the overall pipeline gained both value and momentum.',
            'The primary risk is the Hillcrest listing, where the MLS feed has failed to sync twice and is blocking the marketing launch. The Park family transaction is healthy but has an inspection response due Wednesday. Two early-stage buyers have had no logged activity for more than 14 days and should be reviewed before they become stale.',
            'I prepared four proposed next actions: escalate the Hillcrest sync issue, confirm ownership of the Park inspection response, and create personal check-in tasks for the two quiet buyers. These are drafts only. This snapshot will serve as the baseline for next Monday’s comparison.'
          ] },
          { type: 'automation-event', tone: 'warning', label: '4 proposed actions prepared', meta: '1 blocked listing · 1 deadline · 2 quiet buyers' },
          { type: 'toolcall', label: 'Review Jul 6 pipeline snapshot and proposed tasks' },

          { type: 'run-divider', label: 'Monday, Jul 13 · 9:00 AM' },
          { type: 'ai', paragraphs: [
            'Compared with last Monday, the active pipeline grew from 16 to 18 opportunities and increased by $860K. The Morgan and Lee buyers entered touring, 91 Alder Street moved to pending, and the Park family completed inspection on schedule. One nurture opportunity was closed as unresponsive, which keeps the active view focused on workable business.',
            'Hillcrest remains the main operational risk. The MLS sync is partially restored, but two photo records are still failing and the launch checklist cannot close. A second risk appeared in the Dawson purchase: the financing contingency is due in nine days, but the latest lender milestone is missing from the CRM.',
            'I recommend keeping the Hillcrest escalation open, asking the Dawson lender for a milestone update, and assigning welcome calls for the two buyers who entered touring. The three proposed tasks include their source records and due dates, but none have been assigned.'
          ] },
          { type: 'automation-event', tone: 'warning', label: '2 deals need attention', meta: 'Hillcrest MLS sync · Dawson financing milestone' },
          { type: 'toolcall', label: 'Open weekly movement report for 18 opportunities' },
          { type: 'user', text: 'Add financing deadlines that expire within 21 days to the risk rules, even if the lender milestone is currently on track.' },
          { type: 'ai', text: 'Added. Future reviews will flag every financing deadline inside 21 days, then distinguish between on-track items and missing or late milestones.' },
          { type: 'automation-update', label: 'Automation updated' },
          { type: 'automation-event', tone: 'success', label: 'Risk rule updated', meta: '21-day financing window added' },

          { type: 'run-divider', label: 'Monday, Jul 20 · 9:00 AM' },
          { type: 'ai', paragraphs: [
            'This week’s comparison covers 18 active opportunities worth $14.1M. Two buyers advanced into offer preparation, the Alder Street listing cleared attorney review, and one new seller entered pre-listing. The total value is up $440K from last Monday, with most of the movement concentrated in mid-funnel buyers.',
            'The expanded risk rule surfaced three financing deadlines inside 21 days. Dawson is now back on track after the lender uploaded the missing milestone, while the Park and Nguyen transactions have complete documentation but should stay visible until their contingency dates pass. Hillcrest is no longer blocked; the photo sync completed Friday and the launch checklist is ready to close.',
            'I prepared a closeout task for the Hillcrest issue and two reminder tasks for the upcoming financing dates. I also suggested next-step calls for the buyers entering offer preparation. The report separates resolved risks from active ones so completed issues do not disappear from the weekly history.'
          ] },
          { type: 'automation-event', tone: 'success', label: 'Hillcrest issue resolved', meta: '3 financing dates remain visible' },
          { type: 'toolcall', label: 'Review Jul 20 wins, risks, and 5 proposed tasks' },

          { type: 'run-divider', label: 'Monday, Jul 27 · 9:00 AM' },
          { type: 'ai', paragraphs: [
            'Pipeline value increased by $1.2M this week, bringing 19 active opportunities to $15.3M. Three buyers entered touring, one buyer moved into contract, and two listings advanced from preparation to active. The added value comes primarily from the new Cedar Ridge seller and the Gomez buyer opportunity.',
            'Four items need attention. The Nguyen financing contingency is 12 days away and still on track, while the Park appraisal has not been scheduled. The Dawson inspection response is due Thursday, and a new MLS status mismatch on Hillcrest is preventing the CRM stage from reflecting that the listing is active.',
            'I drafted reminders for the Park appraisal and Dawson response, plus a data-correction task for Hillcrest. Nguyen remains a watch item rather than an escalation because its milestones are current. The proposed work is grouped by owner and deadline so it can be assigned in one review.'
          ] },
          { type: 'automation-event', tone: 'warning', label: '4 opportunities need review', meta: '3 proposed tasks · 1 financing watch item' },
          { type: 'toolcall', label: 'Open Jul 27 pipeline brief and task proposals' },

          { type: 'run-divider', label: 'Latest run · Monday, Aug 3 · 9:00 AM', latest: true },
          { type: 'ai', paragraphs: [
            'The latest snapshot contains 18 active opportunities worth $14.9M. Two listings moved to pending, four buyers advanced one stage, and the Gomez offer was accepted. One low-intent buyer returned to nurture, accounting for most of the $400K decrease in active pipeline value without representing lost business.',
            'The Park family closing is the only urgent risk. Their DocuSign packet bounced twice, leaving a required disclosure incomplete with four business days before closing. Nguyen’s financing contingency is now five days away but remains on track, and the Dawson inspection response was submitted before its deadline.',
            'I prepared an urgent verification task for the Park family’s email address and linked both failed delivery records. I also proposed a contingency check for Nguyen and closed the Dawson reminder as complete. The recommended order is Park first, Nguyen second, then the four advancement follow-ups.',
            'Nothing has been assigned or sent. The full brief preserves the comparison to Jul 27, shows which prior risks were resolved, and includes the source activity behind every stage change and recommendation.'
          ] },
          { type: 'automation-event', tone: 'warning', label: '1 closing needs urgent attention', meta: 'Park family · DocuSign bounced' },
          { type: 'toolcall', label: 'Review Aug 3 brief for 18 active opportunities' },
        ],
      },
      'automation-new-listing': {
        name: 'New listing alert',
        role: 'marketing',
        actions: ['mls', 'campaign'],
        automation: true,
        trigger: 'Event · Listing status changes to Active',
        routineMessages: [
          { type: 'user', text: 'When one of our listings goes active, alert the team and prepare the launch checklist.' },
          { type: 'ai', text: 'Active. I will watch listing status changes and create a separate run thread for every launch.' },
          { type: 'user', text: 'Include a seller update in future launches.' },
          { type: 'ai', text: 'Added. The seller update will be drafted with the team alert on the next trigger. Existing launch threads will stay unchanged.' },
          { type: 'automation-update', label: 'Automation updated' },
        ],
        runs: [
          {
            id: 'listing-maple-ridge',
            label: 'Aug 1 · 10:42 AM',
            status: 'complete',
            statusLabel: 'Completed',
            summary: '1847 Maple Ridge Dr went active',
            detail: 'Team alerted and launch checklist prepared',
            duration: '22 sec',
            latest: true,
            messages: [
              { type: 'ai', text: '1847 Maple Ridge Dr is now active. I notified the listing team and prepared the first-day launch checklist.' },
              { type: 'toolcall', label: 'Created launch checklist for 1847 Maple Ridge Dr' },
              { type: 'user', text: 'Draft the seller update for this launch too.' },
              { type: 'ai', text: 'Added to this run. The recurring launch routine is unchanged.' },
            ],
          },
          {
            id: 'listing-birchwood',
            label: 'Jul 30 · 2:16 PM',
            status: 'complete',
            statusLabel: 'Completed',
            summary: '212 Birchwood Ln went active',
            detail: 'Launch package sent to the marketing queue',
            duration: '19 sec',
            messages: [
              { type: 'ai', text: '212 Birchwood Ln is active. The team alert was sent and the listing launch package is in the marketing queue.' },
              { type: 'automation-event', tone: 'success', label: 'Launch handoff completed', meta: '4 deliverables queued' },
            ],
          },
        ],
        messages: [
          { type: 'user', text: 'When one of our listings goes active, alert the team and prepare the launch checklist.' },
          { type: 'ai', text: 'Active. I will watch listing status changes and keep every launch in this thread.' },
          { type: 'run-divider', label: 'Triggered · Aug 1, 10:42 AM' },
          { type: 'ai', text: '1847 Maple Ridge Dr is now active. I notified the listing team and prepared the first-day launch checklist.' },
          { type: 'toolcall', label: 'Created launch checklist for 1847 Maple Ridge Dr' },
          { type: 'user', text: 'Include a seller update in future launches.' },
          { type: 'ai', text: 'Added. The seller update will be drafted with the team alert on the next trigger.' },
          { type: 'automation-update', label: 'Automation updated' },
        ],
      },
      'automation-price-drop': {
        name: 'Price drop notification',
        role: 'isa',
        actions: ['emailed', 'mls'],
        automation: true,
        trigger: 'Event · Listing price changes',
        routineMessages: [
          { type: 'user', text: 'When a saved listing drops in price, notify matching buyers who viewed it in the last 30 days.' },
          { type: 'ai', text: 'Active. I will match recent viewers and create a run thread before notifications are sent through their preferred channel.' },
        ],
        runs: [
          {
            id: 'price-drop-sunset',
            label: 'Today, Aug 5 · 11:18 AM',
            status: 'error',
            statusLabel: 'Stopped',
            summary: '90 Sunset Ter dropped by $25,000',
            detail: '8 matching buyers found, notifications not sent',
            duration: '12 sec',
            latest: true,
            messages: [
              { type: 'ai', text: 'The price on 90 Sunset Ter dropped by $25,000. I found eight matching buyers, but the notification could not be sent because the SMS sender is disconnected.' },
              { type: 'automation-event', tone: 'error', label: 'Run stopped before notifications were sent', meta: 'Reconnect the SMS sender to retry' },
              { type: 'user', text: 'Use email for this run and keep SMS as the default after it is reconnected.' },
              { type: 'ai', text: 'Understood. I drafted the email version for all eight buyers and left it ready for review.' },
            ],
          },
        ],
        messages: [
          { type: 'user', text: 'When a saved listing drops in price, notify matching buyers who viewed it in the last 30 days.' },
          { type: 'ai', text: 'Active. I will match recent viewers and send the notification through their preferred channel.' },
          { type: 'run-divider', label: 'Triggered · Today, 11:18 AM', latest: true },
          { type: 'ai', text: 'The price on 90 Sunset Ter dropped by $25,000. I found eight matching buyers, but the notification could not be sent because the SMS sender is disconnected.' },
          { type: 'automation-event', tone: 'error', label: 'Run stopped before notifications were sent', meta: 'Reconnect the SMS sender to retry' },
          { type: 'user', text: 'Use email for this run and keep SMS as the default after it is reconnected.' },
          { type: 'ai', text: 'Understood. I drafted the email version for all eight buyers and left it ready for review.' },
        ],
      },
      'automation-open-house-followup': {
        name: 'Open house follow-up',
        role: 'isa',
        actions: ['texted', 'emailed'],
        automation: true,
        trigger: 'Recurring · Saturdays at 6:00 PM',
        routineMessages: [
          { type: 'user', text: 'Every Saturday evening, follow up with everyone who signed in at an open house that day. Text first, and email anyone without a phone number.' },
          { type: 'ai', text: 'Scheduled. Every Saturday at 6:00 PM I will pull that day’s open house sign-ins and send a personalized follow-up.' },
        ],
        runs: [
          {
            id: 'open-house-aug-1',
            label: 'Saturday, Aug 1 · 6:00 PM',
            status: 'complete',
            statusLabel: 'Completed',
            summary: '11 sign-ins followed up at 42 Ocean Dr',
            detail: '9 texted, 2 emailed',
            duration: '16 sec',
            latest: true,
            messages: [
              { type: 'ai', text: 'All 11 sign-ins from today’s open house at 42 Ocean Dr have been followed up with — 9 by text and 2 by email where no phone number was on file.' },
              { type: 'toolcall', label: 'Sent personalized follow-ups to 11 sign-ins' },
            ],
          },
        ],
        messages: [
          { type: 'user', text: 'Every Saturday evening, follow up with everyone who signed in at an open house that day. Text first, and email anyone without a phone number.' },
          { type: 'ai', text: 'Scheduled. Every Saturday at 6:00 PM I will pull that day’s open house sign-ins and send a personalized follow-up.' },
          { type: 'run-divider', label: 'Completed · Aug 1, 6:00 PM', latest: true },
          { type: 'ai', text: 'All 11 sign-ins from today’s open house at 42 Ocean Dr have been followed up with — 9 by text and 2 by email where no phone number was on file.' },
          { type: 'toolcall', label: 'Sent personalized follow-ups to 11 sign-ins' },
        ],
      },
      'automation-lead-reengagement': {
        name: 'Cold lead re-engagement',
        role: 'isa',
        actions: ['emailed'],
        automation: true,
        trigger: 'Recurring · Every other Wednesday at 10:00 AM',
        routineMessages: [
          { type: 'user', text: 'Every other Wednesday, reach back out to leads who have gone quiet for 90 days or more with a light check-in.' },
          { type: 'ai', text: 'Scheduled. Every other Wednesday at 10:00 AM I will find leads quiet for 90+ days and send a low-pressure check-in.' },
        ],
        runs: [
          {
            id: 'reengagement-jul-30',
            label: 'Wednesday, Jul 30 · 10:00 AM',
            status: 'complete',
            statusLabel: 'Completed',
            summary: '14 quiet leads re-engaged',
            detail: '2 replied within the hour',
            duration: '21 sec',
            latest: true,
            messages: [
              { type: 'ai', text: 'Found 14 leads quiet for 90 days or more and sent each a short, low-pressure check-in referencing what they last looked at.' },
              { type: 'automation-event', tone: 'success', label: '14 check-ins sent', meta: '2 replies already · both re-engaged' },
            ],
          },
        ],
        messages: [
          { type: 'user', text: 'Every other Wednesday, reach back out to leads who have gone quiet for 90 days or more with a light check-in.' },
          { type: 'ai', text: 'Scheduled. Every other Wednesday at 10:00 AM I will find leads quiet for 90+ days and send a low-pressure check-in.' },
          { type: 'run-divider', label: 'Completed · Jul 30, 10:00 AM', latest: true },
          { type: 'ai', text: 'Found 14 leads quiet for 90 days or more and sent each a short, low-pressure check-in referencing what they last looked at.' },
          { type: 'automation-event', tone: 'success', label: '14 check-ins sent', meta: '2 replies already · both re-engaged' },
        ],
      },
      'automation-review-request': {
        name: 'Post-closing review request',
        role: 'marketing',
        actions: ['emailed', 'campaign'],
        automation: true,
        trigger: 'Event · Deal status changes to Closed',
        routineMessages: [
          { type: 'user', text: 'When a deal closes, wait a week then ask the client for a review on Google and Zillow.' },
          { type: 'ai', text: 'Active. I will watch for closed deals and send the review request seven days after closing.' },
        ],
        runs: [
          {
            id: 'review-request-harbor-walk',
            label: 'Jul 29 · 10:00 AM',
            status: 'complete',
            statusLabel: 'Completed',
            summary: 'Review request sent for 18 Harbor Walk',
            detail: 'Closed Jul 22 · request sent on schedule',
            duration: '8 sec',
            latest: true,
            messages: [
              { type: 'ai', text: 'The Harbor Walk closing hit its seven-day mark, so I sent the review request with direct links to Google and Zillow.' },
              { type: 'toolcall', label: 'Sent review request for 18 Harbor Walk' },
            ],
          },
        ],
        messages: [
          { type: 'user', text: 'When a deal closes, wait a week then ask the client for a review on Google and Zillow.' },
          { type: 'ai', text: 'Active. I will watch for closed deals and send the review request seven days after closing.' },
          { type: 'run-divider', label: 'Triggered · Jul 29, 10:00 AM', latest: true },
          { type: 'ai', text: 'The Harbor Walk closing hit its seven-day mark, so I sent the review request with direct links to Google and Zillow.' },
          { type: 'toolcall', label: 'Sent review request for 18 Harbor Walk' },
        ],
      },
      'automation-birthday-checkin': {
        name: 'Client birthday check-in',
        role: 'isa',
        actions: ['texted'],
        automation: true,
        trigger: 'Recurring · Daily at 8:00 AM',
        routineMessages: [
          { type: 'user', text: 'Every morning, text a quick happy birthday message to any past client whose birthday is today.' },
          { type: 'ai', text: 'Scheduled. Every day at 8:00 AM I will check for client birthdays and send a short text.' },
        ],
        runs: [
          {
            id: 'birthday-aug-5',
            label: 'Today, Aug 5 · 8:00 AM',
            status: 'complete',
            statusLabel: 'Completed',
            summary: '2 birthday texts sent',
            detail: 'The Alvarez family and Tom Nguyen',
            duration: '4 sec',
            latest: true,
            messages: [
              { type: 'ai', text: 'Sent birthday texts to the Alvarez family and Tom Nguyen this morning.' },
              { type: 'toolcall', label: 'Sent 2 birthday texts' },
            ],
          },
        ],
        messages: [
          { type: 'user', text: 'Every morning, text a quick happy birthday message to any past client whose birthday is today.' },
          { type: 'ai', text: 'Scheduled. Every day at 8:00 AM I will check for client birthdays and send a short text.' },
          { type: 'run-divider', label: 'Completed · Today, 8:00 AM', latest: true },
          { type: 'ai', text: 'Sent birthday texts to the Alvarez family and Tom Nguyen this morning.' },
          { type: 'toolcall', label: 'Sent 2 birthday texts' },
        ],
      },
      'automation-listing-expiring': {
        name: 'Expiring listing alert',
        role: 'coordinator',
        actions: ['mls'],
        automation: true,
        trigger: 'Event · Listing expires in 14 days',
        routineMessages: [
          { type: 'user', text: 'Warn me 14 days before any of our listings expire so we can talk to the seller about renewing.' },
          { type: 'ai', text: 'Active. I will watch listing expiration dates and flag anything hitting the 14-day mark.' },
        ],
        runs: [
          {
            id: 'expiring-sunset-ter',
            label: 'Today, Aug 5 · 7:40 AM',
            status: 'error',
            statusLabel: 'Stopped',
            summary: '90 Sunset Ter expires in 14 days',
            detail: 'MLS sync failed, expiration date unconfirmed',
            duration: '6 sec',
            latest: true,
            messages: [
              { type: 'ai', text: '90 Sunset Ter is approaching its listing expiration, but I could not confirm the exact date because the MLS sync failed partway through.' },
              { type: 'automation-event', tone: 'error', label: 'Run stopped before confirming expiration date', meta: 'Reconnect the MLS feed to retry' },
            ],
          },
        ],
        messages: [
          { type: 'user', text: 'Warn me 14 days before any of our listings expire so we can talk to the seller about renewing.' },
          { type: 'ai', text: 'Active. I will watch listing expiration dates and flag anything hitting the 14-day mark.' },
          { type: 'run-divider', label: 'Triggered · Today, 7:40 AM', latest: true },
          { type: 'ai', text: '90 Sunset Ter is approaching its listing expiration, but I could not confirm the exact date because the MLS sync failed partway through.' },
          { type: 'automation-event', tone: 'error', label: 'Run stopped before confirming expiration date', meta: 'Reconnect the MLS feed to retry' },
        ],
      },
      'automation-referral-thankyou': {
        name: 'Referral thank-you note',
        role: 'isa',
        actions: ['emailed'],
        automation: true,
        trigger: 'Event · Referral tagged in CRM',
        routineMessages: [
          { type: 'user', text: 'Whenever someone tags a new referral in the CRM, send the referrer a thank-you note the same day.' },
          { type: 'ai', text: 'Active. I will watch for new referral tags and send a thank-you note within the day.' },
        ],
        runs: [
          {
            id: 'referral-patel',
            label: 'Jul 31 · 3:12 PM',
            status: 'complete',
            statusLabel: 'Completed',
            summary: 'Thanked Priya Shah for referring the Patels',
            detail: 'Note sent same day, opened at 4:02 PM',
            duration: '5 sec',
            latest: true,
            messages: [
              { type: 'ai', text: 'Priya Shah referred the Patel family, so I sent her a thank-you note the same afternoon.' },
              { type: 'automation-event', tone: 'success', label: 'Thank-you note delivered', meta: 'Opened at 4:02 PM' },
            ],
          },
        ],
        messages: [
          { type: 'user', text: 'Whenever someone tags a new referral in the CRM, send the referrer a thank-you note the same day.' },
          { type: 'ai', text: 'Active. I will watch for new referral tags and send a thank-you note within the day.' },
          { type: 'run-divider', label: 'Triggered · Jul 31, 3:12 PM', latest: true },
          { type: 'ai', text: 'Priya Shah referred the Patel family, so I sent her a thank-you note the same afternoon.' },
          { type: 'automation-event', tone: 'success', label: 'Thank-you note delivered', meta: 'Opened at 4:02 PM' },
        ],
      },
      'automation-market-report': {
        name: 'Monthly market report',
        role: 'marketing',
        actions: ['documents', 'campaign'],
        automation: true,
        trigger: 'Recurring · 1st of the month at 7:00 AM',
        routineMessages: [
          { type: 'user', text: 'On the first of every month, put together a market report for our farm area and send it to the full sphere.' },
          { type: 'ai', text: 'Scheduled. On the 1st of each month at 7:00 AM I will compile the report and send it to your sphere list.' },
        ],
        runs: [
          {
            id: 'market-report-aug-1',
            label: 'Aug 1 · 7:00 AM',
            status: 'complete',
            statusLabel: 'Completed',
            summary: 'August market report sent to 412 contacts',
            detail: 'Median price up 2.1% from July',
            duration: '27 sec',
            latest: true,
            messages: [
              { type: 'ai', text: 'The August market report is out to 412 contacts. Median price in the farm area rose 2.1% from July, with inventory still tight.' },
              { type: 'toolcall', label: 'Sent August market report to sphere (412 contacts)' },
            ],
          },
        ],
        messages: [
          { type: 'user', text: 'On the first of every month, put together a market report for our farm area and send it to the full sphere.' },
          { type: 'ai', text: 'Scheduled. On the 1st of each month at 7:00 AM I will compile the report and send it to your sphere list.' },
          { type: 'run-divider', label: 'Completed · Aug 1, 7:00 AM', latest: true },
          { type: 'ai', text: 'The August market report is out to 412 contacts. Median price in the farm area rose 2.1% from July, with inventory still tight.' },
          { type: 'toolcall', label: 'Sent August market report to sphere (412 contacts)' },
        ],
      },
      'automation-anniversary': {
        name: 'Home anniversary check-in',
        role: 'isa',
        actions: ['emailed'],
        automation: true,
        trigger: 'One time · Aug 4, 2026 at 10:00 AM',
        routineMessages: [
          { type: 'user', text: 'On August 4, send the Whitfields a one-year home anniversary note and include their closing photo.' },
          { type: 'ai', text: 'Scheduled for August 4 at 10:00 AM. I found the closing photo and prepared a warm check-in for your review.' },
        ],
        runs: [
          {
            id: 'anniversary-whitfield',
            label: 'Aug 4 · 10:00 AM',
            status: 'complete',
            statusLabel: 'Completed',
            summary: 'Whitfield anniversary note delivered',
            detail: 'Closing photo attached, opened at 10:14 AM',
            duration: '9 sec',
            latest: true,
            messages: [
              { type: 'ai', text: 'The anniversary note was sent to Sarah and James Whitfield with their closing photo attached.' },
              { type: 'automation-event', tone: 'success', label: 'Email delivered', meta: 'Opened at 10:14 AM' },
              { type: 'user', text: 'Perfect. Add a reminder for me to call them next week.' },
              { type: 'ai', text: 'Done. I added a call reminder for August 11 at 2:00 PM.' },
            ],
          },
        ],
        messages: [
          { type: 'user', text: 'On August 4, send the Whitfields a one-year home anniversary note and include their closing photo.' },
          { type: 'ai', text: 'Scheduled for August 4 at 10:00 AM. I found the closing photo and prepared a warm check-in for your review.' },
          { type: 'run-divider', label: 'Completed · Aug 4, 10:00 AM', latest: true },
          { type: 'ai', text: 'The anniversary note was sent to Sarah and James Whitfield with their closing photo attached.' },
          { type: 'automation-event', tone: 'success', label: 'Email delivered', meta: 'Opened at 10:14 AM' },
          { type: 'user', text: 'Perfect. Add a reminder for me to call them next week.' },
          { type: 'ai', text: 'Done. I added a call reminder for August 11 at 2:00 PM.' },
        ],
      },
      'automation-open-house-invite': {
        name: 'Open house invite blast',
        role: 'marketing',
        actions: ['emailed', 'campaign'],
        automation: true,
        trigger: 'One time · Jul 28, 2026 at 9:00 AM',
        routineMessages: [
          { type: 'user', text: 'On Jul 28 at 9:00 AM, send an invite for Saturday’s open house at 1847 Maple Ridge Dr to everyone in the neighborhood farm list.' },
          { type: 'ai', text: 'Scheduled for July 28 at 9:00 AM. The invite is drafted and ready for the farm list.' },
        ],
        runs: [
          {
            id: 'open-house-invite-maple-ridge',
            label: 'Jul 28 · 9:00 AM',
            status: 'complete',
            statusLabel: 'Completed',
            summary: 'Invite sent to 286 farm contacts',
            detail: '41 opens within the first hour',
            duration: '11 sec',
            latest: true,
            messages: [
              { type: 'ai', text: 'The open house invite for 1847 Maple Ridge Dr went out to all 286 farm contacts.' },
              { type: 'automation-event', tone: 'success', label: 'Campaign sent', meta: '41 opens in the first hour' },
            ],
          },
        ],
        messages: [
          { type: 'user', text: 'On Jul 28 at 9:00 AM, send an invite for Saturday’s open house at 1847 Maple Ridge Dr to everyone in the neighborhood farm list.' },
          { type: 'ai', text: 'Scheduled for July 28 at 9:00 AM. The invite is drafted and ready for the farm list.' },
          { type: 'run-divider', label: 'Completed · Jul 28, 9:00 AM', latest: true },
          { type: 'ai', text: 'The open house invite for 1847 Maple Ridge Dr went out to all 286 farm contacts.' },
          { type: 'automation-event', tone: 'success', label: 'Campaign sent', meta: '41 opens in the first hour' },
        ],
      },
      'automation-holiday-card': {
        name: 'Holiday card campaign',
        role: 'marketing',
        actions: ['documents', 'campaign'],
        automation: true,
        trigger: 'One time · Dec 15, 2025 at 9:00 AM',
        routineMessages: [
          { type: 'user', text: 'On Dec 15, send the holiday card design to the full client list.' },
          { type: 'ai', text: 'Scheduled for December 15 at 9:00 AM. The card design and mailing list are ready.' },
        ],
        runs: [
          {
            id: 'holiday-card-dec-15',
            label: 'Dec 15, 2025 · 9:00 AM',
            status: 'complete',
            statusLabel: 'Completed',
            summary: 'Holiday cards sent to 530 clients',
            detail: 'Digital and print batches both delivered',
            duration: '34 sec',
            latest: true,
            messages: [
              { type: 'ai', text: 'Holiday cards went out to all 530 clients — the digital batch delivered immediately and the print batch was handed off to the mail vendor.' },
              { type: 'toolcall', label: 'Sent holiday campaign to 530 clients' },
            ],
          },
        ],
        messages: [
          { type: 'user', text: 'On Dec 15, send the holiday card design to the full client list.' },
          { type: 'ai', text: 'Scheduled for December 15 at 9:00 AM. The card design and mailing list are ready.' },
          { type: 'run-divider', label: 'Completed · Dec 15, 9:00 AM', latest: true },
          { type: 'ai', text: 'Holiday cards went out to all 530 clients — the digital batch delivered immediately and the print batch was handed off to the mail vendor.' },
          { type: 'toolcall', label: 'Sent holiday campaign to 530 clients' },
        ],
      },
      'automation-listing-video': {
        name: 'New listing video promo',
        role: 'marketing',
        actions: ['images', 'campaign'],
        automation: true,
        trigger: 'One time · Jul 20, 2026 at 3:00 PM',
        routineMessages: [
          { type: 'user', text: 'On Jul 20, put together a short video promo for the Birchwood Ln listing and post it to social.' },
          { type: 'ai', text: 'Scheduled for July 20 at 3:00 PM. The promo clip is drafted from the listing photos and ready to post.' },
        ],
        runs: [
          {
            id: 'listing-video-birchwood',
            label: 'Jul 20 · 3:00 PM',
            status: 'complete',
            statusLabel: 'Completed',
            summary: 'Video promo posted for 212 Birchwood Ln',
            detail: '1,204 views in the first day',
            duration: '19 sec',
            latest: true,
            messages: [
              { type: 'ai', text: 'The video promo for 212 Birchwood Ln is live across your social accounts.' },
              { type: 'automation-event', tone: 'success', label: 'Promo posted', meta: '1,204 views in the first day' },
            ],
          },
        ],
        messages: [
          { type: 'user', text: 'On Jul 20, put together a short video promo for the Birchwood Ln listing and post it to social.' },
          { type: 'ai', text: 'Scheduled for July 20 at 3:00 PM. The promo clip is drafted from the listing photos and ready to post.' },
          { type: 'run-divider', label: 'Completed · Jul 20, 3:00 PM', latest: true },
          { type: 'ai', text: 'The video promo for 212 Birchwood Ln is live across your social accounts.' },
          { type: 'automation-event', tone: 'success', label: 'Promo posted', meta: '1,204 views in the first day' },
        ],
      },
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
      const sourceIds = this.chatView === 'automations' ? this.automationIds : this.chatSidebarOrder;

      sourceIds.forEach((id, idx) => {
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
            recency: sourceIds.length - idx,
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
      if (this.automations[id]) {
        this.chatView = 'automations';
        if (window.innerWidth <= 640) this.sidebarCollapsed = true;
      }
      this.closeChatSearch();
    },

    // Jobs pane → Chats: used by the card head click target and "View Chat" actions.
    openJobChat(id) {
      this.selectedChatId = id;
      this.sidebarTab = 'chats';
      this.chatView = 'all';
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
      this.chatView = 'all';
      this.activeAgent = 'coordinator';
    },

    // Quickbar "New chat" → mirrors shared/gabbi-drawer.js's startNewChat(): deselect
    // the current chat and clear the composer, rather than creating a sidebar entry
    // right away. The entry itself is only created lazily, on first send (sendMessage()).
    startNewChat() {
      this.closeRunThread(true, false);
      this.sidebarTab = 'chats';
      this.chatView = 'all';
      this._chatBeforeAutomations = null;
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

    autoGrow(el) {
      if (!el) return;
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

    scrollAutomationTimelineToBottom() {
      const el = this.$refs.automationOverview;
      if (el) el.scrollTop = el.scrollHeight;
    },

    automationRoutineReplyFromPrompt(text, chat) {
      const question = /^(what|why|how|when|where|which|who|is|are|can|could|does|do|will)\b/i.test(text) || text.endsWith('?');
      if (question) {
        return `This automation is currently set to ${chat.trigger}. Messages here stay with the routine, while completed runs keep their own threads.`;
      }
      return 'Updated. I will apply that instruction to future runs. Completed run threads will stay unchanged.';
    },

    sendAutomationRoutineMessage(chat, value) {
      if (!Array.isArray(chat.routineMessages)) chat.routineMessages = [];
      const timeline = this.automationTimeline(chat);
      const userMessage = { type: 'user', text: value };
      chat.routineMessages.push(userMessage);
      timeline.push(userMessage);
      this.composerText = '';
      this.sendState = 'loading';
      this.$nextTick(() => {
        this.autoGrow(this.$refs.composerTextarea);
        this.scrollAutomationTimelineToBottom();
      });

      if (this._routineSendTimer) clearTimeout(this._routineSendTimer);
      this._routineSendTimer = setTimeout(() => {
        const reply = { type: 'ai', text: this.automationRoutineReplyFromPrompt(value, chat) };
        chat.routineMessages.push(reply);
        timeline.push(reply);
        this.sendState = this.activeChat === chat ? 'success' : 'idle';
        this.$nextTick(() => this.scrollAutomationTimelineToBottom());
        if (this.sendState === 'success') {
          this._routineSendTimer = setTimeout(() => {
            this.sendState = 'idle';
            this._routineSendTimer = null;
          }, 480);
        } else {
          this._routineSendTimer = null;
        }
      }, 520);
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

      if (chat.automation && (this.automationTreatment === 'v2' || this.automationTreatment === 'v3')) {
        this.sendAutomationRoutineMessage(chat, value);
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
    startFollowup(chat) {
      this.followup.questions = FOLLOWUP_QUESTIONS;
      this.followup.index = 0;
      this.followup.collapsed = false;
      this.followup.answers = [];
      this.followup.selectedIdx = null;
      this.followup.writeInText = '';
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
      chat.messages.push({ type: 'followup-summary', answers: this.followup.answers.slice() });
      this.followup.collapsed = false;
      this.$nextTick(() => this.scrollThreadToBottom());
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
  const maxWidth = () => window.innerWidth <= 820 ? window.innerWidth : window.innerWidth * 0.9;
  const minWidth = () => Math.min(MIN_WIDTH, maxWidth());
  let resizeState = null;

  const syncResizeA11y = () => {
    handle.setAttribute('aria-valuemin', String(Math.round(minWidth())));
    handle.setAttribute('aria-valuemax', String(Math.round(maxWidth())));
    handle.setAttribute('aria-valuenow', String(Math.round(panel.getBoundingClientRect().width)));
  };
  syncResizeA11y();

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
    newWidth = Math.max(minWidth(), Math.min(maxWidth(), newWidth));
    panel.style.width = newWidth + 'px';
    handle.setAttribute('aria-valuenow', String(Math.round(newWidth)));
  });

  handle.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    const step = e.shiftKey ? 120 : 40;
    const direction = e.key === 'ArrowLeft' ? 1 : -1;
    const currentWidth = panel.getBoundingClientRect().width;
    const newWidth = Math.max(minWidth(), Math.min(maxWidth(), currentWidth + direction * step));
    panel.style.width = newWidth + 'px';
    handle.setAttribute('aria-valuenow', String(Math.round(newWidth)));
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
    if (w > max) panel.style.width = Math.max(minWidth(), max) + 'px';
    syncResizeA11y();
  });
});

/* ---------- Four-edge dockable touchpoint ----------
   Pressing for half a second lifts the control into move mode on every pointer type.
   During the gesture it follows the pointer directly, previews the nearest edge
   with hysteresis, and stores an edge + normalized ratio so resize/orientation
   changes cannot strand it. */
document.addEventListener('DOMContentLoaded', function () {
  const touchpoint = document.querySelector('.right-edge-touchpoint');
  if (!touchpoint) return;

  let preview = document.querySelector('.touchpoint-dock-preview');
  if (!preview) {
    preview = document.createElement('div');
    preview.className = 'touchpoint-dock-preview';
    preview.dataset.edge = 'right';
    preview.setAttribute('aria-hidden', 'true');
    document.body.appendChild(preview);
  }

  let status = document.querySelector('.touchpoint-dock-status');
  if (!status) {
    status = document.createElement('span');
    status.className = 'touchpoint-dock-status';
    status.setAttribute('aria-live', 'polite');
    status.setAttribute('aria-atomic', 'true');
    document.body.appendChild(status);
  }

  let helpTooltip = document.getElementById('touchpoint-help-tooltip');
  if (!helpTooltip) {
    const platform = navigator.userAgentData?.platform || navigator.platform || '';
    const usesOptionKey = /mac|iphone|ipad|ipod/i.test(platform);
    const shortcutModifier = usesOptionKey ? '⌥' : 'Alt';
    const spokenModifier = usesOptionKey ? 'Option' : 'Alt';
    helpTooltip = document.createElement('div');
    helpTooltip.id = 'touchpoint-help-tooltip';
    helpTooltip.className = 'touchpoint-help-tooltip';
    helpTooltip.setAttribute('role', 'tooltip');
    helpTooltip.innerHTML = `
      <span class="touchpoint-help-tooltip__row">
        <span class="touchpoint-help-tooltip__reposition-copy">Click and hold, then drag to any edge</span>
      </span>
      <span class="touchpoint-help-tooltip__row">
        <span class="touchpoint-help-tooltip__shortcut" aria-label="Ask Gabbi, ${spokenModifier} plus P">
          <span aria-hidden="true">Ask Gabbi (${shortcutModifier} + P)</span>
        </span>
      </span>`;
    document.body.appendChild(helpTooltip);
  }

  let edgeDragHandle = touchpoint.querySelector('.re-edge-drag-handle');
  if (!edgeDragHandle) {
    edgeDragHandle = document.createElement('span');
    edgeDragHandle.className = 're-edge-drag-handle';
    edgeDragHandle.setAttribute('aria-hidden', 'true');
    touchpoint.prepend(edgeDragHandle);
  }

  touchpoint.dataset.dockEdge ||= 'right';
  touchpoint.dataset.repositionMode = 'anywhere';
  touchpoint.setAttribute('aria-keyshortcuts', 'Alt+P Alt+M');
  touchpoint.setAttribute('aria-describedby', helpTooltip.id);
  touchpoint.removeAttribute('title');

  const EDGES = ['top', 'right', 'bottom', 'left'];
  const STORAGE_KEY = 'v2DrawerTouchpointDockV2';
  const LEGACY_STORAGE_KEY = 'v2DrawerTouchpointTopRatio';
  const HOLD_MS = 500;
  const HOLD_CUE_MS = 120;
  const CLICK_SLOP_PX = 8;
  const EDGE_MARGIN = 12;
  const EDGE_HYSTERESIS = 20;
  const FLOAT_MARGIN = 8;
  const OVERSHOOT_DAMPING = 0.24;
  const MAX_OVERSHOOT = 36;
  const TOOLTIP_DELAY_MS = 450;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let shortSize = 45;
  let longSize = 122;
  let gesture = null;
  let settleTimer = null;
  let settleListener = null;
  let returnAnimation = null;
  let tooltipTimer = null;
  let interactionMode = 'anywhere';

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function normalizeDock(value) {
    const edge = EDGES.includes(value?.edge) ? value.edge : 'right';
    const parsedRatio = Number(value?.ratio);
    const ratio = Number.isFinite(parsedRatio) ? clamp(parsedRatio, 0, 1) : 0.5;
    return { version: 2, edge, ratio };
  }

  function readDock() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (saved) return normalizeDock(saved);
    } catch {}

    try {
      const legacy = parseFloat(localStorage.getItem(LEGACY_STORAGE_KEY));
      if (Number.isFinite(legacy)) return normalizeDock({ edge: 'right', ratio: legacy });
    } catch {}

    return normalizeDock({ edge: 'right', ratio: 0.5 });
  }

  let currentDock = readDock();

  function saveDock() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(currentDock));
      localStorage.removeItem(LEGACY_STORAGE_KEY);
    } catch {}
  }

  function updateMeasurements() {
    if (touchpoint.dataset.dockEdge === 'floating' || touchpoint.classList.contains('right-edge-touchpoint--flattening')) return;
    const rect = touchpoint.getBoundingClientRect();
    if (rect.width < 20 || rect.height < 20) return;
    shortSize = Math.min(rect.width, rect.height);
    longSize = Math.max(rect.width, rect.height);
  }

  function edgeSize(edge) {
    return edge === 'left' || edge === 'right'
      ? { width: shortSize, height: longSize }
      : { width: longSize, height: shortSize };
  }

  function safeInsets() {
    const style = getComputedStyle(touchpoint);
    const read = (name) => {
      const parsed = parseFloat(style.getPropertyValue(name));
      return Number.isFinite(parsed) ? parsed : 0;
    };
    return {
      top: read('--tp-safe-top'),
      right: read('--tp-safe-right'),
      bottom: read('--tp-safe-bottom'),
      left: read('--tp-safe-left'),
    };
  }

  function viewportRect() {
    const doc = document.documentElement;
    const visual = window.visualViewport;
    const visualIsInset = visual && (
      visual.offsetLeft > 0 || visual.offsetTop > 0 || visual.height < window.innerHeight - 1
    );
    if (visualIsInset) {
      return {
        left: visual.offsetLeft,
        top: visual.offsetTop,
        width: Math.min(visual.width, doc.clientWidth),
        height: visual.height,
        right: visual.offsetLeft + Math.min(visual.width, doc.clientWidth),
        bottom: visual.offsetTop + visual.height,
      };
    }
    const width = doc.clientWidth;
    const height = window.innerHeight;
    return { left: 0, top: 0, width, height, right: width, bottom: height };
  }

  function positionHelpTooltip() {
    const triggerRect = touchpoint.getBoundingClientRect();
    const tooltipRect = { width: helpTooltip.offsetWidth, height: helpTooltip.offsetHeight };
    const viewport = viewportRect();
    const margin = 12;
    const gap = 12;
    const edge = touchpoint.dataset.dockEdge;
    const handleOffset = interactionMode === 'right-edge' && edge === 'right'
      ? triggerRect.left - edgeDragHandle.getBoundingClientRect().left
      : 0;
    let side = edge === 'right' ? 'left'
      : edge === 'left' ? 'right'
        : edge === 'top' ? 'bottom'
          : edge === 'bottom' ? 'top'
            : triggerRect.left - viewport.left >= viewport.right - triggerRect.right ? 'left' : 'right';
    let x;
    let y;

    if (side === 'left' || side === 'right') {
      x = side === 'left'
        ? triggerRect.left - handleOffset - gap - tooltipRect.width
        : triggerRect.right + gap;
      y = triggerRect.top + (triggerRect.height - tooltipRect.height) / 2;
    } else {
      x = triggerRect.left + (triggerRect.width - tooltipRect.width) / 2;
      y = side === 'top'
        ? triggerRect.top - gap - tooltipRect.height
        : triggerRect.bottom + gap;
    }

    const minX = viewport.left + margin;
    const minY = viewport.top + margin;
    const maxX = Math.max(minX, viewport.right - margin - tooltipRect.width);
    const maxY = Math.max(minY, viewport.bottom - margin - tooltipRect.height);
    helpTooltip.style.left = `${clamp(x, minX, maxX).toFixed(2)}px`;
    helpTooltip.style.top = `${clamp(y, minY, maxY).toFixed(2)}px`;
  }

  function hideHelpTooltip() {
    clearTimeout(tooltipTimer);
    tooltipTimer = null;
    helpTooltip.classList.remove('is-visible');
  }

  function showHelpTooltip() {
    tooltipTimer = null;
    if (gesture || touchpoint.getClientRects().length === 0) return;
    positionHelpTooltip();
    helpTooltip.classList.add('is-visible');
  }

  function scheduleHelpTooltip(delay = TOOLTIP_DELAY_MS) {
    clearTimeout(tooltipTimer);
    tooltipTimer = setTimeout(showHelpTooltip, delay);
  }

  function axisBounds(edge, size) {
    const viewport = viewportRect();
    const safe = safeInsets();
    const minX = viewport.left + safe.left + EDGE_MARGIN;
    const minY = viewport.top + safe.top + EDGE_MARGIN;
    return {
      viewport,
      safe,
      minX,
      maxX: Math.max(minX, viewport.right - safe.right - EDGE_MARGIN - size.width),
      minY,
      maxY: Math.max(minY, viewport.bottom - safe.bottom - EDGE_MARGIN - size.height),
    };
  }

  function positionForDock(dock, explicitSize) {
    const size = explicitSize || edgeSize(dock.edge);
    const bounds = axisBounds(dock.edge, size);
    const { viewport, safe } = bounds;
    if (dock.edge === 'left' || dock.edge === 'right') {
      return {
        x: dock.edge === 'left' ? viewport.left + safe.left : viewport.right - safe.right - size.width,
        y: bounds.minY + dock.ratio * (bounds.maxY - bounds.minY),
        size,
      };
    }
    return {
      x: bounds.minX + dock.ratio * (bounds.maxX - bounds.minX),
      y: dock.edge === 'top' ? viewport.top + safe.top : viewport.bottom - safe.bottom - size.height,
      size,
    };
  }

  function setTransform(x, y, scale = 1) {
    const safeX = Number.isFinite(x) ? x : 0;
    const safeY = Number.isFinite(y) ? y : 0;
    touchpoint.style.transform = `translate3d(${safeX.toFixed(2)}px, ${safeY.toFixed(2)}px, 0) scale(${scale})`;
  }

  function hidePreview() {
    preview.classList.remove('is-visible');
  }

  function announce(message) {
    status.textContent = '';
    requestAnimationFrame(() => { status.textContent = message; });
  }

  function clearSettle() {
    clearTimeout(settleTimer);
    settleTimer = null;
    if (settleListener) touchpoint.removeEventListener('transitionend', settleListener);
    settleListener = null;
    touchpoint.classList.remove('right-edge-touchpoint--settling');
    touchpoint.style.transition = '';
  }

  function restore() {
    clearSettle();
    if (interactionMode === 'right-edge' && currentDock.edge !== 'right') {
      currentDock = normalizeDock({ edge: 'right', ratio: currentDock.ratio });
    }
    touchpoint.classList.add('right-edge-touchpoint--positioned');
    touchpoint.classList.remove(
      'right-edge-touchpoint--holding',
      'right-edge-touchpoint--dragging',
      'right-edge-touchpoint--edge-dragging',
    );
    touchpoint.dataset.dockEdge = currentDock.edge;
    const position = positionForDock(currentDock);
    setTransform(position.x, position.y, 1);
    hidePreview();
    if (helpTooltip.classList.contains('is-visible')) positionHelpTooltip();
  }

  function setInteractionMode(mode) {
    const nextMode = mode === 'right-edge' ? 'right-edge' : 'anywhere';
    cancelActiveGesture();
    hideHelpTooltip();
    interactionMode = nextMode;
    touchpoint.dataset.repositionMode = nextMode;

    const repositionCopy = helpTooltip.querySelector('.touchpoint-help-tooltip__reposition-copy');
    if (repositionCopy) {
      repositionCopy.textContent = nextMode === 'right-edge'
        ? 'Drag the handle to move along the right edge'
        : 'Click and hold, then drag to any edge';
    }

    if (nextMode === 'right-edge' && currentDock.edge !== 'right') {
      currentDock = normalizeDock({ edge: 'right', ratio: currentDock.ratio });
      saveDock();
    }
    restore();
  }

  function animateReturn() {
    if (prefersReducedMotion || typeof touchpoint.animate !== 'function') return;
    returnAnimation?.cancel();
    returnAnimation = touchpoint.animate([
      { opacity: 0, filter: 'blur(2px)' },
      { opacity: 1, filter: 'blur(0)' },
    ], {
      duration: 180,
      easing: 'cubic-bezier(0.23, 1, 0.32, 1)',
    });
  }

  function projectedDock(edge, centerX, centerY) {
    const size = edgeSize(edge);
    const bounds = axisBounds(edge, size);
    if (edge === 'left' || edge === 'right') {
      const y = clamp(centerY - size.height / 2, bounds.minY, bounds.maxY);
      const span = bounds.maxY - bounds.minY;
      return normalizeDock({ edge, ratio: span > 0 ? (y - bounds.minY) / span : 0.5 });
    }
    const x = clamp(centerX - size.width / 2, bounds.minX, bounds.maxX);
    const span = bounds.maxX - bounds.minX;
    return normalizeDock({ edge, ratio: span > 0 ? (x - bounds.minX) / span : 0.5 });
  }

  function nearestEdge(centerX, centerY, activeEdge) {
    const viewport = viewportRect();
    const distances = {
      top: Math.abs(centerY - viewport.top),
      right: Math.abs(viewport.right - centerX),
      bottom: Math.abs(viewport.bottom - centerY),
      left: Math.abs(centerX - viewport.left),
    };
    const candidate = EDGES.reduce((best, edge) => distances[edge] < distances[best] ? edge : best, EDGES[0]);
    if (!activeEdge || candidate === activeEdge) return candidate;
    return distances[candidate] + EDGE_HYSTERESIS < distances[activeEdge] ? candidate : activeEdge;
  }

  function positionPreview(dock) {
    const position = positionForDock(dock);
    const viewport = viewportRect();
    const safe = safeInsets();
    const vertical = dock.edge === 'left' || dock.edge === 'right';
    const length = Math.max(64, (vertical ? position.size.height : position.size.width) - 24);
    const thickness = 5;
    let x;
    let y;
    if (vertical) {
      x = dock.edge === 'left' ? viewport.left + safe.left : viewport.right - safe.right - thickness;
      y = position.y + (position.size.height - length) / 2;
      preview.style.width = `${thickness}px`;
      preview.style.height = `${length}px`;
    } else {
      x = position.x + (position.size.width - length) / 2;
      y = dock.edge === 'top' ? viewport.top + safe.top : viewport.bottom - safe.bottom - thickness;
      preview.style.width = `${length}px`;
      preview.style.height = `${thickness}px`;
    }
    preview.dataset.edge = dock.edge;
    preview.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
    preview.classList.add('is-visible');
  }

  function rubberClamp(value, min, max) {
    if (value < min) return min - Math.min((min - value) * OVERSHOOT_DAMPING, MAX_OVERSHOOT);
    if (value > max) return max + Math.min((value - max) * OVERSHOOT_DAMPING, MAX_OVERSHOOT);
    return value;
  }

  function updateLiveDrag(clientX, clientY) {
    if (!gesture?.dragging) return;

    if (gesture.edgeOnly) {
      const size = { width: gesture.width, height: gesture.height };
      const bounds = axisBounds('right', size);
      const unclampedY = clientY - gesture.grabOffsetY;
      const y = rubberClamp(unclampedY, bounds.minY, bounds.maxY);
      const settledY = clamp(y, bounds.minY, bounds.maxY);
      const span = bounds.maxY - bounds.minY;
      const x = bounds.viewport.right - bounds.safe.right - gesture.width;
      gesture.x = x;
      gesture.y = y;
      gesture.previewDock = normalizeDock({
        edge: 'right',
        ratio: span > 0 ? (settledY - bounds.minY) / span : 0.5,
      });
      setTransform(x, y, 1);
      hidePreview();
      return;
    }

    const viewport = viewportRect();
    const minX = viewport.left + FLOAT_MARGIN;
    const maxX = Math.max(minX, viewport.right - FLOAT_MARGIN - gesture.width);
    const minY = viewport.top + FLOAT_MARGIN;
    const maxY = Math.max(minY, viewport.bottom - FLOAT_MARGIN - gesture.height);
    const x = rubberClamp(clientX - gesture.grabOffsetX, minX, maxX);
    const y = rubberClamp(clientY - gesture.grabOffsetY, minY, maxY);
    gesture.x = x;
    gesture.y = y;
    setTransform(x, y, 1.03);

    const centerX = x + gesture.width / 2;
    const centerY = y + gesture.height / 2;
    gesture.targetEdge = nearestEdge(centerX, centerY, gesture.targetEdge);
    gesture.previewDock = projectedDock(gesture.targetEdge, centerX, centerY);
    positionPreview(gesture.previewDock);
  }

  function queueLiveDrag(clientX, clientY) {
    if (!gesture) return;
    gesture.lastX = clientX;
    gesture.lastY = clientY;
    if (gesture.raf) return;
    gesture.raf = requestAnimationFrame(() => {
      if (!gesture) return;
      gesture.raf = null;
      updateLiveDrag(gesture.lastX, gesture.lastY);
    });
  }

  function clearGestureTimers(value) {
    clearTimeout(value?.cueTimer);
    clearTimeout(value?.holdTimer);
    if (value?.raf) cancelAnimationFrame(value.raf);
  }

  function beginDrag() {
    if (!gesture || gesture.dragging) return;
    clearGestureTimers(gesture);
    const start = touchpoint.getBoundingClientRect();
    const anchorX = gesture.keyboard ? 0.5 : gesture.anchorX;
    const anchorY = gesture.keyboard ? 0.5 : gesture.anchorY;

    touchpoint.style.transition = 'none';
    touchpoint.classList.remove('right-edge-touchpoint--holding', 'right-edge-touchpoint--settling');

    if (gesture.edgeOnly) {
      touchpoint.classList.remove('right-edge-touchpoint--dragging');
      touchpoint.classList.add('right-edge-touchpoint--positioned', 'right-edge-touchpoint--edge-dragging');
      touchpoint.dataset.dockEdge = 'right';
      gesture.width = touchpoint.offsetWidth || start.width || shortSize;
      gesture.height = touchpoint.offsetHeight || start.height || longSize;
      gesture.grabOffsetY = gesture.lastY - start.top;
      gesture.dragging = true;
      gesture.targetEdge = 'right';
      gesture.previewDock = normalizeDock({ edge: 'right', ratio: gesture.originalDock.ratio });
      touchpoint.style.transition = '';
      updateLiveDrag(gesture.lastX, gesture.lastY);
      return;
    }

    touchpoint.classList.remove('right-edge-touchpoint--edge-dragging');
    touchpoint.classList.add('right-edge-touchpoint--positioned', 'right-edge-touchpoint--dragging');
    touchpoint.dataset.dockEdge = 'floating';

    gesture.width = touchpoint.offsetWidth || longSize;
    gesture.height = touchpoint.offsetHeight || shortSize;
    const x = gesture.lastX - anchorX * gesture.width;
    const y = gesture.lastY - anchorY * gesture.height;
    gesture.grabOffsetX = gesture.lastX - x;
    gesture.grabOffsetY = gesture.lastY - y;
    gesture.dragging = true;
    gesture.targetEdge = gesture.originalDock.edge;
    touchpoint.style.transition = '';
    updateLiveDrag(gesture.lastX, gesture.lastY);
  }

  function markClickSuppressed() {
    touchpoint.dataset.suppressDockClick = 'true';
    setTimeout(() => { delete touchpoint.dataset.suppressDockClick; }, 0);
  }

  function finishDrag({ cancel = false, keyboard = false } = {}) {
    if (!gesture) return;
    const finished = gesture;
    clearGestureTimers(finished);
    gesture = null;
    touchpoint.classList.remove('right-edge-touchpoint--holding');

    if (!finished.dragging) {
      if (finished.moved) markClickSuppressed();
      restore();
      return;
    }

    if (cancel) {
      currentDock = finished.originalDock;
      touchpoint.classList.remove('right-edge-touchpoint--dragging', 'right-edge-touchpoint--edge-dragging');
      restore();
      announce('Repositioning canceled.');
      return;
    }

    const oldRect = touchpoint.getBoundingClientRect();
    currentDock = normalizeDock(finished.previewDock || finished.originalDock);
    saveDock();
    touchpoint.classList.remove('right-edge-touchpoint--dragging', 'right-edge-touchpoint--edge-dragging');
    touchpoint.classList.add('right-edge-touchpoint--settling');
    touchpoint.dataset.dockEdge = currentDock.edge;

    touchpoint.style.transition = 'none';
    const settledSize = {
      width: touchpoint.offsetWidth || edgeSize(currentDock.edge).width,
      height: touchpoint.offsetHeight || edgeSize(currentDock.edge).height,
    };
    const startX = oldRect.left + oldRect.width / 2 - settledSize.width / 2;
    const startY = oldRect.top + oldRect.height / 2 - settledSize.height / 2;
    setTransform(startX, startY, finished.edgeOnly ? 1 : 1.03);
    void touchpoint.offsetWidth;
    touchpoint.style.transition = '';

    const target = positionForDock(currentDock, settledSize);
    const cleanup = () => {
      clearSettle();
      touchpoint.dataset.dockEdge = currentDock.edge;
      setTransform(target.x, target.y, 1);
      updateMeasurements();
      hidePreview();
      announce(`AI activity control docked to the ${currentDock.edge} edge.`);
    };

    if (keyboard || prefersReducedMotion) {
      setTransform(target.x, target.y, 1);
      cleanup();
    } else {
      settleListener = (event) => {
        if (event.target !== touchpoint || event.propertyName !== 'transform') return;
        cleanup();
      };
      touchpoint.addEventListener('transitionend', settleListener);
      settleTimer = setTimeout(cleanup, 520);
      requestAnimationFrame(() => setTransform(target.x, target.y, 1));
    }

    if (!keyboard) markClickSuppressed();
  }

  function cancelActiveGesture() {
    if (!gesture) return;
    finishDrag({ cancel: true, keyboard: Boolean(gesture.keyboard) });
  }

  touchpoint.addEventListener('pointerenter', (event) => {
    if (event.pointerType !== 'touch') scheduleHelpTooltip();
  });
  touchpoint.addEventListener('pointerleave', hideHelpTooltip);
  touchpoint.addEventListener('pointerdown', hideHelpTooltip);
  touchpoint.addEventListener('focus', () => {
    requestAnimationFrame(() => {
      if (touchpoint.matches(':focus-visible')) scheduleHelpTooltip(0);
    });
  });
  touchpoint.addEventListener('blur', hideHelpTooltip);

  touchpoint.addEventListener('pointerdown', (event) => {
    if (gesture || (event.button !== undefined && event.button !== 0) || event.isPrimary === false) return;
    if (touchpoint.classList.contains('right-edge-touchpoint--settling')) restore();
    const startsEdgeDrag = interactionMode === 'right-edge'
      && Boolean(event.target.closest?.('.re-edge-drag-handle'));
    if (interactionMode === 'right-edge' && !startsEdgeDrag) return;

    const rect = touchpoint.getBoundingClientRect();
    gesture = {
      pointerId: event.pointerId,
      pointerType: event.pointerType || 'mouse',
      startX: event.clientX,
      startY: event.clientY,
      lastX: event.clientX,
      lastY: event.clientY,
      anchorX: clamp((event.clientX - rect.left) / Math.max(rect.width, 1), 0, 1),
      anchorY: clamp((event.clientY - rect.top) / Math.max(rect.height, 1), 0, 1),
      originalDock: { ...currentDock },
      dragging: false,
      moved: false,
      keyboard: false,
      edgeOnly: startsEdgeDrag,
    };

    try { touchpoint.setPointerCapture(event.pointerId); } catch {}
    if (startsEdgeDrag) {
      event.preventDefault();
      beginDrag();
      return;
    }
    gesture.cueTimer = setTimeout(() => {
      if (gesture && !gesture.dragging) touchpoint.classList.add('right-edge-touchpoint--holding');
    }, HOLD_CUE_MS);
    gesture.holdTimer = setTimeout(beginDrag, HOLD_MS);
  });

  touchpoint.addEventListener('pointermove', (event) => {
    if (!gesture || gesture.keyboard || event.pointerId !== gesture.pointerId) return;
    const distance = Math.hypot(event.clientX - gesture.startX, event.clientY - gesture.startY);
    gesture.lastX = event.clientX;
    gesture.lastY = event.clientY;
    gesture.moved ||= distance > CLICK_SLOP_PX;

    if (!gesture?.dragging) return;
    event.preventDefault();
    queueLiveDrag(event.clientX, event.clientY);
  }, { passive: false });

  function endPointerGesture(event, cancel) {
    if (!gesture || gesture.keyboard || event.pointerId !== gesture.pointerId) return;
    const pointerId = gesture.pointerId;
    if (gesture.dragging && !cancel) {
      gesture.lastX = event.clientX;
      gesture.lastY = event.clientY;
      updateLiveDrag(event.clientX, event.clientY);
    }
    try { touchpoint.releasePointerCapture(pointerId); } catch {}
    finishDrag({ cancel });
  }

  touchpoint.addEventListener('pointerup', (event) => endPointerGesture(event, false));
  touchpoint.addEventListener('pointercancel', (event) => endPointerGesture(event, true));

  // Keyboard alternative to a drag: Alt+M lifts the focused touchpoint. Anywhere
  // mode uses all arrows; right-edge mode accepts only Up and Down.
  touchpoint.addEventListener('keydown', (event) => {
    if (!event.altKey || event.key.toLowerCase() !== 'm' || gesture) return;
    event.preventDefault();
    event.stopPropagation();
    const rect = touchpoint.getBoundingClientRect();
    gesture = {
      pointerId: null,
      pointerType: 'keyboard',
      startX: rect.left + rect.width / 2,
      startY: rect.top + rect.height / 2,
      lastX: rect.left + rect.width / 2,
      lastY: rect.top + rect.height / 2,
      anchorX: 0.5,
      anchorY: 0.5,
      originalDock: { ...currentDock },
      dragging: false,
      moved: false,
      keyboard: true,
      edgeOnly: interactionMode === 'right-edge',
    };
    beginDrag();
    announce(interactionMode === 'right-edge'
      ? 'Move mode. Use Up and Down, Enter to dock, or Escape to cancel.'
      : 'Move mode. Use arrow keys, Enter to dock, or Escape to cancel.');
  });

  // Option/Alt+P opens the right-side drawer from anywhere. KeyboardEvent.code
  // keeps the shortcut stable on macOS, where event.key becomes “π” for ⌥P.
  window.addEventListener('keydown', (event) => {
    const isDrawerShortcut = event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey
      && (event.code === 'KeyP' || event.key?.toLowerCase() === 'p');
    if (!isDrawerShortcut) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    hideHelpTooltip();
    if (event.repeat || gesture || touchpoint.classList.contains('right-edge-touchpoint--flattening')) return;
    const panel = document.querySelector('.drawer-panel');
    if (panel?.classList.contains('is-open')) return;
    touchpoint.dispatchEvent(new CustomEvent('click', {
      bubbles: true,
      cancelable: true,
      detail: { drawerShortcut: true },
    }));
  }, true);

  window.addEventListener('keydown', (event) => {
    if (!gesture?.dragging) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopImmediatePropagation();
      finishDrag({ cancel: true, keyboard: Boolean(gesture.keyboard) });
      touchpoint.focus({ preventScroll: true });
      return;
    }
    if (!gesture.keyboard) return;
    if (event.key === 'Enter') {
      event.preventDefault();
      event.stopImmediatePropagation();
      finishDrag({ keyboard: true });
      touchpoint.focus({ preventScroll: true });
      return;
    }
    const deltas = {
      ArrowUp: [0, -1],
      ArrowRight: [1, 0],
      ArrowDown: [0, 1],
      ArrowLeft: [-1, 0],
    };
    const delta = deltas[event.key];
    if (!delta) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    if (gesture.edgeOnly && delta[0] !== 0) return;
    const step = event.shiftKey ? 48 : 16;
    queueLiveDrag(gesture.lastX + delta[0] * step, gesture.lastY + delta[1] * step);
  }, true);

  document.addEventListener('click', (event) => {
    if (touchpoint.dataset.suppressDockClick !== 'true') return;
    if (event.target === touchpoint || touchpoint.contains(event.target)) {
      event.preventDefault();
      event.stopPropagation();
      delete touchpoint.dataset.suppressDockClick;
    }
  }, true);

  window.addEventListener('blur', cancelActiveGesture);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) cancelActiveGesture();
  });

  function handleViewportChange() {
    if (gesture?.dragging) {
      updateLiveDrag(gesture.lastX, gesture.lastY);
    } else {
      restore();
    }
  }
  window.addEventListener('resize', handleViewportChange);
  window.visualViewport?.addEventListener('resize', handleViewportChange);
  window.visualViewport?.addEventListener('scroll', handleViewportChange);
  window.addEventListener('storage', (event) => {
    if (event.key !== STORAGE_KEY || gesture) return;
    currentDock = readDock();
    restore();
  });

  updateMeasurements();
  touchpoint.classList.add('right-edge-touchpoint--positioned');
  restore();

  window.drawerTouchpointDock = {
    restore,
    animateReturn,
    cancelActiveGesture,
    setInteractionMode,
    getDock: () => ({ ...currentDock }),
    getInteractionMode: () => interactionMode,
  };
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
