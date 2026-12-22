// How each video is delivered: by a rep, one at a time, when a designer has the problem.
//
// For every video this file holds what a designer needs before pressing play and what
// a rep needs to send it:
//
//   problem   the mistake, in the designer's words. Shown as the headline of the
//             video's page, above its filing title.
//   rules     the three things to remember, written out under the player for the
//             designer who will not press play. Taken from each video's own recap.
//   lines     which cabinet lines it applies to. Leave out for all three.
//   sendWhen  when a rep should send it. Shown on the rep page only.
//   message   two sentences a rep can paste into an email or text. The link is
//             added by the rep page.
//   hold      a reason not to show or send it yet. A video with `hold` is hidden
//             from dealers and marked on the rep page.
//
// The wording here is dealer-facing. Change it here and every page follows.

export type Line = 'shiloh' | 'eclipse' | 'aspect';
export const lineLabels: Record<Line, string> = { shiloh: 'Shiloh', eclipse: 'Eclipse', aspect: 'Aspect' };
export const allLines: Line[] = ['shiloh', 'eclipse', 'aspect'];

export interface Delivery {
  problem?: string;
  rules?: string[];
  lines?: Line[];
  sendWhen?: string;
  message?: string;
  hold?: string;
}

const SE: Line[] = ['shiloh', 'eclipse'];
const E: Line[] = ['eclipse'];
const S: Line[] = ['shiloh'];

