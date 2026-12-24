/* ==========================================================================
   AZORA FORUMS — SETTINGS
   This is the one file you edit to change how the forums work.
   After editing, commit and Vercel redeploys on its own.
   ========================================================================== */

module.exports = {
  // ---- WHO CAN MANAGE ------------------------------------------------------

  // Memberstack plans. Admins and moderators can pin, lock, move, edit and
  // remove any post, handle reports, ban members and manage the forum list.
  ADMIN_PLAN_ID: "pln_administrator-jz1ge0dzd",
  MODERATOR_PLAN_ID: "pln_moderator-zh8z0cl8",

  // Developers (and admins) can still see features that are switched to
  // "dev mode" — with a DEV badge. Everyone else sees "Under construction".
  DEVELOPER_PLAN_ID: "pln_developer-qk9e0ch7",

  // Set to false if only admins (not moderators) should create, rename or
  // archive forums. Moderators keep every other power either way.
  MODERATORS_CAN_MANAGE_FORUMS: true,

  // Members on these plans get a "Business" badge and show their business name.
  BUSINESS_PLAN_IDS: ["pln_business-5i1py0esb"],

  // Memberstack custom fields used for the name shown on posts.
  NAME_FIELDS: ["name", "first-name"],
  BUSINESS_NAME_FIELD: "business-name",

  // ---- POST TYPES ----------------------------------------------------------
  // The key is what's saved. "question" posts can be marked solved.
  KINDS: {
    question: "Question",
    tip: "Tip / How-to",
    discussion: "Discussion",
    showcase: "Showcase",
  },

  // ---- LIMITS --------------------------------------------------------------
  TITLE_MAX_CHARS: 150,
  BODY_MAX_CHARS: 10000,
  REPLY_MAX_CHARS: 5000,
  IMAGES_PER_THREAD: 4,
  IMAGES_PER_REPLY: 3,

  // Per member, per rolling hour (moderators and admins are exempt).
  THREADS_PER_HOUR: 5,
  REPLIES_PER_HOUR: 40,
  UPLOADS_PER_HOUR: 40,
  REPORTS_PER_HOUR: 20,

  PAGE_SIZE: 20,

  // ---- LINKS ---------------------------------------------------------------
  FORUMS_URL: process.env.FORUMS_URL || "https://www.azoraapp.com/forums",

  // ---- EMAIL WHEN SOMEONE REPLIES (optional) -------------------------------
  // Needs RESEND_API_KEY in Vercel. Members can turn these off from the forums.
  EMAIL_FROM: process.env.FORUMS_EMAIL_FROM || "Azora Forums <updates@contact.azoraapp.com>",

  // ---- SECURITY ------------------------------------------------------------
  ALLOWED_ORIGINS: [
    "https://www.azoraapp.com",
    "https://azoraapp.com",
    /\.webflow\.io$/,
  ],

  // Images on posts must live on Webflow's CDN (where our uploads go).
  ALLOWED_IMAGE_HOST_SUFFIXES: ["website-files.com", "webflow.com"],

  // Name of the Webflow Assets folder uploads go into (created if missing).
  UPLOAD_FOLDER_NAME: "Forum uploads",

  // How long public pages may be cached at Vercel's edge (seconds).
  FEED_CACHE_SECONDS: 10,

  // ---- INBOX ---------------------------------------------------------------
  // Business review decisions add/remove these Memberstack plans (same IDs as
  // the accounts project).
  BUSINESS_PLANS: {
    pending: "pln_business-registration-pending-8216101z6",
    approved: "pln_business-approved-m41qi0ern",
    scholarship: "pln_business-scholarship-applied-4016201mr",
  },
  DASHBOARD_URL: "/app/dash",

  // ---- FOLLOWING BUSINESSES -------------------------------------------------
  BUSINESS_COLLECTION_ID: process.env.BUSINESS_COLLECTION_ID || "681fd67661501902f76f308a",
  BUSINESS_PAGE_PREFIX: "/businesses/",        // business pages live at /businesses/<slug>
  // Copies kept in step for use in Webflow designs / Memberstack (optional):
  //   Business item "Followers" (Number)  ·  member custom fields "followers" (count, on the owner)
  //   and "following" (comma-separated Business item IDs, on the follower)
  FOLLOWERS_FIELD_NAME: "Followers",
  MS_FOLLOWERS_FIELD: "followers",
  MS_FOLLOWING_FIELD: "following",
  FOLLOWS_PER_HOUR: 60,

  // ---- FEATURE SWITCHES (admin panel) --------------------------------------
  // Webflow page where the admin panel lives (used for "Manage" links).
  ADMIN_PAGE: "/admin",

  // ---- EVENTS ----------------------------------------------------------------
  // Events live in the Webflow "Events" collection (so /events/... pages work).
  // Who hosts one, its end time, its place and whether it's a banner event are
  // kept in this project's database. Meetings (the calendar) are separate.
  EVENTS_COLLECTION_ID: process.env.EVENTS_COLLECTION_ID || "685359c1f5bcc719299a47fb",
  // Event times are entered and shown on this clock.
  EVENT_TIMEZONE: "America/New_York",
  // An event with no end time counts as over this many hours after it starts.
  EVENT_DEFAULT_HOURS: 3,
  // What an event can be listed under. Field names are Webflow display names.
  EVENT_HOSTS: {
    business: { label: "Business", collection: process.env.BUSINESS_COLLECTION_ID || "681fd67661501902f76f308a", name: ["Business Name", "Name"], image: ["Logo"] },
    group: { label: "Group", collection: process.env.GROUPS_COLLECTION_ID || "691808417f1219f2df64455d", name: ["Name"], image: ["Group Image"] },
    church: { label: "Church", collection: process.env.CHURCHES_COLLECTION_ID || "68def8263b981dedc9c3eb6f", name: ["Name"], image: ["Logo"] },
  },
  // Their pages on the site: each one lists its own upcoming events.
  EVENT_HOST_PAGES: { business: ["/businesses/*"], group: ["/groups/*"], church: ["/churces/*", "/churches/*"] },
  // The dashboard page the new layout runs on.
  DASH_PAGE: "/app/dash",

  // ---- SIDEBAR NAVIGATION ----------------------------------------------------
  // Pages that keep the Webflow navbar even when the sidebar is on (a video
  // call needs the whole screen).
  NAV_SKIP_PAGES: ["/app/meet"],

  // ---- HOLIDAY STYLES --------------------------------------------------------
  // Turned on/off (and re-dated) in the admin panel. All of them start off.
  //   start / end      first and last day, "MM-DD", every year
  //   moving           a day that changes every year: "easter" or "thanksgiving",
  //                    shown from `before` days ahead until `after` days past it
  // The look of each one lives in public/azora-holidays.js under the same key.
  HOLIDAYS: [
    { key: "new-year", name: "New Year's", emoji: "🎉", start: "12-31", end: "01-02", greeting: "Happy New Year from Azora!" },
    { key: "valentines", name: "Valentine's Day", emoji: "💜", start: "02-10", end: "02-14", greeting: "Happy Valentine's Day from Azora!" },
    { key: "st-patricks", name: "St. Patrick's Day", emoji: "🍀", start: "03-14", end: "03-17", greeting: "Happy St. Patrick's Day from Azora!" },
    { key: "easter", name: "Easter", emoji: "🌷", moving: "easter", before: 6, after: 0, greeting: "Happy Easter from Azora!" },
    { key: "july-4", name: "Independence Day", emoji: "🎆", start: "07-01", end: "07-04", greeting: "Happy 4th of July from Azora!" },
    { key: "halloween", name: "Halloween", emoji: "🎃", start: "10-24", end: "10-31", greeting: "Happy Halloween from Azora!" },
    { key: "thanksgiving", name: "Thanksgiving", emoji: "🍂", moving: "thanksgiving", before: 6, after: 0, greeting: "Happy Thanksgiving from Azora!" },
    { key: "christmas", name: "Christmas", emoji: "🎄", start: "12-01", end: "12-26", greeting: "Merry Christmas from Azora!" },
  ],
  // Whose midnight counts when a holiday starts and ends.
  HOLIDAY_TIMEZONE: "America/New_York",
  // Pages that never get decorated (nobody wants snow over a video call).
  HOLIDAY_SKIP_PAGES: ["/app/meet"],

  // Features created the first time the switches are set up. Add, edit or
  // remove them from the admin panel afterwards — this list isn't used again.
  //   paths:     pages that show "Under construction" ("/business/*" = every page under /business/)
  //   selectors: page sections to swap for an "Under construction" card
  // Every feature also covers any Webflow element with the custom attribute
  // data-azora-feature="<key>". Directory tabs use the keys businesses,
  // groups, audios, churches and lkbi.
  // ---- HOMEPAGE FEATURE CARDS ------------------------------------------------
  // What the homepage's "Explore Azora" and "Coming soon" sections start with.
  // Used once, the first time the database is set up. After that, admins edit
  // the cards right on the homepage (this list is not read again).
  STARTER_SHOWCASE: [
    { section: "live", icon: "store", title: "Businesses", description: "Local businesses you can follow, contact and support.", linkLabel: "Browse businesses", link: "/app/dash#businesses" },
    { section: "live", icon: "users", title: "Groups", description: "Networking groups, book clubs and more. Join one or start your own.", linkLabel: "Find a group", link: "/app/dash#groups" },
    { section: "live", icon: "church", title: "Churches", description: "Find a church home in your community.", linkLabel: "See churches", link: "/app/dash#churches" },
    { section: "live", icon: "audio", title: "Audios", description: "Learn while you listen. Save episodes to your dashboard.", linkLabel: "Start listening", link: "/app/dash#audios" },
    { section: "live", icon: "chat", title: "Forums", description: "A place for everyone to share anything and learn everything. Ask questions, swap know-how, help each other out.", linkLabel: "Visit the forums", link: "/forums", wide: true },
    { section: "soon", icon: "calendar", title: "Community events", description: "See what's happening near you and get involved." },
    { section: "soon", icon: "map", title: "Business maps", description: "Let your local audience find you easier than ever." },
  ],

  // Section headings (admins can change these on the homepage too).
  SHOWCASE_HEADINGS: {
    liveKicker: "Explore Azora",
    liveTitle: "Find your people, and your places.",
    liveText: "Search local businesses, groups and churches, listen in, and ask the community.",
    soonKicker: "Coming soon",
    soonTitle: "More personal & professional tools.",
    soonText: "On the way to your dashboard.",
  },

  STARTER_FEATURES: [
    { key: "forums", name: "Forums", description: "Azora Forums at /forums.", paths: ["/forums"], selectors: ["[data-azora-forums]"] },
    { key: "changelog", name: "What's New (changelog)", description: "The updates page.", paths: ["/updates"], selectors: ["[data-azora-changelog]"] },
    { key: "businesses", name: "Businesses", description: "Businesses tab in the directory.", paths: [], selectors: [] },
    { key: "business-posts", name: "Business posts", description: "Posts businesses share on their pages and dashboard.", paths: [], selectors: [] },
    { key: "groups", name: "Groups", description: "Groups tab in the directory.", paths: [], selectors: [] },
    { key: "audios", name: "Audios", description: "Audios tab in the directory.", paths: [], selectors: [] },
    { key: "churches", name: "Churches", description: "Churches tab in the directory.", paths: [], selectors: [] },
    { key: "lkbi", name: "LKBI", description: "Little Kids Big Ideas page and directory tab.", paths: ["/lkbi"], selectors: [] },
    { key: "events", name: "AzoraEvents", description: "The events page.", paths: ["/events-azora"], selectors: [] },
    { key: "dashboard", name: "Dashboard", description: "The member dashboard (profile, business card, LKBI students, business posts).", paths: ["/app/dash", "/app/dash/*"], selectors: [], since: 3 },
    { key: "team", name: "Meet the team", description: "The Meet the team page.", paths: ["/team"], selectors: ["[data-azora-team]"], since: 4 },
    { key: "inbox", name: "Inbox", description: "The inbox button in the navbar (hidden from members while in dev mode).", paths: [], selectors: [], since: 5 },
    { key: "event-list", name: "Events", description: "Community events: the dashboard tab, banner events, and events on group, church and business pages.", paths: [], selectors: [], since: 8 },
    { key: "new-dash", name: "New dashboard layout", description: "Dev mode: only admins and developers get the new layout, everyone else keeps the old one. Live: everyone gets the new layout.", paths: [], selectors: [], since: 8, mode: "dev" },
    { key: "site-nav", name: "Sidebar navigation", description: "Live: every page gets the sidebar and the Webflow navbar is hidden. Dev mode: only admins and developers get the sidebar. Off: everyone has the Webflow navbar.", paths: [], selectors: [], since: 9, mode: "dev" },
  ],

  // Forums created the very first time the database is set up.
  // Rename, reorder or archive them from the Moderation panel afterwards.
  STARTER_FORUMS: [
    { slug: "general", name: "General", icon: "💬", description: "Anything that doesn't fit somewhere else." },
    { slug: "trades-field-services", name: "Trades & Field Services", icon: "🛠️", description: "Power washing, detailing, landscaping, construction and other hands-on work. Share fixes, products and lessons learned." },
    { slug: "business-growth", name: "Business Growth", icon: "📈", description: "Marketing, sales, pricing, hiring and running the business side." },
    { slug: "tech-tools", name: "Tech & Tools", icon: "💻", description: "Software, websites, apps and the tools that keep things running." },
    { slug: "introductions", name: "Introductions", icon: "👋", description: "New here? Tell everyone who you are and what you're aiming for." },
  ],
};
