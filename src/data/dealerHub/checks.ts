// The pre-send check and the confirmation check.
//
// Each item is one of the three rules from a video, turned into a yes/no question a
// designer can answer with the order in front of them. `video` is the video that
// explains it. `how` limits an item to one way of ordering; `lines` to some lines.
// Keep these in step with delivery.ts: if a rule changes there, change it here.

import type { Line } from './delivery';

export type OrderMethod = '2020' | 'pdf';

export interface CheckItem {
  id: string;
  text: string;
  /** One line of detail under the question. */
  detail?: string;
  video?: string;
  how?: OrderMethod;
  lines?: Line[];
}

export interface CheckGroup {
  title: string;
  items: CheckItem[];
}

export const preSend: CheckGroup[] = [
  {
    title: 'The top of the order',
    items: [
      { id: 'header', text: 'The selections at the top match what you sold.', detail: 'Species, color and glaze, door style, edge, drawer box, drawer guide and construction.', video: 'cover-sheet-governs' },
      { id: 'no-cover-sheet', how: '2020', text: 'The 2020 order report is going by itself, with no PDF cover sheet attached.', detail: 'If the two disagree, the factory follows the cover sheet.', video: 'cover-sheet-governs' },
      { id: 'cover-sheet-matches', how: 'pdf', text: 'The cover sheet and the item list agree with each other.', detail: 'The cover sheet is what the factory enters first.', video: 'cover-sheet-governs' },
      { id: 'drawers', text: 'You chose the drawer box and the drawer guide.', detail: 'If nobody decides, the standard ships: 5/8 inch dovetail box, Tandem guide.', video: 'drawer-boxes-and-guides', lines: ['shiloh', 'eclipse'] },
      { id: 'catalogs', how: '2020', text: 'Each finish, door style or species is in its own catalog, with its own order form and PO.', detail: 'Same job name on each.', video: 'one-catalog-per-finish' },
    ],
  },
  {
    title: 'Sizes and charges',
    items: [
      { id: 'size-lines', how: '2020', text: 'Every size you changed has a charge line under it on the report.', detail: 'No charge line means the change was typed on the General tab and the charge is missing.', video: 'how-to-change-a-cabinet-size' },
      { id: 'size-charges-pdf', how: 'pdf', text: 'You added the modification charge for every size you changed.', detail: 'The typed order form does not add charges for you.', video: 'modification-charges-before-you-quote' },
      { id: 'notes-sizes', text: 'Any size written in a note is a size you want built.', detail: 'A note overrides the part number. A 30 inch wall cabinet is 30 1/2 inches tall as standard.', video: 'notes-override-part-number' },
      { id: 'depths', how: '2020', text: 'Standard depths were picked in Add-Ons, not typed in.', video: 'standard-depths-at-no-charge' },
      { id: 'custom', text: 'Anything that is not a standard modification has a custom quote.', detail: 'One worksheet and one drawing for each special cabinet.', video: 'custom-quotes' },
    ],
  },
  {
    title: 'What will show',
    items: [
      { id: 'ends', text: 'Every end you can see is called out as finished.', detail: 'A resized cabinet needs a resized end panel.', video: 'finished-ends-and-end-panels' },
      { id: 'grain', text: 'Every loose panel has its own grain note, with real dimensions.', detail: 'The door grain setting covers doors and drawer fronts only.', video: 'grain-direction-on-panels' },
      { id: 'glass', text: 'Cabinets with glass doors have a finished interior.', detail: 'A finished interior always has to be specified. You supply the glass.', video: 'glass-doors-finish-the-interior' },
      { id: 'shelves', text: 'You decided on full-depth shelves where the customer expects them.', detail: 'Base and tall cabinet shelves are half depth as standard.', video: 'half-depth-shelves-and-rollouts' },
      { id: 'led', lines: ['eclipse'], text: 'Lighting prep has its channel on the order as a separate line.', detail: 'Prep is the route only. A finished end stops the route.', video: 'prep-for-led-lighting' },
    ],
  },
  {
    title: 'Notes and appliances',
    items: [
      { id: 'notes', text: 'Each note sits on the item it applies to and reads only one way.', video: 'notes-that-print' },
      { id: 'appliance-model', text: 'Every appliance cabinet and panel has the model number in its note.', video: 'appliances-in-2020' },
      { id: 'appliance-forms', text: 'Each appliance has one cutout form and one spec page.', detail: 'Only the page for that appliance, with the dimensions marked.', video: 'send-one-clean-order' },
      { id: 'panel-ready', text: 'Panel-ready appliances have the panel made for that appliance.', detail: 'Find where the appliance attaches to the panel before you order.', video: 'panel-ready-appliances' },
    ],
  },
  {
    title: 'The package',
    items: [
      { id: 'touch-up', text: 'Touch-up material is on the order.', detail: 'The codes are in the spec book.', video: 'submit-your-order' },
      { id: 'together', text: 'The whole project is going once, marked "Ship together".', video: 'send-one-clean-order' },
      { id: 'where', text: 'It is going through the dealer portal or to orders@wwinc.com.', video: 'submit-your-order' },
      { id: 'reminder', text: 'Someone will read the confirmation the day it arrives.', detail: 'You have one business day from the first confirmation to ask for a change.', video: 'acknowledgment-check' },
    ],
  },
];

export const confirmation: CheckGroup[] = [
  {
    title: 'The day it arrives',
    items: [
      { id: 'c-header', text: 'Header first: the selections on page one match your order.', detail: 'Species, color, door style, edge, drawer box and guide, construction.', video: 'acknowledgment-check' },
      { id: 'c-lines', text: 'Then every line, against your order.', detail: 'Quantity, description, size, finished ends and hinge side.', video: 'acknowledgment-check' },
      { id: 'c-sizes', text: 'The size column shows the sizes you expect.', detail: 'That column is the size the factory will build.', video: 'notes-override-part-number' },
      { id: 'c-grain', text: 'Grain direction is on every panel line.', video: 'grain-direction-on-panels' },
      { id: 'c-total', text: 'The total matches your quote.', detail: 'A higher total usually means a charge was missed when quoting.', video: 'modification-charges-before-you-quote' },
      { id: 'c-ship', text: 'You noted the ship date, which is the day the order leaves the factory.', video: 'lead-times' },
      { id: 'c-reply', text: 'If something needs to change, you sent every change in one reply.', detail: 'If it is 100% correct, no reply is needed.', video: 'acknowledgment-one-business-day' },
    ],
  },
];
