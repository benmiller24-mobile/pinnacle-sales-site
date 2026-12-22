// The dealer hub sidebar. Every hub page reads this one list.

import { moments, stepHref } from './steps';

export interface NavItem {
  href: string;
  label: string;
}
export interface NavGroup {
  heading: string;
  /** Shown as one expandable entry; open when the current page is inside it. */
  collapsible?: boolean;
  items: NavItem[];
}

export const navGroups: NavGroup[] = [
  {
    heading: 'What are you doing?',
    items: moments.map((m) => ({ href: stepHref(m.step), label: m.label })),
  },
  {
    heading: 'Check before you send',
    items: [
      { href: '/dealer-hub/check/', label: 'Pre-send check' },
      { href: '/dealer-hub/submit/', label: 'Ask us to check it' },
    ],
  },
  {
    heading: 'New here',
    items: [
      { href: '/dealer-hub/first-order/', label: 'Before your first order' },
      { href: '/dealer-hub/start/', label: 'New to Pinnacle' },
    ],
  },
  {
    heading: 'Look it up',
    items: [
      { href: '/dealer-hub/videos/', label: 'All videos' },
      { href: '/dealer-hub/downloads/', label: 'Forms & Downloads' },
      { href: '/dealer-hub/product-deep-dives/', label: 'Product Deep Dives' },
      { href: '/dealer-hub/finishes/', label: 'Finish Gallery' },
      { href: '/dealer-hub/order-samples/', label: 'Order Samples' },
      { href: '/dealer-hub/faq/', label: 'FAQ' },
      { href: '/dealer-hub/support/', label: 'Who to contact' },
    ],
  },
  {
    heading: 'Showroom & other lines',
    items: [
      { href: '/dealer-hub/marketing/', label: 'Marketing Kit' },
      { href: '/dealer-hub/showroom/', label: 'Showroom Standards' },
      { href: '/dealer-hub/us-stone-group/', label: 'US Stone Group' },
      { href: '/dealer-hub/pronorm/', label: 'Pronorm Kitchens' },
    ],
  },
];

// Older pages that are still reachable but no longer in the sidebar. Each one is
// highlighted under the sidebar entry it now belongs to.
export const navParents: Record<string, string> = {
  '/dealer-hub/activation/': '/dealer-hub/start/',
  '/dealer-hub/onboarding/': '/dealer-hub/start/',
  '/dealer-hub/designer-onboarding/': '/dealer-hub/start/',
  '/dealer-hub/training-product-deep-dive/': '/dealer-hub/order/sell-and-spec/',
};

export const activeHref = (pathname: string) => {
  const path = pathname.endsWith('/') ? pathname : pathname + '/';
  if (navParents[path]) return navParents[path];
  const all = navGroups.flatMap((g) => g.items.map((i) => i.href));
  // Longest matching prefix wins, so /dealer-hub/videos/<id>/ highlights Video Library.
  return all.filter((h) => path.startsWith(h)).sort((a, b) => b.length - a.length)[0];
};
