// The dealer hub is organized around the life of one order. Every video, form and
// reference page is attached to one of these steps (or to "start"), and the dashboard,
// sidebar and step pages are all generated from this list.

export type StepId =
  | 'start'
  | 'sell-and-spec'
  | 'quote'
  | 'prepare'
  | 'send'
  | 'confirmation'
  | 'delivery'
  | 'fix-a-problem';

export interface HubLink {
  label: string;
  href: string;
  note?: string;
}

/** A piece of an older page (see fragment() in src/lib/dealerHub.ts). */
export interface Piece {
  from: string;
  kind: 'section' | 'item' | 'lesson' | 'tool';
  match: string;
  title?: string;
  intro?: string;
}
const item = (match: string): Piece => ({ from: 'ordering', kind: 'item', match });
const section = (from: string, match: string): Piece => ({ from, kind: 'section', match });
const lesson = (match: string): Piece => ({ from: 'project-workflows', kind: 'lesson', match });

export interface Step {
  id: StepId;
  /** 0 for "start", 1-7 for the order steps. */
  number: number;
  title: string;
  /** Short label for the sidebar and breadcrumbs. */
  short: string;
  /** One line shown on the dashboard card. */
  summary: string;
  /** Opening paragraph on the step page. */
  intro: string;
  /** Forms and downloads used at this step. */
  forms: HubLink[];
  /** The few things to get right at this step. Drawn from guidance already in the hub;
   *  confirm with the factory before adding anything new. */
  rules?: string[];
  /** How to do this step: pieces of the earlier procedure pages, shown in order. */
  procedure?: Piece[];
  /** Practice lessons for this step. */
  practice?: Piece[];
  /** Older pages whose interactive tools this step needs (their scripts are loaded). */
  tools?: string[];
  /** Existing hub pages that go deeper on this step. */
  reference: HubLink[];
  /** Call to action at the foot of the step page. */
  cta: HubLink;
}

const brands = ['shiloh', 'eclipse', 'aspect'] as const;
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

const orderForms: HubLink[] = brands.map((b) => ({
  label: `${cap(b)} order form (PDF)`,
  href: `/downloads/standard-order-form-${b}.pdf`,
}));
const warrantyForms: HubLink[] = brands.map((b) => ({
  label: `${cap(b)} warranty request form (PDF)`,
  href: `/downloads/warranty-request-form-${b}.pdf`,
}));

