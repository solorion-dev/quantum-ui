/* ------------------------------------------------------------------ */
/*  Quantum Motion: preset catalogue (pure data + CSS generator).        */
/*                                                                      */
/*  The single source of truth for every animation class. Each preset   */
/*  becomes:                                                             */
/*    @keyframes qm-<name> { … }                                         */
/*    .qm-<name> { animation: qm-<name> <duration> <easing> … <fill> }   */
/*  plus reduced-motion and off overrides. The kit galleries, the       */
/*  Creator "Entrance" field and <Motion preset> read this list.        */
/*                                                                      */
/*  Direction words describe the direction of travel: fade-up rises,    */
/*  fade-left travels to the left (enters from the right).              */
/*                                                                      */
/*  Groups: enter · exit · attention · loop                              */
/*  Per-element overrides (set on the element itself):                   */
/*    --qm-duration --qm-delay --qm-ease --qm-iterations --qm-direction  */
/*    --qm-distance (movement presets)                                   */
/* ------------------------------------------------------------------ */

const D = 'var(--qm-distance, 16px)'
const DN = 'calc(var(--qm-distance, 16px) * -1)'
const BIG = 'var(--qm-distance, 56px)'
const BIGN = 'calc(var(--qm-distance, 56px) * -1)'

/** [name, keyframes, { dur, ease, css, hint, essential, origin }] per group. dur: token name or ms. */
const ENTER = [
  ['fade-in', 'from{opacity:0}', { dur: 'base', ease: 'standard', hint: 'Neutral default for anything appearing in place.' }],
  ['fade-up', `from{opacity:0;transform:translate3d(0,${D},0)}`, { hint: 'Cards, list items and sections entering the page.' }],
  ['fade-down', `from{opacity:0;transform:translate3d(0,${DN},0)}`, { hint: 'Banners and menus that hang from the top.' }],
  ['fade-left', `from{opacity:0;transform:translate3d(${D},0,0)}`, { hint: 'Next step in a flow; content arriving from the right.' }],
  ['fade-right', `from{opacity:0;transform:translate3d(${DN},0,0)}`, { hint: 'Previous step; content arriving from the left.' }],
  ['fade-up-big', `from{opacity:0;transform:translate3d(0,${BIG},0)}`, { dur: 'slow', hint: 'Hero headlines and marketing sections.' }],
  ['fade-down-big', `from{opacity:0;transform:translate3d(0,${BIGN},0)}`, { dur: 'slow', hint: 'Large panels dropping into view.' }],
  ['fade-left-big', `from{opacity:0;transform:translate3d(${BIG},0,0)}`, { dur: 'slow', hint: 'Feature rows alternating sides.' }],
  ['fade-right-big', `from{opacity:0;transform:translate3d(${BIGN},0,0)}`, { dur: 'slow', hint: 'Feature rows alternating sides.' }],
  ['scale-in', 'from{opacity:0;transform:scale(.96)}', { hint: 'Popovers, menus and dialogs (subtle).' }],
  ['zoom-in', 'from{opacity:0;transform:scale(.6)}', { dur: 'slow', hint: 'Images and media coming into focus.' }],
  ['zoom-in-up', `from{opacity:0;transform:scale(.85) translate3d(0,24px,0)}`, { dur: 'slow', hint: 'Modal sheets and floating panels.' }],
  ['pop-in', '0%{opacity:0;transform:scale(.6)}60%{opacity:1;transform:scale(1.05)}100%{opacity:1;transform:scale(1)}', { dur: 'slow', ease: 'out', hint: 'Badges, chips, new items, success marks.' }],
  ['spring-in', 'from{opacity:0;transform:scale(.7)}to{opacity:1;transform:scale(1)}', { dur: 'spring', ease: 'spring-bouncy', hint: 'Playful physical entrance with overshoot.' }],
  ['blur-in', 'from{opacity:0;filter:blur(12px)}', { dur: 'slow', hint: 'Soft focus pull for imagery and headlines.' }],
  ['blur-up', 'from{opacity:0;filter:blur(8px);transform:translate3d(0,12px,0)}', { dur: 'slow', hint: 'Premium text and section reveals.' }],
  ['focus-in', 'from{opacity:0;filter:blur(12px);transform:scale(1.08)}', { dur: 'slower', hint: 'Cinematic hero image or title.' }],
  ['puff-in', 'from{opacity:0;filter:blur(4px);transform:scale(1.6)}', { dur: 'slow', hint: 'Dramatic stamp-like arrival.' }],
  ['slide-up', 'from{transform:translate3d(0,100%,0)}', { dur: 'slow', hint: 'Bottom sheets, toasts, mobile action bars.' }],
  ['slide-down', 'from{transform:translate3d(0,-100%,0)}', { dur: 'slow', hint: 'Top bars and notification banners.' }],
  ['slide-left', 'from{transform:translate3d(100%,0,0)}', { dur: 'slow', hint: 'Side sheets opening from the right.' }],
  ['slide-right', 'from{transform:translate3d(-100%,0,0)}', { dur: 'slow', hint: 'Navigation drawers opening from the left.' }],
  ['rise', 'from{opacity:0;transform:translate3d(0,24px,0) scale(.97);filter:blur(4px)}', { dur: 'slow', hint: 'Signature page-level entrance.' }],
  ['drop-in', '0%{opacity:0;transform:translate3d(0,-40px,0)}60%{opacity:1;transform:translate3d(0,6px,0)}80%{transform:translate3d(0,-2px,0)}100%{opacity:1;transform:none}', { dur: 'slower', ease: 'out', hint: 'Pins, markers and dropped files.' }],
  ['bounce-in', '0%{opacity:0;transform:scale(.3)}50%{opacity:1;transform:scale(1.06)}70%{transform:scale(.96)}100%{opacity:1;transform:scale(1)}', { dur: 'slower', ease: 'out', hint: 'Celebratory confirmations.' }],
  ['back-in-up', 'from{opacity:0;transform:translate3d(0,40px,0)}', { dur: 'slow', ease: 'back', hint: 'Buttons and FABs with a little overshoot.' }],
  ['back-in-down', 'from{opacity:0;transform:translate3d(0,-40px,0)}', { dur: 'slow', ease: 'back', hint: 'Dropdown panels with overshoot.' }],
  ['flip-in-x', '0%{opacity:0;transform:perspective(600px) rotateX(90deg)}60%{opacity:1;transform:perspective(600px) rotateX(-10deg)}100%{opacity:1;transform:perspective(600px) rotateX(0)}', { dur: 'slower', ease: 'out', hint: 'Flip cards, scoreboards.' }],
  ['flip-in-y', '0%{opacity:0;transform:perspective(600px) rotateY(90deg)}60%{opacity:1;transform:perspective(600px) rotateY(-10deg)}100%{opacity:1;transform:perspective(600px) rotateY(0)}', { dur: 'slower', ease: 'out', hint: 'Card reveals, two-sided tiles.' }],
  ['tilt-in', 'from{opacity:0;transform:perspective(800px) rotateX(18deg) translate3d(0,24px,0)}', { dur: 'slow', origin: 'center bottom', hint: 'Device mockups and screenshots.' }],
  ['rotate-in', 'from{opacity:0;transform:rotate(-120deg) scale(.6)}', { dur: 'slow', hint: 'Icons and logos.' }],
  ['roll-in', 'from{opacity:0;transform:translate3d(-60%,0,0) rotate(-90deg)}', { dur: 'slower', hint: 'Playful avatars and stickers.' }],
  ['swing-in', '0%{opacity:0;transform:perspective(600px) rotateX(-70deg)}70%{opacity:1;transform:perspective(600px) rotateX(8deg)}100%{opacity:1;transform:perspective(600px) rotateX(0)}', { dur: 'slower', ease: 'out', origin: 'top center', hint: 'Hanging signs and tags.' }],
  ['unfold', 'from{opacity:0;transform:scaleY(.2)}', { dur: 'slow', origin: 'top center', hint: 'Menus and expandable panels.' }],
  ['shutter-in', 'from{opacity:0;transform:scaleY(0)}', { dur: 'base', origin: 'center', hint: 'Toolbars and inline panels.' }],
  ['expand-x', 'from{transform:scaleX(0)}', { dur: 'slow', origin: 'left center', hint: 'Underlines, rules, progress and bar charts.' }],
  ['expand-y', 'from{transform:scaleY(0)}', { dur: 'slow', origin: 'center bottom', hint: 'Column charts and equalizers.' }],
  ['skew-in', 'from{opacity:0;transform:skewX(-12deg) translate3d(24px,0,0)}', { dur: 'slow', hint: 'Energetic headings.' }],
  ['light-speed-in', '0%{opacity:0;transform:translate3d(60%,0,0) skewX(-24deg)}60%{opacity:1;transform:skewX(8deg)}80%{transform:skewX(-3deg)}100%{opacity:1;transform:none}', { dur: 'slower', ease: 'out', hint: 'Fast, sporty arrivals.' }],
  ['clip-up', 'from{clip-path:inset(100% 0 0 0)}to{clip-path:inset(0 0 0 0)}', { dur: 'slow', hint: 'Masked text reveals rising from a baseline.' }],
  ['clip-down', 'from{clip-path:inset(0 0 100% 0)}to{clip-path:inset(0 0 0 0)}', { dur: 'slow', hint: 'Curtains and dropdown reveals.' }],
  ['clip-left', 'from{clip-path:inset(0 0 0 100%)}to{clip-path:inset(0 0 0 0)}', { dur: 'slow', hint: 'Wipe revealing from the right edge.' }],
  ['clip-right', 'from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 0 0 0)}', { dur: 'slow', hint: 'Wipe revealing from the left edge; images, highlights.' }],
  ['clip-circle', 'from{clip-path:circle(0% at var(--qm-x,50%) var(--qm-y,50%))}to{clip-path:circle(150% at var(--qm-x,50%) var(--qm-y,50%))}', { dur: 'slower', hint: 'Iris reveal from a point (set --qm-x / --qm-y).' }],
  ['clip-diamond', 'from{clip-path:polygon(50% 50%,50% 50%,50% 50%,50% 50%)}to{clip-path:polygon(50% -50%,150% 50%,50% 150%,-50% 50%)}', { dur: 'slower', hint: 'Geometric reveal for imagery.' }],
  ['horizon', 'from{opacity:0;transform:translate3d(0,55%,0);clip-path:inset(0 0 55% 0)}to{opacity:1;transform:none;clip-path:inset(0 0 0 0)}', { dur: 'slower', ease: 'out', hint: 'Signature Solorion move: rises over the horizon line.' }]
]

