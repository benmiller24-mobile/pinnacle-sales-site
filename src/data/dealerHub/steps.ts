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