export const steps: Step[] = [
  {
    id: 'start',
    number: 0,
    title: 'Start here',
    short: 'Start here',
    summary: 'New dealership or new designer: account setup, your first 30 days and the six videos to watch before your first order.',
    intro:
      'New to Pinnacle Sales or to one of our lines? Begin with your Activation Plan, then watch the six ordering videos before you send your first order. Your rep works alongside you through your first three complete kitchens.',
    forms: [],
    reference: [
      { label: 'Activation Plan', href: '/dealer-hub/activation/', note: 'Twelve steps, with your rep alongside you.' },
      { label: 'Dealer Onboarding Checklist', href: '/dealer-hub/onboarding/', note: 'Account setup, samples and first-order workflow.' },
      { label: 'New Designer Onboarding', href: '/dealer-hub/designer-onboarding/', note: 'Five-phase roadmap for new designers.' },
    ],
    cta: { label: 'Request a training session', href: '/dealer-hub/submit/?type=zoom-training' },
  },
  {
    id: 'sell-and-spec',
    number: 1,
    title: 'Sell and spec',
    short: 'Sell and spec',
    summary: 'Pick the right line, species, finish and construction, and set the right expectations with your customer.',
    intro:
      'Choose the line that fits the job, then settle species, finish, door style and construction before you price anything. The videos here cover what each choice looks like once it is built, so your customer knows what to expect.',
    practice: [lesson('wood-variation')],
    rules: [
      'Settle species, finish, door style and construction before you price anything.',
      'Show your customer an installed example or a sample of the exact combination.',
      'Talk through natural wood variation before the sale, not after delivery.',
    ],
    forms: [
      { label: 'Order samples', href: '/dealer-hub/order-samples/', note: 'Pick the right sample form for your request.' },
    ],
    reference: [
      { label: 'Product Deep Dives', href: '/dealer-hub/product-deep-dives/', note: 'Shiloh, Eclipse, Aspect and Nevara.' },
      { label: 'Finish Gallery', href: '/dealer-hub/finishes/', note: 'Installed kitchens by brand, door style, species and finish.' },
      { label: 'Showroom Standards', href: '/dealer-hub/showroom/' },
      { label: 'Marketing Kit', href: '/dealer-hub/marketing/' },
    ],
    cta: { label: 'Request a design review', href: '/dealer-hub/submit/?type=design-review' },
  },
  {
    id: 'quote',
    number: 2,
    title: 'Quote',
    short: 'Quote',
    summary: 'Price the job correctly the first time: modification charges, sizing choices and custom quotes.',
    intro:
      'Price the job from your design, with modification charges and custom items included, so the number you give your customer holds when the order is placed.',
    procedure: [item('Custom Quotes'), section('training-2020-prokitchen', 'Quoting Workflow')],
    rules: [
      'Send the Custom Quote Worksheet for anything non-standard before you quote your customer.',
      'Price from the current catalog. Update it first if a door style or finish is missing.',
      'Include modification charges in the number you give your customer.',
    ],
    forms: [
      { label: 'Custom quote worksheet (PDF)', href: '/downloads/custom-quote-worksheet-form.pdf' },
    ],
    reference: [
    ],
    cta: { label: 'Request a design review', href: '/dealer-hub/submit/?type=design-review' },
  },
  {
    id: 'prepare',
    number: 3,
    title: 'Prepare the order',
    short: 'Prepare the order',
    summary: 'Build the order in 2020 or on the PDF order form so every line says exactly what you want built.',
    intro:
      'Turn the approved design into an order. Most orders are built in 2020 and sent as an order report; dealers who do not use 2020 use the PDF order form. Either way, each line and note should describe exactly what you want built.',
    procedure: [
      item('Design & Specification'),
      item('Complete the Cover Sheet & Standard Order Form'),
      {
        from: 'ordering',
        kind: 'tool',
        match: 'order-form-selector',
        title: 'Which order form do I use?',
        intro: 'Answer a few quick questions about your order and this tool tells you which form you need.',
      },
      item('Appliance Specs & Cutout Sheets'),
      section('training-2020-prokitchen', 'Getting Started'),
      section('training-2020-prokitchen', 'Catalog Setup'),
      section('training-2020-prokitchen', 'Common Errors & How to Avoid Them'),
      section('training-2020-prokitchen', 'Tips & Best Practices'),
    ],
    tools: ['ordering'],
    rules: [
      'Check that every cabinet in a run shares the same finish selection.',
      'Verify the hinge side on every single-door cabinet in elevation view.',
      'Put non-standard modifications in the order notes. The software fields alone may not capture them.',
    ],
    forms: [
      ...orderForms,
      { label: 'Appliance cutout sheets', href: '/dealer-hub/downloads/', note: 'All cutout specs by line, in Forms & Downloads.' },
    ],
    reference: [
      { label: 'Product training', href: '/dealer-hub/training-product-deep-dive/' },
      { label: 'Forms & Downloads', href: '/dealer-hub/downloads/' },
    ],
    cta: { label: 'Request an order check', href: '/dealer-hub/submit/?type=order-check' },
  },
  {
    id: 'send',
    number: 4,
    title: 'Send it',
    short: 'Send it',
    summary: 'Check the order against what you sold, then send one clean package to the right address.',
    intro:
      'Before the order leaves your desk, read it against what you sold. Then send one complete package. On your first few orders, send it to us for a check before it goes to the factory.',
    procedure: [item('Review your first orders together'), item('Submit Order to WW Wood')],
    rules: [
      'Read the order against what you sold before it leaves your desk.',
      'Send one complete package.',
      'During your first three kitchens, send the order to us for a check first.',
    ],
    forms: orderForms,
    reference: [
    ],
    cta: { label: 'Request an order check', href: '/dealer-hub/submit/?type=order-check' },
  },
  {
    id: 'confirmation',
    number: 5,
    title: 'Check the confirmation',
    short: 'Check the confirmation',
    summary: 'Read the factory confirmation the day it arrives. Your window to make changes starts then.',
    intro:
      'The factory sends a confirmation once your order is entered. Read it the day it arrives and compare it with what you sent, because the window to make changes starts with that first confirmation.',
    procedure: [item('Order Acknowledgment Review')],
    practice: [lesson('acknowledgment')],
    rules: [
      'Read the confirmation the day it arrives.',
      'Mark corrections on the acknowledgment and send them to orders@wwinc.com.',
      'Keep the correction open until a revised acknowledgment shows the change.',
    ],
    forms: [],
    reference: [
    ],
    cta: { label: 'Request an order check', href: '/dealer-hub/submit/?type=order-check' },
  },
  {
    id: 'delivery',
    number: 6,
    title: 'Delivery',
    short: 'Delivery',
    summary: 'Ship dates, arrival, and what to do the day the truck shows up.',
    intro:
      'Know the difference between the ship date and the day the order reaches you, and check the delivery as soon as it arrives so any issue is reported with the details the service team needs.',
    procedure: [item('Production & Tracking'), item('Delivery Inspection')],
    practice: [lesson('delivery'), lesson('closeout')],
    rules: [
      'The ship week is not the arrival date. Confirm the next step before you give your customer a date.',
      'Inspect every cabinet on delivery and note damage on the bill of lading before you sign.',
      'Report damage or missing items promptly, inside the current reporting deadline.',
    ],
    forms: [],
    reference: [
      { label: 'Support & Escalation', href: '/dealer-hub/support/' },
    ],
    cta: { label: 'Contact support', href: '/dealer-hub/support/' },
  },
  {
    id: 'fix-a-problem',
    number: 7,
    title: 'Fix a problem',
    short: 'Fix a problem',
    summary: 'Parts, warranty requests and replacements: what to send so the first request is the only one.',
    intro:
      'When something is missing, damaged or not what you expected, a complete first request is the fastest way to a fix. These videos show what to include and who to send it to.',
    practice: [lesson('parts')],
    rules: [
      'Describe the exact part and quantity, with the original order and cabinet details.',
      "Use the factory's current form and include the photos it asks for.",
      'Ask the factory to confirm coverage, charges and timing, then tell your customer.',
    ],
    forms: warrantyForms,
    reference: [
      { label: 'Support & Escalation', href: '/dealer-hub/support/', note: 'Who to contact for each kind of issue.' },
      { label: 'FAQ', href: '/dealer-hub/faq/' },
    ],
    cta: { label: 'Contact support', href: '/dealer-hub/support/' },
  },
];