const EXIT = [
  ['fade-out', 'to{opacity:0}', { dur: 'fast', ease: 'standard', hint: 'Neutral default for anything leaving.' }],
  ['fade-out-up', `to{opacity:0;transform:translate3d(0,${DN},0)}`, { hint: 'Dismissed toasts and cards.' }],
  ['fade-out-down', `to{opacity:0;transform:translate3d(0,${D},0)}`, { hint: 'Closing menus and popovers.' }],
  ['fade-out-left', `to{opacity:0;transform:translate3d(${DN},0,0)}`, { hint: 'Moving forward in a flow.' }],
  ['fade-out-right', `to{opacity:0;transform:translate3d(${D},0,0)}`, { hint: 'Going back in a flow.' }],
  ['scale-out', 'to{opacity:0;transform:scale(.96)}', { hint: 'Dialogs, popovers and menus closing.' }],
  ['zoom-out', 'to{opacity:0;transform:scale(.6)}', { dur: 'base', hint: 'Removing media or tiles.' }],
  ['pop-out', '0%{transform:scale(1)}30%{transform:scale(1.06)}100%{opacity:0;transform:scale(.5)}', { dur: 'base', ease: 'standard', hint: 'Deleted chips and badges.' }],
  ['blur-out', 'to{opacity:0;filter:blur(12px)}', { dur: 'base', hint: 'Soft dissolve.' }],
  ['focus-out', 'to{opacity:0;filter:blur(12px);transform:scale(1.08)}', { dur: 'slow', hint: 'Cinematic dismissal.' }],
  ['puff-out', 'to{opacity:0;filter:blur(4px);transform:scale(1.6)}', { dur: 'base', hint: 'Vanishing in a puff.' }],
  ['slide-out-up', 'to{transform:translate3d(0,-100%,0)}', { dur: 'base', hint: 'Top banners leaving.' }],
  ['slide-out-down', 'to{transform:translate3d(0,100%,0)}', { dur: 'base', hint: 'Bottom sheets and toasts leaving.' }],
  ['slide-out-left', 'to{transform:translate3d(-100%,0,0)}', { dur: 'base', hint: 'Drawers closing to the left.' }],
  ['slide-out-right', 'to{transform:translate3d(100%,0,0)}', { dur: 'base', hint: 'Side sheets closing to the right.' }],
  ['sink', 'to{opacity:0;transform:translate3d(0,24px,0) scale(.97);filter:blur(4px)}', { dur: 'base', hint: 'Page-level exit (pairs with rise).' }],
  ['drop-out', 'to{opacity:0;transform:translate3d(0,60px,0) rotate(6deg)}', { dur: 'slow', ease: 'in', hint: 'Discarded items falling away.' }],
  ['bounce-out', '20%{transform:scale(.92)}50%{opacity:1;transform:scale(1.08)}100%{opacity:0;transform:scale(.3)}', { dur: 'slow', ease: 'standard', hint: 'Playful removal.' }],
  ['back-out-down', 'to{opacity:0;transform:translate3d(0,40px,0)}', { dur: 'base', ease: 'anticipate', hint: 'Exit with a little wind-up.' }],
  ['back-out-up', 'to{opacity:0;transform:translate3d(0,-40px,0)}', { dur: 'base', ease: 'anticipate', hint: 'Exit upward with a wind-up.' }],
  ['flip-out-x', 'to{opacity:0;transform:perspective(600px) rotateX(90deg)}', { dur: 'base', hint: 'Flip-card dismissal.' }],
  ['flip-out-y', 'to{opacity:0;transform:perspective(600px) rotateY(90deg)}', { dur: 'base', hint: 'Turn a tile away.' }],
  ['rotate-out', 'to{opacity:0;transform:rotate(120deg) scale(.6)}', { dur: 'base', hint: 'Icons spinning away.' }],
  ['roll-out', 'to{opacity:0;transform:translate3d(60%,0,0) rotate(90deg)}', { dur: 'slow', hint: 'Playful exit.' }],
  ['collapse-y', 'to{opacity:0;transform:scaleY(0)}', { dur: 'base', origin: 'top center', hint: 'Panels folding up.' }],
  ['shutter-out', 'to{opacity:0;transform:scaleY(0)}', { dur: 'fast', origin: 'center', hint: 'Inline toolbars closing.' }],
  ['clip-out-up', 'from{clip-path:inset(0 0 0 0)}to{clip-path:inset(0 0 100% 0)}', { dur: 'base', hint: 'Masked text leaving upward.' }],
  ['clip-out-down', 'from{clip-path:inset(0 0 0 0)}to{clip-path:inset(100% 0 0 0)}', { dur: 'base', hint: 'Curtain closing downward.' }],
  ['clip-out-left', 'from{clip-path:inset(0 0 0 0)}to{clip-path:inset(0 100% 0 0)}', { dur: 'base', hint: 'Wipe out to the left.' }],
  ['clip-out-right', 'from{clip-path:inset(0 0 0 0)}to{clip-path:inset(0 0 0 100%)}', { dur: 'base', hint: 'Wipe out to the right.' }],
  ['clip-out-circle', 'from{clip-path:circle(150% at var(--qm-x,50%) var(--qm-y,50%))}to{clip-path:circle(0% at var(--qm-x,50%) var(--qm-y,50%))}', { dur: 'slow', hint: 'Iris close to a point.' }],
  ['light-speed-out', 'to{opacity:0;transform:translate3d(60%,0,0) skewX(24deg)}', { dur: 'base', ease: 'in', hint: 'Fast exit to the right.' }],
  ['swipe-out-right', 'to{opacity:0;transform:translate3d(120%,0,0) rotate(12deg)}', { dur: 'slow', ease: 'in', hint: 'Swipe-to-dismiss cards (accept).' }],
  ['swipe-out-left', 'to{opacity:0;transform:translate3d(-120%,0,0) rotate(-12deg)}', { dur: 'slow', ease: 'in', hint: 'Swipe-to-dismiss cards (reject).' }]
]

