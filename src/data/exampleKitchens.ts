// Example kitchens: complete designs drawn in 2020 Design, shown with renderings,
// drawings and the full cabinet list. Each one has a price request on its page.
//
// Rules for this file:
//   - No prices of any kind: no list price, no dealer price, no multiplier.
//   - Images live in /public/images/example-kitchens/<slug>/ and must be 2020 output
//     from our own designs. No dealer or homeowner names.
//   - To add a kitchen, add one entry here and its images. The index page, the
//     kitchen page, the price request and the schema all build from this entry.

export interface KitchenImage {
  /** File name inside /images/example-kitchens/<slug>/ */
  file: string;
  alt: string;
  width: number;
  height: number;
  caption: string;
}

export interface CabinetGroup {
  group: string;
  items: { qty: number; code: string; item: string }[];
}

export interface ExampleKitchen {
  slug: string;
  name: string;
  /** One sentence. Used under the H1 and on the index card. */
  summary: string;
  /** Label on the index card. */
  brand: string;
  /** Page <title>, 50 to 60 characters. */
  title: string;
  /** Meta description, 140 to 160 characters. */
  description: string;
  /** Set when the kitchen is one line. Sent with the price request. */
  line?: string;
  /** Set when the visitor chooses the line on the price request. */
  lineOptions?: string[];
  hero: KitchenImage;
  about: string[];
  inside: string[];
  specs: { label: string; value: string }[];
  /** Renderings after the hero. May be empty. */
  renderings: KitchenImage[];
  plan: KitchenImage;
  elevations: KitchenImage[];
  cabinetList: CabinetGroup[];
  /** Shown under the cabinet list: what the list leaves out. */
  listNote: string;
  /**
   * What moves the price of this design up or down, in plain words.
   * No figures of any kind: no dollar amounts, no percentages, no multipliers.
   * Every line must be true of the 2020 report this kitchen was priced from.
   */
  priceDrivers: { factor: string; detail: string }[];
  readMore: { label: string; href: string }[];
}