export const orderSteps = steps.filter((s) => s.number > 0);
export const stepById = (id: StepId) => steps.find((s) => s.id === id)!;
export const stepHref = (id: StepId) =>
  id === 'start' ? '/dealer-hub/start/' : `/dealer-hub/order/${id}/`;

// ---------------------------------------------------------------------------
// The hub home is organised by what a designer is doing right now, not by our
// process. Each moment opens the step page that already holds its rules, videos
// and forms.
// ---------------------------------------------------------------------------
export interface Moment {
  step: StepId;
  /** Said from the designer's side. */
  label: string;
  /** One line on what they will find. */
  text: string;
  /** Shown large on the home page. The rest sit under "After the order". */
  primary: boolean;
}

export const moments: Moment[] = [
  { step: 'sell-and-spec', label: 'I\u2019m selling a kitchen', text: 'Which line fits the job, what to show your customer, and what to tell them before they sign.', primary: true },
  { step: 'prepare', label: 'I\u2019m designing it', text: 'Building the order in 2020 or on the PDF order form so every line says what you want built.', primary: true },
  { step: 'quote', label: 'I\u2019m pricing it', text: 'Modification charges, no-charge options and custom quotes, so your number holds.', primary: true },
  { step: 'send', label: 'I\u2019m about to send it', text: 'The pre-send check, what goes in the package and where it goes.', primary: true },
  { step: 'confirmation', label: 'My confirmation arrived', text: 'You have one business day. What to read first, and how to send a change.', primary: true },
  { step: 'delivery', label: 'It\u2019s shipping', text: 'Ship dates, arrival and what to do the day the truck shows up.', primary: false },
  { step: 'fix-a-problem', label: 'Something went wrong', text: 'Parts, warranty requests and replacements.', primary: false },
];
export const momentFor = (id: StepId) => moments.find((m) => m.step === id);