const ATTENTION = [
  ['pulse', '0%,100%{transform:scale(1)}50%{transform:scale(1.05)}', { dur: 700, hint: 'Gentle nudge to look here.' }],
  ['heartbeat', '0%{transform:scale(1)}14%{transform:scale(1.12)}28%{transform:scale(1)}42%{transform:scale(1.12)}70%{transform:scale(1)}', { dur: 1300, hint: 'Likes and favourites.' }],
  ['ping', '0%{box-shadow:0 0 0 0 color-mix(in oklab,var(--qm-color,var(--accent,currentColor)) 45%,transparent)}100%{box-shadow:0 0 0 14px transparent}', { dur: 900, ease: 'out', hint: 'Ring burst around a control (set --qm-color).' }],
  ['shake-x', '0%,100%{transform:none}10%,50%,90%{transform:translate3d(-6px,0,0)}30%,70%{transform:translate3d(6px,0,0)}', { dur: 480, ease: 'standard', hint: 'Invalid input, wrong password.' }],
  ['shake-y', '0%,100%{transform:none}10%,50%,90%{transform:translate3d(0,-5px,0)}30%,70%{transform:translate3d(0,5px,0)}', { dur: 480, ease: 'standard', hint: 'Vertical "no".' }],
  ['head-shake', '0%{transform:none}6.5%{transform:translateX(-6px) rotateY(-9deg)}18.5%{transform:translateX(5px) rotateY(7deg)}31.5%{transform:translateX(-3px) rotateY(-5deg)}43.5%{transform:translateX(2px) rotateY(3deg)}50%,100%{transform:none}', { dur: 900, ease: 'in-out', hint: 'Polite refusal.' }],
  ['wobble', '0%,100%{transform:none}15%{transform:translate3d(-12%,0,0) rotate(-5deg)}30%{transform:translate3d(10%,0,0) rotate(3deg)}45%{transform:translate3d(-7%,0,0) rotate(-3deg)}60%{transform:translate3d(5%,0,0) rotate(2deg)}75%{transform:translate3d(-2%,0,0) rotate(-1deg)}', { dur: 900, hint: 'Something is loose or unsaved.' }],
  ['nudge-right', '0%,100%{transform:none}30%{transform:translate3d(4px,0,0)}60%{transform:translate3d(-1px,0,0)}80%{transform:translate3d(2px,0,0)}', { dur: 600, hint: 'Arrows on "Next" and "Continue".' }],
  ['nudge-up', '0%,100%{transform:none}30%{transform:translate3d(0,-4px,0)}60%{transform:translate3d(0,1px,0)}80%{transform:translate3d(0,-2px,0)}', { dur: 600, hint: 'Upload and scroll-to-top icons.' }],
  ['bounce', '0%,20%,53%,100%{transform:none;animation-timing-function:cubic-bezier(.215,.61,.355,1)}40%,43%{transform:translate3d(0,-18px,0) scaleY(1.08);animation-timing-function:cubic-bezier(.755,.05,.855,.06)}70%{transform:translate3d(0,-9px,0) scaleY(1.04);animation-timing-function:cubic-bezier(.755,.05,.855,.06)}80%{transform:translate3d(0,0,0) scaleY(.96)}90%{transform:translate3d(0,-3px,0)}', { dur: 1000, ease: 'linear', origin: 'center bottom', hint: 'Scroll hints and empty-state icons.' }],
  ['jump', '0%,100%{transform:none}30%{transform:translate3d(0,-10px,0) scale(1.02,.98)}50%{transform:translate3d(0,-12px,0)}75%{transform:translate3d(0,0,0) scale(1.06,.94)}90%{transform:scale(.98,1.02)}', { dur: 700, origin: 'center bottom', hint: 'Unread counters and mascots.' }],
  ['jello', '0%,11.1%,100%{transform:none}22.2%{transform:skewX(-12.5deg) skewY(-12.5deg)}33.3%{transform:skewX(6.25deg) skewY(6.25deg)}44.4%{transform:skewX(-3.125deg) skewY(-3.125deg)}55.5%{transform:skewX(1.5625deg) skewY(1.5625deg)}66.6%{transform:skewX(-.78deg) skewY(-.78deg)}77.7%{transform:skewX(.39deg) skewY(.39deg)}', { dur: 900, ease: 'linear', hint: 'Fun, squishy feedback.' }],
  ['tada', '0%,100%{transform:scale(1)}10%,20%{transform:scale(.92) rotate(-3deg)}30%,50%,70%,90%{transform:scale(1.08) rotate(3deg)}40%,60%,80%{transform:scale(1.08) rotate(-3deg)}', { dur: 1000, hint: 'Achievements and milestones.' }],
  ['flash', '0%,50%,100%{opacity:1}25%,75%{opacity:0}', { dur: 900, ease: 'linear', hint: 'Status changes that must be noticed.' }],
  ['rubber-band', '0%,100%{transform:scale(1)}30%{transform:scale(1.2,.8)}40%{transform:scale(.8,1.2)}50%{transform:scale(1.12,.88)}65%{transform:scale(.95,1.05)}75%{transform:scale(1.04,.96)}', { dur: 900, hint: 'Elastic tap feedback.' }],
  ['wiggle', '0%,100%{transform:rotate(0)}15%{transform:rotate(-8deg)}30%{transform:rotate(7deg)}45%{transform:rotate(-5deg)}60%{transform:rotate(3deg)}75%{transform:rotate(-1deg)}', { dur: 600, hint: 'Editable or draggable hint.' }],
  ['swing', '20%{transform:rotate(14deg)}40%{transform:rotate(-9deg)}60%{transform:rotate(5deg)}80%{transform:rotate(-3deg)}100%{transform:rotate(0)}', { dur: 900, origin: 'top center', hint: 'Hanging tags and labels.' }],
  ['ring', '0%,100%{transform:rotate(0)}10%{transform:rotate(16deg)}20%{transform:rotate(-14deg)}30%{transform:rotate(11deg)}40%{transform:rotate(-8deg)}50%{transform:rotate(5deg)}60%{transform:rotate(-3deg)}70%{transform:rotate(1deg)}', { dur: 900, origin: 'top center', hint: 'Notification bells.' }],
  ['glow', '0%,100%{box-shadow:0 0 0 0 transparent}50%{box-shadow:0 0 22px 4px color-mix(in oklab,var(--qm-color,var(--accent,currentColor)) 35%,transparent)}', { dur: 1200, ease: 'in-out', hint: 'Recommended option, focus target.' }],
  ['pop', '0%,100%{transform:scale(1)}40%{transform:scale(1.18)}', { dur: 'base', ease: 'back', hint: 'Counters ticking, toggles turning on.' }],
  ['squash', '0%,100%{transform:scale(1)}30%{transform:scale(1.15,.85)}60%{transform:scale(.92,1.08)}80%{transform:scale(1.03,.97)}', { dur: 600, origin: 'center bottom', hint: 'Cartoonish landing.' }],
  ['spin-once', 'to{transform:rotate(360deg)}', { dur: 600, ease: 'in-out', hint: 'Refresh and sync icons after an action.' }],
  ['flip-once', 'to{transform:perspective(600px) rotateY(360deg)}', { dur: 800, ease: 'in-out', hint: 'Coins, badges, reveal moments.' }],
  ['blink', '0%,100%{opacity:1}50%{opacity:0}', { dur: 400, ease: 'linear', hint: 'Short, sharp status blink.' }],
  ['highlight', '0%{background-color:color-mix(in oklab,var(--qm-color,var(--accent,#888)) 22%,transparent)}100%{background-color:transparent}', { dur: 1400, ease: 'out', hint: 'A value just changed (table cells, totals).' }]
]