export const delivery: Record<string, Delivery> = {
  // ---------------------------------------------------------------- Order Right the First Time
  'acknowledgment-one-business-day': {
    problem: 'A change sent after the window is too late',
    rules: [
      'You have one business day from the first confirmation to ask for a change.',
      'Make sure the confirmation reaches someone who will read it that day.',
      'Send every change in one marked-up reply.',
    ],
    sendWhen: 'A designer asks for a change after the confirmation window, or says they never saw the confirmation.',
    message:
      'The factory gives one business day from the first confirmation to make a change, so the day it arrives is the day to check it. This short video shows what to read and how to send a change so it gets made.',
  },
  'cover-sheet-governs': {
    problem: 'The factory built what the cover sheet said, not what the order report said',
    rules: [
      'The cover sheet is the standard. Species, color, door, edge, drawer box and construction come from it.',
      'If you use 2020, send the order report alone. Do not attach a PDF cover sheet to it.',
      'Read the Header Options on your confirmation the day it arrives.',
    ],
    sendWhen: 'An order arrives with a PDF cover sheet attached to a 2020 report, or the header selections came back different from what was sold.',
    message:
      'The factory enters your order from the cover sheet, so if a PDF cover sheet travels with a 2020 report and the two disagree, the cover sheet wins. This video shows the two right ways to send an order.',
  },
  'notes-override-part-number': {
    problem: 'A size written in a note changed the cabinet',
    rules: [
      'A 30 inch wall cabinet is built 30 1/2 inches tall. That is standard, not a mistake.',
      'A size written in a note is a modification. The factory builds the note, not the part number.',
      'Check the size column on your confirmation. That is the size the factory will build.',
    ],
    sendWhen: 'A designer wrote sizes in line notes, or was surprised by a 30 1/2 inch wall cabinet or a modification charge they did not expect.',
    message:
      'A size typed into a note changes the cabinet and can add a charge, even when the part number is standard. This video shows when to write a size on a line and when to leave the part number alone.',
  },
  'grain-direction-on-panels': {
    problem: 'A panel arrived with the grain running the wrong way',
    rules: [
      'The door grain setting covers doors, drawer fronts and decorative door end panels only.',
      'Every other panel needs its own grain note, with real dimensions.',
      'If the grain direction is not on the confirmation line, ask about it right away.',
    ],
    sendWhen: 'An order has slab, veneer or laminate panels with no grain note, or a panel came in with the grain the wrong way.',
    message:
      'The grain setting on the order covers doors and drawer fronts, not loose panels, so each panel needs its own grain note. This video shows how to write it so it reads only one way.',
  },
  'send-one-clean-order': {
    problem: 'The order went in pieces and the factory had to stop and ask',
    rules: [
      'One project, sent once, marked "Ship together".',
      'One cutout form and one spec page for each appliance. Only the page for that appliance.',
      'Check your confirmation the day it arrives.',
    ],
    sendWhen: 'An order arrives in several emails, without "Ship together", or with a whole appliance manual attached.',
    message:
      'Orders move fastest when the whole project arrives once, marked "Ship together", with one cutout form and one spec page per appliance. This video shows what a clean order package looks like.',
  },
  'modification-charges-before-you-quote': {
    problem: 'The confirmation came back higher than the quote',
    rules: [
      'Resizing a cabinet starts at 30% of that cabinet, and 50% on angle cabinets. Eclipse widths within the limit are the exception.',
      'A finished interior adds 25%. Custom paint adds 20%, with a minimum order.',
      'Price every change from standard before you give your customer a number.',
    ],
    sendWhen: 'A confirmation total came back higher than the designer quoted, or they are about to quote a job with resized cabinets, finished interiors or custom paint.',
    message:
      'Resizing, finished interiors and custom paint each carry a charge that is easy to leave out of a quote. This video shows the charges that catch people and where to find them in the spec book.',
  },
  'panel-ready-appliances': {
    problem: 'The appliance panel would not mount without packing it out on site',
    rules: [
      'Find where the appliance attaches to the panel before you order.',
      'Order the panel made for that appliance, and send its specification sheet.',
      'Check the shop drawing against the appliance sheet.',
    ],
    sendWhen: 'A job has a panel-ready refrigerator, dishwasher or beverage center, especially with five-piece doors.',
    message:
      'The back of a five-piece door is not flat, so a panel-ready appliance can need a different panel than the doors beside it. This video shows which panel to order and what to send with it.',
  },

  // ---------------------------------------------------------------- 2020 for WW
  'how-to-change-a-cabinet-size': {
    problem: 'You changed a size in 2020 and the charge never reached your quote',
    rules: [
      'The General tab changes the drawing, not the price.',
      'Change sizes in Add-Ons, so the modification charge is on your report.',
      'Check the order report before you quote. No charge line means the charge is missing from your price.',
    ],
    sendWhen: 'A 2020 order has changed sizes with no modification line under them.',
    message:
      'Typing a new size on the General tab in 2020 changes the drawing but not the price. This video shows how to change a size in Add-Ons so the charge reaches your quote.',
  },
  'check-your-ww-order-report': {
    problem: 'The quote went out before anyone read the order report',
    rules: [
      'Read every line of the order report against your drawing.',
      'A size change needs its own charge line under the cabinet.',
      'Check it again the same way when the acknowledgment arrives.',
    ],
    sendWhen: 'A designer is about to quote from 2020, or a quote missed a charge the report would have shown.',
    message:
      'The order report is the one place every charge shows before you quote. This video shows how to read it line by line against your drawing.',
  },
  'finished-ends-and-end-panels': {
    problem: 'An exposed end arrived unfinished',
    rules: [
      'Call out every end you can see. The factory finishes only the ends you call out.',
      'A changed cabinet needs a changed end panel.',
      'Check the Fin. Side column on your report before you quote.',
    ],
    sendWhen: 'An order has exposed ends with nothing in the finished side column, or an end panel that does not match a resized cabinet.',
    message:
      'The factory finishes only the cabinet ends you call out, so an end that shows has to be marked on the order. This video shows how to call out each end and size the end panel.',
  },
  'notes-that-print': {
    problem: 'The note could be read two ways, and the factory read it the other way',
    rules: [
      'Use a modification when 2020 has one. Keep notes for what a modification cannot say.',
      'Put each note on the item it applies to.',
      'Write notes that read only one way, and name the part.',
    ],
    sendWhen: 'An order has general notes, notes on the wrong line, or a note the factory had to ask about.',
    message:
      'A note only helps when it sits on the item it applies to and reads one way. This video shows when to use a modification instead, and how to write the notes you still need.',
    hold: 'Shows a dealer\u2019s real note word for word. Replace it with an invented example first.',
  },
  'one-catalog-per-finish': {
    problem: 'Two finishes in one catalog, and the order came through in one of them',
    rules: [
      'One catalog per finish, door, species, drawer guide or interior.',
      'Check the Catalog column in your Item List.',
      'Print one order report for each catalog.',
    ],
    sendWhen: 'A job has a second finish, door style or species (an island, for example) and the designer is building it in one catalog.',
    message:
      'A second finish or door style in the same job needs its own catalog in 2020, and its own order report. This video shows how to set that up and move items between catalogs.',
  },
  'standard-depths-at-no-charge': {
    problem: 'A standard depth was charged as a modification',
    rules: [
      'Pick the depth in Add-Ons. Do not type it on the General tab.',
      'Check the spec book for the depths that cabinet offers.',
      'Look for the depth option line on your report.',
    ],
    sendWhen: 'An order has typed-in depths that the spec book offers as standard options.',
    message:
      'Many cabinets come in more than one standard depth at no charge, but only when you pick the depth in Add-Ons. This video shows where to pick it and how to confirm it on your report.',
  },
  'half-depth-shelves-and-rollouts': {
    problem: 'The customer expected full-depth shelves',
    rules: [
      'Base and tall cabinet shelves are half depth as standard.',
      'Add Full Depth Shelves in Add-Ons when you want them.',
      'Look for that line on your report.',
    ],
    sendWhen: 'A customer was surprised by half-depth shelves, or a job has deep base or tall cabinets with shelves or rollouts.',
    message:
      'Base and tall cabinets come with half-depth shelves unless you add full-depth ones. This video shows how to add them and what to know about rollouts in deep cabinets.',
  },
  'toe-kick-4-inches': {
    problem: 'The heights did not stack up on site',
    rules: [
      'The toe space is 4 inches, not 4 1/2. The base box is 30 1/2.',
      'A 30 inch wall cabinet is 30 1/2 inches tall.',
      'With no toe kick, write the height in the note.',
    ],
    sendWhen: 'A new designer is setting up elevations, or stacked heights, crown or appliance openings came out wrong.',
    message:
      'Our toe space is 4 inches and a 30 inch wall cabinet is 30 1/2 inches tall, which changes how heights stack. This video gives the numbers to plan from.',
  },
  'acknowledgment-check': {
    problem: 'The acknowledgment went unread and the order was built wrong',
    rules: [
      'You have one business day from the email.',
      'Header first, then every line, against your order.',
      'Reply only if something needs to change.',
    ],
    sendWhen: 'A designer has just sent an order to you for a check, has their first order in, or let an acknowledgment go unread.',
    message:
      'When your acknowledgment arrives from the factory, you have one business day to check it against your order. This 90-second video shows what to read first and when to reply.',
  },
  'oversized-panels-scribe-to-the-wall': {
    problem: 'The end panel would not scribe to the wall',
    rules: [
      'Order the panel bigger than the cabinet and cut it to fit on site.',
      'Use a 1/4 inch panel with a face frame line, and a 3/4 inch panel with Eclipse.',
      'Give the size and the grain direction.',
    ],
    sendWhen: 'A job has end panels against a wall, floor or ceiling that is unlikely to be square.',
    message:
      'An end panel ordered at the exact cabinet size leaves nothing to scribe. This video shows which panel to order oversized on each line and what to write on it.',
  },
  'fillers-and-trimming': {
    problem: 'The filler in the drawing was not the filler in the kitchen',
    rules: [
      'Drag the filler into the gap, and 2020 trims it to fit.',
      'If the size box is red, zero the minimums in Variables.',
      'Cut fillers on site, not at the factory.',
    ],
    sendWhen: 'A drawing shows full-size fillers in small gaps, or a designer cannot get a filler to trim in 2020.',
    message:
      'Fillers in 2020 should be drawn at the size they will be after trimming, so the drawing matches the kitchen. This video shows how, and what to do when a filler will not trim.',
  },
  'custom-quotes': {
    problem: 'A special cabinet was quoted to the customer before the factory priced it',
    rules: [
      'If it is not a standard modification, get a custom quote first.',
      'Send one worksheet and one drawing for each special cabinet.',
      'Enter the quoted price with User Price Add-Ons.',
    ],
    sendWhen: 'A designer wants something 2020 cannot price, or sent one worksheet covering several special cabinets or a whole elevation.',
    message:
      'Anything that is not a standard modification needs a custom quote before you give your customer a price. This video shows what to send: one worksheet and one drawing for each special cabinet.',
  },
  'submit-your-order': {
    problem: 'The order stalled because a file was missing',
    rules: [
      'One order form per catalog, each with its own PO and the same job name.',
      'Add the cutout forms and the appliance specifications.',
      'Send everything together, through the dealer portal or to orders@wwinc.com.',
    ],
    sendWhen: 'A designer is ready to send their first 2020 order, or an order arrived missing a report, PO or cutout form.',
    message:
      'A complete order is one order form per catalog, each with its own PO, plus the cutout forms and appliance specs, all sent together. This video walks through printing and sending it from 2020.',
  },
  'renderings-what-to-trust': {
    problem: 'The picture looked right and the order was wrong',
    rules: [
      'Sell from the picture. Order from the report.',
      'Textures change the picture, not the order or the price.',
      'Use Cycles for client images.',
    ],
    sendWhen: 'A designer ordered from what the rendering showed, or asks why something does not draw the way it is built.',
    message:
      'A 2020 rendering is for selling; the order report is what gets built. This video shows what a rendering may not draw correctly and two settings worth turning on.',
  },
  'full-height-doors': {
    problem: 'You wanted no top drawer and could not find the cabinet',
    lines: SE,
    rules: [
      'A full height door is a no-charge modification.',
      'Check the spec book for a cabinet ending in FHD first.',
      'Look for the Full Height Door line on your report.',
    ],
    sendWhen: 'A designer asks how to order a base cabinet with no top drawer: blind corners, sink bases, rollout cabinets.',
    message:
      'A full height door on a base cabinet is a no-charge change on Shiloh and Eclipse, and it takes a drawer off the price. This video shows where to find it in 2020.',
  },
  'glass-doors-finish-the-interior': {
    problem: 'Glass doors on a cabinet with an unfinished interior',
    lines: E,
    rules: [
      'A cabinet with glass doors needs a finished interior, and you have to add it.',
      'A glass frame door is no charge. You supply the glass.',
      'If you change the size too, use the custom size line that ends in FINT.',
    ],
    sendWhen: 'A job has glass doors, or an order has glass frame doors with no finished interior line.',
    message:
      'Glass doors need a finished interior, and 2020 does not add it for you. This video shows the three lines to look for on your report so the price is right.',
  },
  'order-of-charges': {
    problem: 'The percentages were added in the wrong order and the quote came in low',
    lines: E,
    rules: [
      'Finished interior first.',
      'Other percentage charges go on top of it.',
      'Then species and finish, added together and applied once. Your multiplier comes last.',
    ],
    sendWhen: 'A designer prices by hand or checks 2020 by hand, and their total does not match the acknowledgment.',
    message:
      'When one cabinet carries several percentage charges, the order you add them in changes the total. This video shows the order the factory uses.',
  },
  'drawer-boxes-and-guides': {
    problem: 'The customer expected full-extension drawers and got the standard guide',
    lines: SE,
    rules: [
      'The 5/8 inch dovetail box is standard. The 3/4 inch box is an upgrade.',
      'Tandem is the standard guide. Full extension is an upgrade.',
      'Check both in the header of your report.',
    ],
    sendWhen: 'A new designer is setting showroom standards, or a customer was surprised by the drawer box or how far a drawer opens.',
    message:
      'Every order carries two drawer choices, the box and the guide, and the standard ships if nobody decides. This video shows what is standard, what is an upgrade and where to check both.',
  },
  'appliances-in-2020': {
    problem: 'The cabinet looked right in 2020 and the appliance opening came wrong',
    lines: SE,
    rules: [
      'Order the cabinet that fits the install: flush or standard, cooktop or range top.',
      'Put the model number in the notes of every appliance item.',
      'Send the spec and the cutout form with the order.',
    ],
    sendWhen: 'A job has built-in ovens, a range top or appliance panels, or an order arrived with no model numbers or cutout forms.',
    message:
      'The factory cannot build an appliance opening from the drawing alone: it needs the right cabinet, the model number and the cutout form. This video shows all three in 2020.',
  },
  'prep-for-led-lighting': {
    problem: 'Cabinets prepped for lighting arrived with no channel and no lights',
    lines: E,
    rules: [
      'Prep is the route only.',
      'Add the channel as its own line on the order.',
      'A finished end stops the route, so finish only the ends that show.',
    ],
    sendWhen: 'An Eclipse job has under-cabinet lighting, or an order has lighting prep with no channel line.',
    message:
      'On Eclipse, "prep for lighting" is the route in the cabinet only; the channel is a separate line and the lights come from your installer. This video shows what to add and how finished ends change the route.',
  },

  // ---------------------------------------------------------------- Already in the hub
  'how-to-fill-out-shiloh-cabinetry-cover-sheet': {
    lines: S,
    sendWhen: 'A dealer who orders on the PDF form asks how to fill in the Shiloh cover sheet.',
    message: 'This walks through the Shiloh cover sheet field by field, so your selections carry through to the order the way you sold them.',
  },
  'custom-quote-worksheet-overview': {
    sendWhen: 'A designer is filling in a custom quote worksheet for the first time.',
    message: 'This one-minute video shows what to put on the custom quote worksheet so the factory can price it without coming back to you.',
  },
  'lead-times': {
    sendWhen: 'A dealer asks when an order will ship or arrive, or is scheduling an install.',
    message: 'This short video explains the dates between your acknowledgment, factory shipping and delivery, so you know which one to plan the install around.',
  },
  'warranty-request-form-review': {
    sendWhen: 'A dealer needs to file a warranty request.',
    message: 'This shows what the warranty request form needs: the original order, the exact part and the photos. Sending those the first time is what keeps it moving.',
  },
  'painted-hardwood-selection-2020': {
    sendWhen: 'A designer is choosing a painted finish in 2020 and the species matters.',
    message: 'This shows how to choose the species and the paint in 2020 and check that both carry into your order report.',
  },
  'fill-a-blind-base': {
    sendWhen: 'A designer asks how to fill a blind base in 2020.',
    message: 'This 50-second video shows the clicks to fill a blind base in 2020 and how to see it on your order report.',
  },
  'make-a-copy-of-2020-catalog': {
    sendWhen: 'A designer needs a second or third catalog installed for a job with more than one finish.',
    message: 'This shows how to set up an extra 2020 catalog so a second finish or door style can live in the same design.',
  },
  'appliance-cutouts': {
    sendWhen: 'A designer has a built-in oven, microwave or warming drawer and has not used the cutout worksheet.',
    message: 'This walks through the appliance cutout worksheet for standard and flush-inset installs. Have your cabinet and appliance specs open while you watch.',
  },
  'appliance-panels': {
    sendWhen: 'A designer is ordering appliance panels and asks how they line up with the cabinets beside them.',
    message: 'This shows how to match an appliance panel to the appliance and line it up with the cabinets on each side.',
  },
  'eclipse-standard-modifications': {
    lines: E,
    sendWhen: 'A designer new to Eclipse asks what can be modified and what it costs.',
    message: 'This is the full tour of Eclipse standard modifications. It runs 12 minutes, so keep the spec book open beside it.',
  },
  'gola-channel-training-overview': {
    lines: E,
    sendWhen: 'A designer is specifying an Eclipse handleless (GOLA) kitchen.',
    message: 'This covers the Eclipse GOLA channel: planning the runs, the end treatments and the parts that are ordered separately.',
  },
  'caruso-eclipse-kitchen': {
    lines: E,
    sendWhen: 'A designer wants an installed Eclipse kitchen to show a customer.',
    message: 'Here is an installed Eclipse kitchen you can show a customer: two-tone cabinetry, storage and drawer organization.',
  },
  'greenwood-eclipse-grain-matched-oak': {
    lines: E,
    sendWhen: 'A designer is selling wood-grain Eclipse and wants an installed example.',
    message: 'Here is an installed Eclipse kitchen in white oak with integrated appliances and a contrasting island, to show a customer.',
  },
  'process-acknowledgment': {
    sendWhen: 'A quick reminder to check an acknowledgment is enough. For the full rule, send "The acknowledgment: one business day to check".',
    message: 'A 45-second reminder: check your factory acknowledgment against your order the day it arrives.',
  },
  'process-delivery': {
    sendWhen: 'A dealer reports damage or a shortage on delivery.',
    message: 'This 40-second video shows what to send us when something is wrong on delivery, so the service team can act on the first message.',
  },
  'process-wood-variation': {
    sendWhen: 'A customer is questioning color or grain variation in natural wood.',
    message: 'This short video helps you talk a customer through natural wood variation, and shows what to send us when something needs a closer look.',
  },
  'process-parts': {
    sendWhen: 'A dealer needs a replacement part.',
    message: 'This 40-second video shows what a parts request needs so it moves without a second email.',
  },
  'process-closeout': {
    sendWhen: 'A new dealer is finishing one of their first three kitchens.',
    message: 'This short video covers closing out a kitchen, and how we work alongside you through your first three.',
  },
};

export const deliveryFor = (id: string): Delivery => delivery[id] ?? {};