export const exampleKitchens: ExampleKitchen[] = [
  {
    slug: "walnut-slab-kitchen",
    name: "Walnut Slab Kitchen",
    summary: "Eclipse frameless cabinetry in Rye-stained walnut, with 102-inch tall cabinets, an island and a wet bar.",
    brand: "Eclipse",
    title: "Walnut Slab Kitchen: Eclipse Example | Pinnacle Sales",
    description: "See a complete Eclipse walnut slab kitchen: 2020 renderings, floor plan, wall elevations and the full cabinet list. Ask a dealer for the price.",
    line: "Eclipse",
    hero: { file: "rendering-1.webp", alt: "Rendering of a walnut slab kitchen with a waterfall stone island, glass-front wall cabinets, a stone range hood and a double oven", width: 1084, height: 723, caption: "Island and cooking wall. Rendered in 2020 Design." },
    about: [
      "This kitchen shows what a flat slab door does with real walnut. The grain runs vertically through every door and drawer front, and the tall cabinets stand 102 inches high so the refrigerators, oven and pantry read as one wall of wood.",
      "The design has four parts: a refrigerator and oven wall, a cooking wall centered on a 48-inch range top, a 124-inch island with storage on both sides, and a wet bar set into an arched niche.",
    ],
    inside: [
      "Roll-out trays in all four tall pantry cabinets",
      "Matching walnut panels over two refrigerator columns",
      "Glass doors in natural aluminum frames, with finished interiors",
      "Two 9-inch pull-outs beside the range top",
      "Door-mounted double waste cabinet in the island",
      "Full-height storage along the seating side of the island",
    ],
    specs: [
      { label: "Line", value: "Eclipse, frameless" },
      { label: "Door", value: "Metropolitan slab, vertical grain" },
      { label: "Wood and finish", value: "Walnut, Rye stain" },
      { label: "Drawers", value: "5/8\" hardwood dovetail, Blum full-extension guides" },
      { label: "Box", value: "Particle board, maple interior" },
      { label: "Tall cabinet height", value: "102\"" },
    ],
    renderings: [
      { file: "rendering-2.webp", alt: "Rendering of the walnut kitchen from the refrigerator side, showing the tall cabinets, double oven, island and cooking wall", width: 1084, height: 723, caption: "Refrigerator wall and island" },
      { file: "rendering-3.webp", alt: "Rendering of the walnut wet bar in an arched niche with stone shelves", width: 1084, height: 908, caption: "Wet bar" },
      { file: "rendering-4.webp", alt: "Rendering of the working side of the walnut island with the sink, facing the tall cabinets and double oven", width: 1084, height: 908, caption: "Working side of the island" },
    ],
    plan: { file: "plan.webp", alt: "Dimensioned floor plan of the walnut slab kitchen with the L-shaped cabinet run, island and wet bar", width: 1088, height: 1649, caption: "Floor plan" },
    elevations: [
      { file: "elevation-cooking-wall.webp", alt: "Elevation drawing of the cooking wall with a 48-inch range top base and tall cabinets at each end", width: 1444, height: 684, caption: "Cooking wall" },
      { file: "elevation-refrigerator-wall.webp", alt: "Elevation drawing of the refrigerator wall with two paneled refrigerators, pantry cabinets and an oven cabinet", width: 1655, height: 978, caption: "Refrigerator and oven wall" },
      { file: "elevation-island.webp", alt: "Elevation drawings of both sides of the island", width: 1473, height: 1537, caption: "Island, working side and seating side" },
      { file: "elevation-wet-bar.webp", alt: "Elevation drawing of the wet bar with a sink base and beverage center front", width: 880, height: 980, caption: "Wet bar" },
    ],
    cabinetList: [
      { group: "Refrigerator and oven wall", items: [
        { qty: 2, code: "RW31.25 18-27", item: "Refrigerator wall cabinet, 31 1/4\" wide, 27\" deep" },
        { qty: 2, code: "REF", item: "Refrigerator door panel, 31 1/8\" x 79 7/8\"" },
        { qty: 1, code: "U30102-27", item: "Tall pantry cabinet, 30\" wide, full-depth shelves and 3 roll-out trays" },
        { qty: 1, code: "O30102-27", item: "Tall oven cabinet, 30\" wide" },
        { qty: 1, code: "U24102-27R", item: "Tall pantry cabinet, 24\" wide, full-depth shelves and 3 roll-out trays" },
        { qty: 1, code: "REP3/4 108FTK-30L", item: "Refrigerator end panel" },
      ] },
      { group: "Cooking wall", items: [
        { qty: 2, code: "U36102", item: "Tall pantry cabinet, 36\" wide, full-depth shelves and 3 roll-out trays" },
        { qty: 1, code: "W1848L", item: "Wall cabinet, 18\" x 48\", aluminum-frame glass door, finished interior" },
        { qty: 1, code: "W1848R", item: "Wall cabinet, 18\" x 48\", aluminum-frame glass door, finished interior" },
        { qty: 1, code: "B18L", item: "Base cabinet, 18\" wide, full-depth shelves" },
        { qty: 1, code: "B18R", item: "Base cabinet, 18\" wide" },
        { qty: 2, code: "B35", item: "Base cabinet, 35\" wide, roll-out trays" },
        { qty: 2, code: "BPOS-9", item: "Base pull-out, 9\" wide, 4 tiers" },
        { qty: 1, code: "RTB48", item: "Range top base, 48\" wide" },
      ] },
      { group: "Island", items: [
        { qty: 4, code: "B30-FHD", item: "Base cabinet, 30\" wide, full-height doors" },
        { qty: 1, code: "BWDMA18-FHD", item: "Waste cabinet, 18\" wide, door-mounted" },
        { qty: 1, code: "B18L", item: "Base cabinet, 18\" wide, full-depth shelves" },
        { qty: 1, code: "SB36", item: "Sink base, 36\" wide" },
        { qty: 1, code: "DP", item: "Dishwasher door panel, 24\" x 30\"" },
        { qty: 1, code: "BO24", item: "Base oven cabinet, 24\" wide" },
      ] },
      { group: "Wet bar", items: [
        { qty: 1, code: "B21L", item: "Base cabinet, 21\" wide" },
        { qty: 1, code: "SB21R", item: "Sink base, 21\" wide" },
        { qty: 1, code: "BCF", item: "Beverage center front, 24\" wide" },
        { qty: 1, code: "BEP3L-FTK", item: "Base end panel" },
      ] },
      { group: "Fillers and trim", items: [
        { qty: 3, code: "OVF398", item: "Overlay filler" },
        { qty: 7, code: "3SRM10F-5'", item: "10\" face sub rail, 5 ft lengths" },
        { qty: 7, code: "TK", item: "Toe kick" },
        { qty: 1, code: "TUK-STAIN", item: "Fill stick and touch-up marker" },
      ] },
    ],
    listNote: "Appliances, countertops, stone, plumbing, lighting and hardware are not part of the cabinet list.",
    priceDrivers: [
      { factor: "Wood species", detail: "Walnut adds a wood charge on top of the cabinets, and it is the largest single line in this design. Choosing a different wood changes the price more than any other choice here." },
      { factor: "Tall cabinet height", detail: "The tall cabinets are 102 inches high. The two walls of tall cabinets and panels make up most of the cabinet price, so a shorter tall cabinet, or fewer of them, brings it down." },
      { factor: "Refrigerator panels", detail: "Two full-height walnut panels cover the refrigerator columns. They are among the largest items on the list. Appliances that do not take panels remove them." },
      { factor: "Glass doors", detail: "The two wall cabinets have glass doors in natural aluminum frames and finished interiors. Both are options added to the cabinet. Solid walnut doors cost less." },
      { factor: "Interior fittings", detail: "Roll-out trays in all four tall pantries and full-depth shelves are options, priced by the piece. Fewer of them lowers the price." },
      { factor: "Drawers", detail: "Hardwood dovetail drawers on full-extension guides are charged by the drawer, so the number of drawers matters." },
    ],
    readMore: [
      { label: "Eclipse Cabinetry", href: "/brands/eclipse-cabinetry/" },
      { label: "Horizontal or vertical grain on Metropolitan doors", href: "/playbook/horizontal-grain-metro-napa-doors/" },
      { label: "An installed Eclipse walnut kitchen", href: "/projects/distinctive-cabinetry-eclipse-natural-walnut-metro/" },
    ],
  },
  {
    slug: "white-oak-5-piece-kitchen",
    name: "White Oak 5-Piece Kitchen",
    summary: "Eclipse frameless cabinetry in Almond-stained white oak, with a corner sink, a wood range hood and an island.",
    brand: "Eclipse",
    title: "White Oak 5-Piece Kitchen: Eclipse Example | Pinnacle Sales",
    description: "See a complete Eclipse white oak kitchen with five-piece doors: renderings, floor plan, elevations and the full cabinet list. Ask for the price.",
    line: "Eclipse",
    hero: { file: "rendering-1.webp", alt: "Rendering of a white oak kitchen with five-piece doors, a wood range hood, a corner sink, a stone-topped island and a paneled refrigerator surround", width: 900, height: 680, caption: "Island, range wall and refrigerator wall. Rendered in 2020 Design." },
    about: [
      "This kitchen puts a five-piece, flat-panel door on white oak and fits a lot of storage into a compact room. Most base cabinets have drawers, roll-outs or a pull-out, so little gets lost at the back.",
      "The layout wraps three walls around a 77-inch island. The range wall centers on a 48-inch wood hood, the sink sits on the diagonal between two windows, and an appliance garage keeps the counter clear.",
    ],
    inside: [
      "Wood range hood, 48 inches wide, with liner and blower",
      "Appliance garage built into the wall cabinet",
      "Two spice pull-outs beside the hood",
      "Two tall pantry pull-outs",
      "Super susan in the blind corner",
      "Wood cutlery trays, tray dividers and a double waste cabinet",
    ],
    specs: [
      { label: "Line", value: "Eclipse, frameless" },
      { label: "Door", value: "Hanover flat panel, five-piece" },
      { label: "Wood and finish", value: "White oak, Almond stain" },
      { label: "Drawers", value: "5/8\" hardwood dovetail, Blum Edge guides" },
      { label: "Box", value: "Particle board, maple interior" },
      { label: "Wall cabinet height", value: "39\"" },
    ],
    renderings: [
      { file: "rendering-2.webp", alt: "Rendering of the white oak range wall seen over the island, with a 48-inch wood hood, a professional range and a corner sink between two windows", width: 1084, height: 828, caption: "Range wall and corner sink" },
      { file: "rendering-3.webp", alt: "Rendering of the white oak refrigerator wall with a stainless dishwasher, a three-drawer base and a French door refrigerator", width: 1084, height: 1026, caption: "Refrigerator wall" },
      { file: "rendering-4.webp", alt: "Rendering of the white oak appliance garage and drawer bases beside the range wall", width: 1084, height: 910, caption: "Appliance garage and drawer bases" },
      { file: "rendering-5.webp", alt: "Rendering of the white oak island with three wide drawers and open shelves at one end, with the pantry behind it", width: 1024, height: 760, caption: "Island drawers and open shelves" },
      { file: "rendering-6.webp", alt: "Rendering of the white oak kitchen from the refrigerator side, showing the tall pantry pull-outs, appliance garage, island and range", width: 995, height: 620, caption: "Pantry, appliance garage and range wall" },
    ],
    plan: { file: "plan.webp", alt: "Dimensioned floor plan of the white oak kitchen with three cabinet walls, a corner sink and an island", width: 1777, height: 1303, caption: "Floor plan, with a key to the cabinet codes" },
    elevations: [
      { file: "elevation-pantry-wall.webp", alt: "Elevation drawing of the pantry wall with two pull-out pantries and an appliance garage", width: 1800, height: 1227, caption: "Pantry wall" },
      { file: "elevation-range-wall.webp", alt: "Elevation drawing of the range wall with the wood hood and spice pull-outs", width: 1800, height: 1296, caption: "Range wall" },
      { file: "elevation-refrigerator-wall.webp", alt: "Elevation drawing of the refrigerator wall with the corner sink, dishwasher and a three-drawer base", width: 1800, height: 1347, caption: "Refrigerator wall" },
      { file: "elevation-island.webp", alt: "Elevation drawings of all four sides of the island", width: 1779, height: 1452, caption: "Island, all four sides" },
    ],
    cabinetList: [
      { group: "Wall cabinets and hood", items: [
        { qty: 1, code: "WGD3657|18", item: "Wall cabinet with appliance garage, 36\" x 57\", 18\" deep" },
        { qty: 1, code: "W3339", item: "Wall cabinet, 33\" x 39\"" },
        { qty: 1, code: "WSC2439-PHL", item: "Wall corner cabinet, 24\" x 39\"" },
        { qty: 1, code: "W1839L", item: "Wall cabinet, 18\" x 39\"" },
        { qty: 2, code: "WPOSR1239", item: "Wall spice pull-out, 12\" x 39\"" },
        { qty: 1, code: "RH31 4824|21", item: "Wood range hood, 48\" wide, with liner and blower" },
        { qty: 1, code: "W939R", item: "Wall cabinet, 9\" x 39\"" },
        { qty: 1, code: "W3039", item: "Wall cabinet, built 28\" wide" },
        { qty: 1, code: "RW3621", item: "Refrigerator wall cabinet, 36\" x 21\", 3 tray dividers" },
        { qty: 1, code: "STVAL84", item: "Straight valance" },
      ] },
      { group: "Base cabinets", items: [
        { qty: 1, code: "B3D36", item: "Three-drawer base, 36\" wide" },
        { qty: 1, code: "B3D21", item: "Three-drawer base, 21\" wide" },
        { qty: 1, code: "BL36-WSS-PH-L", item: "Corner base, 36\", chrome wire super susan" },
        { qty: 1, code: "B18L-RT", item: "Base cabinet, 18\" wide, roll-out trays" },
        { qty: 1, code: "BWDMW21", item: "Waste cabinet, 21\" wide, door-mounted" },
        { qty: 1, code: "DSB42-2D", item: "Diagonal sink base, 42\", two doors" },
        { qty: 1, code: "B3D22 1/2", item: "Three-drawer base, 22 1/2\" wide, wood cutlery tray" },
      ] },
      { group: "Island", items: [
        { qty: 1, code: "B3D36", item: "Three-drawer base, 36\" wide, 21\" deep, wood cutlery tray" },
        { qty: 1, code: "B3D36", item: "Three-drawer base, 36\" wide, 18\" deep, wood cutlery tray" },
        { qty: 1, code: "B39", item: "Open base cabinet, 39\" wide, finished interior" },
        { qty: 1, code: "EDGTL", item: "Island back panel, 40 3/4\" x 34 1/2\"" },
      ] },
      { group: "Tall cabinets", items: [
        { qty: 2, code: "UTPOP1293", item: "Tall pantry pull-out, 12\" x 93\"" },
      ] },
      { group: "Panels and fillers", items: [
        { qty: 2, code: "REP3/4 93FTK-27", item: "Tall end panel for the pantry" },
        { qty: 2, code: "REP6R1 1/29330", item: "Refrigerator end panel with 6\" return" },
        { qty: 1, code: "BEP6R1 1/2-FTK-L", item: "Base end panel with 6\" return" },
        { qty: 1, code: "BEP3/4L-FTK", item: "Base end panel" },
        { qty: 2, code: "OVF330 1/2", item: "Overlay filler" },
        { qty: 1, code: "F696", item: "Tall filler, 6\"" },
        { qty: 1, code: "F396", item: "Tall filler, 3\"" },
      ] },
      { group: "Moldings and trim", items: [
        { qty: 4, code: "3FCR-10'", item: "Furniture crown molding, 10 ft lengths" },
        { qty: 2, code: "3FCR-5'", item: "Furniture crown molding, 5 ft lengths" },
        { qty: 4, code: "3SRM3F-10'", item: "3\" face sub rail, 10 ft lengths" },
        { qty: 3, code: "1 3/16 UC-8'", item: "Under-cabinet trim, 8 ft lengths" },
        { qty: 2, code: "3/4TK", item: "Finished plywood toe kick, 8 ft lengths" },
        { qty: 3, code: "TK", item: "Toe kick" },
        { qty: 1, code: "ASC, TUK-STAIN", item: "Touch-up spray, fill stick and marker" },
      ] },
    ],
    listNote: "Matching decorative end doors are included where the drawings show them. Appliances, countertops, plumbing, lighting, the docking drawer and hardware are not part of the cabinet list.",
    priceDrivers: [
      { factor: "Wood species", detail: "This design is priced in white oak with an Almond stain, with no separate wood charge on the list. A different wood or a painted finish can change that." },
      { factor: "Specialty cabinets", detail: "The two tall pantry pull-outs, the wood range hood and the corner super susan are the largest items on the list. Plain cabinets with shelves in their place cost less." },
      { factor: "Decorative ends", detail: "Matching decorative doors finish the exposed ends of the wall cabinets, the island and the refrigerator panel. Each one is an option. Plain finished ends lower the price." },
      { factor: "Door style", detail: "Five-piece drawer fronts to match the doors are charged by the drawer. Slab drawer fronts cost less." },
      { factor: "Moldings and trim", detail: "Furniture crown, a face sub rail and under-cabinet trim run the length of the kitchen. A simpler top treatment brings the price down." },
      { factor: "Custom sizes", detail: "Cabinets and panels built to a size outside the catalog carry a size modification charge. Staying with catalog sizes avoids it." },
    ],
    readMore: [
      { label: "Eclipse Cabinetry", href: "/brands/eclipse-cabinetry/" },
      { label: "Eclipse frameless cabinetry, a dealer’s guide", href: "/guides/eclipse-frameless-cabinetry/" },
      { label: "Dealer projects", href: "/projects/" },
    ],
  },
  {
    slug: "u-shape-shaker-kitchen",
    name: "U-Shape Shaker Kitchen",
    summary: "Painted white shaker cabinetry with a peninsula and floating shelves. Order it in Shiloh or Eclipse.",
    brand: "Shiloh or Eclipse",
    title: "U-Shape Shaker Kitchen: Shiloh or Eclipse | Pinnacle Sales",
    description: "See a complete white shaker U-shape kitchen you can order in Shiloh or Eclipse: renderings, floor plan, elevations and the full cabinet list.",
    lineOptions: ["Shiloh", "Eclipse", "Both, so I can compare"],
    hero: { file: "rendering-1.webp", alt: "Rendering of a white shaker U-shape kitchen seen across the peninsula, with floating shelves and dark counters", width: 964, height: 481, caption: "View across the peninsula. Rendered in 2020 Design." },
    about: [
      "This is the everyday kitchen many homes need: white painted shaker doors, a U-shaped work area, and a peninsula with storage on both sides. It uses common sizes, so it is easy to adapt to another room.",
      "You can order the same layout two ways. Shiloh builds it with a face frame, and Eclipse builds it frameless, which gives wider drawer and pull-out openings in the same space. When you ask for a price, tell us which one you want, or ask for both.",
    ],
    inside: [
      "Super susans in both base corners",
      "Roll-out trays in the pantry and the peninsula",
      "Full-height doors along the back of the peninsula",
      "Two floating shelves beside the sink window",
      "Door-mounted waste cabinet next to the sink",
      "Stacked shaker crown molding",
    ],
    specs: [
      { label: "Line", value: "Shiloh, face frame, or Eclipse, frameless" },
      { label: "Door", value: "Hanover flat panel shaker, five-piece drawer fronts" },
      { label: "Wood and finish", value: "Maple, Shoji White paint" },
      { label: "Drawers (Eclipse version)", value: "3/4\" hardwood dovetail, Blum full-extension guides" },
      { label: "Box (Eclipse version)", value: "Procore plywood, maple interior" },
      { label: "Wall cabinet height", value: "42\"" },
    ],
    renderings: [
      { file: "rendering-2.webp", alt: "Rendering of the white shaker refrigerator wall with 42-inch wall cabinets and a tall pantry", width: 612, height: 301, caption: "Refrigerator and pantry wall" },
      { file: "rendering-3.webp", alt: "Rendering of the sink wall with a window, dishwasher, floating shelves and the peninsula", width: 606, height: 310, caption: "Sink wall and peninsula" },
    ],
    plan: { file: "plan.webp", alt: "Dimensioned floor plan of the U-shape kitchen with the peninsula and refrigerator wall", width: 1734, height: 1653, caption: "Floor plan" },
    elevations: [
      { file: "elevation-range-wall.webp", alt: "Elevation drawing of the range wall with a microwave over the range", width: 1800, height: 1412, caption: "Range wall" },
      { file: "elevation-sink-wall.webp", alt: "Elevation drawing of the sink wall with a window and floating shelves", width: 1800, height: 1133, caption: "Sink wall" },
      { file: "elevation-refrigerator-wall.webp", alt: "Elevation drawing of the refrigerator wall with two 36-inch wall cabinets and a tall pantry", width: 1800, height: 1119, caption: "Refrigerator and pantry wall" },
      { file: "elevation-peninsula.webp", alt: "Elevation drawings of the working side and back of the peninsula", width: 1800, height: 912, caption: "Peninsula, working side and back" },
    ],
    cabinetList: [
      { group: "Wall cabinets and shelves", items: [
        { qty: 2, code: "W3642", item: "Wall cabinet, 36\" x 42\"" },
        { qty: 1, code: "RW3624", item: "Refrigerator wall cabinet, 36\" x 24\"" },
        { qty: 2, code: "W2142L", item: "Wall cabinet, 21\" x 42\", hinged left" },
        { qty: 2, code: "W2142R", item: "Wall cabinet, 21\" x 42\", hinged right" },
        { qty: 1, code: "W3024", item: "Wall cabinet, 30\" x 24\"" },
        { qty: 1, code: "WSC2442-PHL", item: "Wall corner cabinet, 24\" x 42\"" },
        { qty: 2, code: "SFLS36", item: "Floating shelf, 36\" wide" },
      ] },
      { group: "Base cabinets", items: [
        { qty: 2, code: "B36", item: "Base cabinet, 36\" wide" },
        { qty: 2, code: "B3D21", item: "Three-drawer base, 21\" wide" },
        { qty: 1, code: "B9R-FHD", item: "Base cabinet, 9\" wide, full-height door" },
        { qty: 2, code: "BL36-SS-PH-R", item: "Corner base, 36\", super susan" },
        { qty: 1, code: "BWDMW18", item: "Waste cabinet, 18\" wide, door-mounted" },
        { qty: 1, code: "SB36", item: "Sink base, 36\" wide" },
        { qty: 1, code: "B36-RT", item: "Base cabinet, 36\" wide, roll-out trays" },
        { qty: 3, code: "B30 13D-FHD", item: "Base cabinet, 30\" wide, 13\" deep, full-height doors" },
      ] },
      { group: "Tall cabinet and panels", items: [
        { qty: 1, code: "UT3096-RT", item: "Tall pantry cabinet, 30\" x 96\", roll-out trays" },
        { qty: 1, code: "REP3/4 96FTK-24L", item: "Refrigerator end panel, left" },
        { qty: 1, code: "REP3/4 96FTK-24R", item: "Refrigerator end panel, right" },
        { qty: 1, code: "EDGTL", item: "Peninsula end panel, 39\" x 34 1/2\"" },
      ] },
      { group: "Fillers and trim", items: [
        { qty: 1, code: "OVF392", item: "Tall overlay filler" },
        { qty: 1, code: "OVF330 1/2", item: "Base overlay filler" },
        { qty: 9, code: "3SCR-5'", item: "Shaker crown molding, 5 ft lengths" },
        { qty: 4, code: "3SRM3F-8'", item: "3\" face sub rail, 8 ft lengths" },
        { qty: 5, code: "3/4TK", item: "Finished plywood toe kick, 8 ft lengths" },
        { qty: 1, code: "TUB", item: "Touch-up paint and fill stick" },
      ] },
    ],
    listNote: "This list is the Eclipse version. The Shiloh version follows the same layout, and some codes and fillers change for face-frame construction. Appliances, countertops, plumbing, lighting and hardware are not part of the cabinet list.",
    priceDrivers: [
      { factor: "The line", detail: "This kitchen can be built in Shiloh, with a face frame, or in Eclipse, frameless. The two are priced from different catalogs, so the price depends on which you choose." },
      { factor: "Wood and paint", detail: "In the Eclipse version, maple and the Shoji White paint are each a separate charge. A different wood or finish changes both." },
      { factor: "Box construction", detail: "The Eclipse version is drawn with a plywood box, which is an upgrade over the standard box. The standard box lowers the price." },
      { factor: "Drawers and drawer fronts", detail: "Hardwood dovetail drawers and five-piece drawer fronts are each charged by the drawer. Slab drawer fronts cost less." },
      { factor: "Corner and pantry storage", detail: "The two corner super susans and the tall pantry with roll-out trays are the largest cabinets on the list. Simpler corner cabinets cost less." },
    ],
    readMore: [
      { label: "Shiloh Cabinetry", href: "/brands/shiloh-cabinetry/" },
      { label: "Shiloh, Eclipse and Aspect compared", href: "/guides/shiloh-vs-eclipse-vs-aspect/" },
      { label: "Face-frame or frameless", href: "/guides/face-frame-vs-frameless/" },
    ],
  },
  {
    slug: "handleless-gola-kitchen",
    name: "Handleless Gola Kitchen",
    summary: "Eclipse frameless cabinetry with Gola channel base cabinets, a wall of tall cabinets and a waterfall island.",
    brand: "Eclipse",
    title: "Handleless Gola Kitchen: Eclipse Example | Pinnacle Sales",
    description: "See a complete handleless Eclipse kitchen with Gola channel bases: rendering, floor plan, elevations and the full cabinet list. Ask for the price.",
    line: "Eclipse",
    hero: { file: "rendering-1.webp", alt: "Rendering of a modern kitchen with handleless wood-grain base cabinets, dark gray tall cabinets and a white waterfall island", width: 1793, height: 742, caption: "Main wall and island. Rendered in 2020 Design." },
    about: [
      "This kitchen shows how Eclipse builds the handleless look. A recessed Gola channel runs along the top of the base cabinets and between the drawers, so you open each front by its edge and there are no pulls to break up the line.",
      "One wall holds the pantry, refrigerator, cooktop and two ovens. The 127-inch island adds a sink, dishwasher, built-in microwave and seating for three. The tall and upper cabinets are drawn with small pulls, which you can change.",
    ],
    inside: [
      "Handleless base cabinets on the main wall and island",
      "Lift-up doors across the top row",
      "Pull-out pantry beside the refrigerator",
      "Two tall oven cabinets side by side",
      "Heavy-duty drawers under the cooktop",
      "Storage at the seating end of the island",
    ],
    specs: [
      { label: "Line", value: "Eclipse, frameless" },
      { label: "Door", value: "Metropolitan slab" },
      { label: "Base finish", value: "Wood-grain textured laminate" },
      { label: "Tall and top finish", value: "Matte high-pressure laminate" },
      { label: "Channel", value: "Gola C and L profiles, stainless steel" },
      { label: "Drawers", value: "5/8\" hardwood dovetail, Blum full-extension guides" },
    ],
    renderings: [],
    plan: { file: "plan.webp", alt: "Dimensioned floor plan of the handleless kitchen with one long wall and an island", width: 1800, height: 1050, caption: "Floor plan" },
    elevations: [
      { file: "elevation-main-wall.webp", alt: "Elevation drawing of the main wall with the pantry, refrigerator, cooktop and two ovens", width: 1800, height: 850, caption: "Main wall" },
      { file: "elevation-island-work-side.webp", alt: "Elevation drawing of the working side of the island", width: 1800, height: 1127, caption: "Island, working side" },
      { file: "elevation-island-seating.webp", alt: "Elevation drawing of the seating side of the island with three stools", width: 1800, height: 572, caption: "Island, seating side" },
    ],
    cabinetList: [
      { group: "Main wall, base", items: [
        { qty: 2, code: "FC-B36-3", item: "Channel base, 36\" wide, three drawers" },
        { qty: 1, code: "FC-B36-2HD", item: "Channel base, 36\" wide, two heavy-duty drawers" },
      ] },
      { group: "Main wall, tall and upper", items: [
        { qty: 1, code: "UWPOP18102-L", item: "Tall pantry pull-out, 18\" x 102\", chrome wire" },
        { qty: 2, code: "O30102", item: "Tall oven cabinet, 30\" x 102\", full-depth shelves" },
        { qty: 4, code: "RW3618", item: "Top cabinet, 36\" x 18\", lift-up door" },
        { qty: 2, code: "W3630", item: "Wall cabinet, 36\" x 30\", recessed bottom" },
        { qty: 5, code: "FREP3/4 102FTK24", item: "Tall end panel" },
        { qty: 1, code: "FREP3/4 108FTK24R", item: "Tall end panel, 108\"" },
        { qty: 1, code: "EDGTL", item: "Finished bottom panel, 24\" x 96\"" },
      ] },
      { group: "Island", items: [
        { qty: 1, code: "FC-BO27", item: "Channel base for a built-in microwave, 24\" wide" },
        { qty: 1, code: "FC-B18-3", item: "Channel base, 18\" wide, drawers" },
        { qty: 1, code: "FC-B18R-FHD", item: "Channel base, 18\" wide, full-height door" },
        { qty: 1, code: "FC-B36-FHD", item: "Channel base, 36\" wide, full-height doors, at the sink" },
        { qty: 1, code: "FC-B36-FHD", item: "Channel base, 36\" wide, 13\" deep, full-height doors" },
        { qty: 8, code: "EDGTS", item: "Island end and back panels" },
      ] },
      { group: "Gola channel and trim", items: [
        { qty: 4, code: "GCP-S", item: "Gola C profile, stainless steel" },
        { qty: 5, code: "GLP-S", item: "Gola L profile, stainless steel" },
        { qty: 1, code: "SU116", item: "Support for the Gola profile" },
        { qty: 1, code: "CSP0149-01SF", item: "Attachment key for the Gola profile" },
        { qty: 21, code: "TK", item: "Toe kick" },
        { qty: 1, code: "3/4TK", item: "Finished plywood toe kick, 8 ft length" },
      ] },
    ],
    listNote: "Finishes in the rendering are one combination. Your dealer can quote other laminates, veneers and paints. Appliances, countertops, stools, plumbing, lighting and hardware are not part of the cabinet list.",
    priceDrivers: [
      { factor: "The tall wall", detail: "The tall cabinets and the top row above them make up most of the cabinet price. Two tall oven cabinets, a pantry pull-out and finished tall end panels are the largest items." },
      { factor: "Materials", detail: "This design uses a wood-grain laminate and a matte laminate. Both are priced below the standard finish in this design. Other materials change the price." },
      { factor: "Lift-up doors", detail: "The top row opens on stay-lift hardware. It is an option on each cabinet. Hinged doors cost less." },
      { factor: "The Gola channel", detail: "The handleless look needs channel profiles and supports, which are priced as their own parts. A kitchen with pulls does not need them." },
      { factor: "Finished panels", detail: "Tall end panels and the panels on the end and back of the island are priced by the piece. Fewer exposed ends means fewer panels." },
    ],
    readMore: [
      { label: "Eclipse Cabinetry", href: "/brands/eclipse-cabinetry/" },
      { label: "Eclipse frameless cabinetry, with Gola finishes", href: "/guides/eclipse-frameless-cabinetry/" },
      { label: "Dealer projects", href: "/projects/" },
    ],
  },
];

export const imagePath = (slug: string, file: string) => `/images/example-kitchens/${slug}/${file}`;