const LOOP = [
  ['spin', 'to{transform:rotate(360deg)}', { dur: 800, ease: 'linear', essential: true, hint: 'Loading indicators.' }],
  ['spin-reverse', 'to{transform:rotate(-360deg)}', { dur: 800, ease: 'linear', essential: true, hint: 'Counter-rotating rings.' }],
  ['spin-slow', 'to{transform:rotate(360deg)}', { dur: 6000, ease: 'linear', hint: 'Decorative rings and badges.' }],
  ['breathe', '0%,100%{transform:scale(.97);opacity:.85}50%{transform:scale(1.03);opacity:1}', { dur: 3200, ease: 'in-out', hint: 'Listening and recording states.' }],
  ['float', '0%,100%{transform:translate3d(0,0,0)}50%{transform:translate3d(0,-8px,0)}', { dur: 3600, ease: 'in-out', hint: 'Hero illustrations, empty states.' }],
  ['levitate', '0%,100%{transform:translate3d(0,0,0) rotate(-1deg)}50%{transform:translate3d(0,-12px,0) rotate(1deg)}', { dur: 5200, ease: 'in-out', hint: 'Floating devices and cards.' }],
  ['bob', '0%,100%{transform:translate3d(0,0,0)}50%{transform:translate3d(0,3px,0)}', { dur: 1200, ease: 'in-out', hint: 'Scroll-down hints.' }],
  ['sway', '0%,100%{transform:rotate(-3deg)}50%{transform:rotate(3deg)}', { dur: 3000, ease: 'in-out', origin: 'top center', hint: 'Hanging decorations.' }],
  ['rock', '0%,100%{transform:rotate(-6deg)}50%{transform:rotate(6deg)}', { dur: 1400, ease: 'in-out', hint: 'Attention-grabbing icons.' }],
  ['drift', '0%{transform:translate3d(0,0,0)}25%{transform:translate3d(6px,-4px,0)}50%{transform:translate3d(0,-8px,0)}75%{transform:translate3d(-6px,-4px,0)}100%{transform:translate3d(0,0,0)}', { dur: 8000, ease: 'in-out', hint: 'Ambient background shapes.' }],
  ['orbit', 'from{transform:rotate(0deg) translateX(var(--qm-radius,18px)) rotate(0deg)}to{transform:rotate(360deg) translateX(var(--qm-radius,18px)) rotate(-360deg)}', { dur: 3000, ease: 'linear', hint: 'Satellites around an avatar or logo.' }],
  ['pulse-soft', '0%,100%{opacity:1}50%{opacity:.45}', { dur: 1800, ease: 'in-out', essential: true, hint: 'Live dots, pending placeholders.' }],
  ['beat', '0%,40%,100%{transform:scale(1)}10%,30%{transform:scale(1.1)}20%{transform:scale(1.02)}', { dur: 1600, ease: 'in-out', hint: 'Heartbeat for live or recording.' }],
  ['ping-loop', '75%,100%{transform:scale(2.2);opacity:0}', { dur: 1400, ease: 'out', hint: 'Radar ping behind a status dot.' }],
  ['ripple-loop', '0%{box-shadow:0 0 0 0 color-mix(in oklab,var(--qm-color,var(--accent,currentColor)) 35%,transparent),0 0 0 0 color-mix(in oklab,var(--qm-color,var(--accent,currentColor)) 25%,transparent)}100%{box-shadow:0 0 0 12px transparent,0 0 0 24px transparent}', { dur: 1800, ease: 'out', hint: 'Calling, connecting, broadcasting.' }],
  ['shimmer', '0%{background-position:150% 0}100%{background-position:-50% 0}', { dur: 1600, ease: 'linear', essential: true, css: 'background-image:linear-gradient(100deg,transparent 30%,color-mix(in oklab,var(--fg,#000) 8%,transparent) 50%,transparent 70%);background-size:200% 100%;background-repeat:no-repeat', hint: 'Skeleton loading surfaces.' }],
  ['gradient-pan', '0%{background-position:0% 50%}100%{background-position:100% 50%}', { dur: 6000, ease: 'in-out', css: 'background-size:200% 200%;animation-direction:alternate', hint: 'Animated gradient backgrounds and text.' }],
  ['marquee-x', 'to{transform:translate3d(-50%,0,0)}', { dur: 20000, ease: 'linear', hint: 'Logo walls, tickers (content duplicated).' }],
  ['marquee-y', 'to{transform:translate3d(0,-50%,0)}', { dur: 20000, ease: 'linear', hint: 'Vertical tickers.' }],
  ['caret', '0%,100%{opacity:1}50%{opacity:0}', { dur: 1000, ease: 'steps(1,end)', essential: true, hint: 'Text cursors.' }],
  ['flicker', '0%,19%,21%,23%,25%,54%,56%,100%{opacity:1}20%,24%,55%{opacity:.35}', { dur: 3000, ease: 'linear', hint: 'Neon or "unstable" accents.' }],
  ['wave', '0%,60%,100%{transform:rotate(0)}10%,30%{transform:rotate(14deg)}20%{transform:rotate(-8deg)}40%{transform:rotate(-4deg)}50%{transform:rotate(10deg)}', { dur: 2400, ease: 'linear', origin: '70% 70%', hint: 'Greeting gestures.' }],
  ['tick', 'to{transform:rotate(360deg)}', { dur: 60000, ease: 'steps(60,end)', hint: 'Clock hands.' }],
  ['equalize', '0%,100%{transform:scaleY(.3)}50%{transform:scaleY(1)}', { dur: 1000, ease: 'in-out', essential: true, origin: 'center bottom', hint: 'Audio meters, speaking indicators.' }],
  ['morph', '0%,100%{border-radius:42% 58% 70% 30%/45% 45% 55% 55%}33%{border-radius:70% 30% 46% 54%/30% 29% 71% 70%}66%{border-radius:30% 70% 70% 30%/53% 30% 70% 47%}', { dur: 9000, ease: 'in-out', hint: 'Organic blobs behind heroes.' }],
  ['horizon-sweep', '0%{background-position:-100% 0}100%{background-position:200% 0}', { dur: 3200, ease: 'in-out', css: 'background-image:linear-gradient(90deg,transparent,var(--fg-subtle,#999),transparent);background-size:50% 100%;background-repeat:no-repeat', hint: 'Signature light travelling along a horizon line.' }]
]

const DEFAULTS = {
  enter: { dur: 'base', ease: 'out' },
  exit: { dur: 'fast', ease: 'in' },
  attention: { dur: 800, ease: 'in-out' },
  loop: { dur: 2000, ease: 'linear' }
}

const label = (name) => name.replace(/-/g, ' ').replace(/^\w/, (c) => c.toUpperCase()).replace(/\bx\b/, 'X').replace(/\by\b/, 'Y')

function build(group, list) {
  return list.map(([name, kf, o = {}]) => ({
    name, group, label: label(name), keyframes: kf,
    dur: o.dur ?? DEFAULTS[group].dur, ease: o.ease ?? DEFAULTS[group].ease,
    origin: o.origin || null, css: o.css || '', essential: !!o.essential, hint: o.hint || '',
    moves: group === 'enter' || group === 'exit' ? !/^\s*(from|to)\{opacity:0\}\s*$/.test(kf) : true
  }))
}

export const GROUPS = [
  { id: 'enter', label: 'Entrances', desc: 'Things appearing: mount, reveal on scroll, open.' },
  { id: 'exit', label: 'Exits', desc: 'Things leaving: dismiss, delete, close.' },
  { id: 'attention', label: 'Attention', desc: 'One-shot emphasis on something already on screen.' },
  { id: 'loop', label: 'Loops & ambient', desc: 'Continuous motion: loading, live, decorative.' }
]

export const PRESETS = [...build('enter', ENTER), ...build('exit', EXIT), ...build('attention', ATTENTION), ...build('loop', LOOP)]
export const PRESET_MAP = Object.fromEntries(PRESETS.map((p) => [p.name, p]))
export const presetsIn = (group) => PRESETS.filter((p) => p.group === group)
export const ENTRANCES = presetsIn('enter').map((p) => p.name)
export const EXITS = presetsIn('exit').map((p) => p.name)

/** Paired exit for an entrance (used by <Presence> when no exit is given). */
export const EXIT_FOR = {
  'fade-in': 'fade-out', 'fade-up': 'fade-out-down', 'fade-down': 'fade-out-up', 'fade-left': 'fade-out-right', 'fade-right': 'fade-out-left',
  'scale-in': 'scale-out', 'zoom-in': 'zoom-out', 'pop-in': 'pop-out', 'spring-in': 'scale-out', 'blur-in': 'blur-out', 'blur-up': 'blur-out',
  'focus-in': 'focus-out', 'puff-in': 'puff-out', 'slide-up': 'slide-out-down', 'slide-down': 'slide-out-up', 'slide-left': 'slide-out-right',
  'slide-right': 'slide-out-left', rise: 'sink', 'bounce-in': 'bounce-out', 'flip-in-x': 'flip-out-x', 'flip-in-y': 'flip-out-y',
  'rotate-in': 'rotate-out', 'roll-in': 'roll-out', unfold: 'collapse-y', 'shutter-in': 'shutter-out', 'clip-up': 'clip-out-up',
  'clip-down': 'clip-out-down', 'clip-circle': 'clip-out-circle', 'light-speed-in': 'light-speed-out', 'back-in-up': 'back-out-down', 'back-in-down': 'back-out-up'
}

/* ---------------- tokens ---------------- */

export const DURATIONS = [
  { token: 'instant', ms: 90, use: 'Hover colour, focus rings, toggles' },
  { token: 'fast', ms: 150, use: 'Exits, tooltips, small controls' },
  { token: 'base', ms: 240, use: 'Default UI entrance, menus, popovers' },
  { token: 'slow', ms: 380, use: 'Dialogs, sheets, larger movement' },
  { token: 'slower', ms: 600, use: 'Page-level reveals, hero moments' },
  { token: 'slowest', ms: 900, use: 'Celebrations, decorative sequences' }
]

export const EASES = [
  { token: 'standard', value: 'cubic-bezier(.2,0,0,1)', use: 'General UI property changes' },
  { token: 'out', value: 'cubic-bezier(.16,1,.3,1)', use: 'Entrances: fast start, long soft landing' },
  { token: 'in', value: 'cubic-bezier(.55,0,1,.45)', use: 'Exits: accelerate away' },
  { token: 'in-out', value: 'cubic-bezier(.65,0,.35,1)', use: 'On-screen moves from A to B, loops' },
  { token: 'emphasized', value: 'cubic-bezier(.3,0,0,1)', use: 'Large surfaces: sheets, page transitions' },
  { token: 'back', value: 'cubic-bezier(.34,1.56,.64,1)', use: 'Small overshoot: pops, FABs' },
  { token: 'anticipate', value: 'cubic-bezier(.68,-.55,.27,1.55)', use: 'Wind-up then go' },
  { token: 'linear', value: 'linear', use: 'Spinners, marquees, progress' },
  { token: 'spring', value: 'var(--ease-spring)', use: 'Physical, interruptible-feeling moves (533 ms)' },
  { token: 'spring-snappy', value: 'var(--ease-spring-snappy)', use: 'Quick spring for toggles (442 ms)' },
  { token: 'spring-bouncy', value: 'var(--ease-spring-bouncy)', use: 'Playful overshoot (992 ms)' },
  { token: 'spring-gentle', value: 'var(--ease-spring-gentle)', use: 'Calm, no overshoot (575 ms)' },
  { token: 'bounce', value: 'var(--ease-bounce)', use: 'Gravity bounce landing' }
]

const durCSS = (d) => (typeof d === 'number' ? `calc(${d}ms * var(--motion-scale, 1))` : d === 'spring' ? 'var(--dur-spring)' : `var(--dur-${d})`)
const easeCSS = (e) => (/^(steps|linear$|cubic)/.test(e) ? e : `var(--ease-${e})`)
export const presetDuration = (p) => durCSS(p.dur)
export const presetEase = (p) => easeCSS(p.ease)

/** CSS for one preset (also shown in the kit's code view). */
export function presetCSS(p, { keyframes = true } = {}) {
  const iter = p.group === 'loop' ? 'infinite' : '1'
  // enter: backwards (released at the end so hover/transition transforms keep working); exit: both (stay hidden until removed)
  const fill = FILL[p.group]
  const extra = [p.origin && `transform-origin:${p.origin}`, p.css].filter(Boolean).join(';')
  return `${keyframes ? `@keyframes qm-${p.name}{${p.keyframes}}\n` : ''}.qm-${p.name}{animation:qm-${p.name} var(--qm-duration,${durCSS(p.dur)}) var(--qm-ease,${easeCSS(p.ease)}) var(--qm-delay,0ms) var(--qm-iterations,${iter}) var(--qm-direction,normal) ${fill}${extra ? `;${extra}` : ''}}`
}
const FILL = { enter: 'backwards', exit: 'both', attention: 'none', loop: 'backwards' }

/** All preset CSS, including reduced-motion and off behaviour. */
export function presetsCSS() {
  const out = PRESETS.map((p) => presetCSS(p))
  const sel = (list) => list.map((p) => `.qm-${p.name}`).join(',')
  const attention = PRESETS.filter((p) => p.group === 'attention')
  // hover triggers for attention presets (fine pointers only)
  out.push(`@media (hover:hover) and (pointer:fine){${attention.map((p) => `.qm-hover-${p.name}:hover{animation:qm-${p.name} var(--qm-duration,${durCSS(p.dur)}) var(--qm-ease,${easeCSS(p.ease)}) 0ms 1 normal none${p.origin ? `;transform-origin:${p.origin}` : ''}}`).join('')}}`)
  // Reduced: no travel. Entrances/exits become fades, attention becomes a soft highlight, decorative loops stop.
  const movingIn = PRESETS.filter((p) => p.group === 'enter' && p.moves)
  const movingOut = PRESETS.filter((p) => p.group === 'exit' && p.moves)
  const decorative = PRESETS.filter((p) => p.group === 'loop' && !p.essential)
  out.push(`[data-motion='reduce'] :is(${sel(movingIn)}){animation-name:qm-fade-in!important;animation-timing-function:var(--ease-standard)!important}`)
  out.push(`[data-motion='reduce'] :is(${sel(movingOut)}){animation-name:qm-fade-out!important;animation-timing-function:var(--ease-standard)!important}`)
  out.push(`[data-motion='reduce'] :is(${sel(attention)},${attention.map((p) => `.qm-hover-${p.name}:hover`).join(',')}){animation-name:qm-highlight!important;animation-duration:calc(900ms * var(--motion-scale,1))!important}`)
  out.push(`[data-motion='reduce'] :is(${sel(decorative)}){animation-name:none!important}`)
  // Off: everything ends immediately at its final state; essential loaders keep running.
  out.push(`[data-motion='off'] :is(${sel(PRESETS.filter((p) => !p.essential))}){animation-duration:1ms!important;animation-delay:0s!important;animation-iteration-count:1!important}`)
  return out.join('\n')
}

let installed = false
/** Inject the preset stylesheet once (called by src/motion/index.js on import). */
export function installMotionPresets(doc = typeof document !== 'undefined' ? document : null) {
  if (installed || !doc) return
  installed = true
  const style = doc.createElement('style')
  style.dataset.quantumMotion = `${PRESETS.length} presets`
  style.textContent = presetsCSS()
  doc.head.appendChild(style)
}
