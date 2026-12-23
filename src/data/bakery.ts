export const BRAND = {
  name: 'OneZeroFour',
  shortMark: '104',
  logoSrc: '/logo-104-clean.png',
  phoneDisplay: '+91 97905 75205',
  phoneRaw: '919790575205',
  telHref: 'tel:+919790575205',
  whatsappBaseUrl: 'https://wa.me/919790575205',
  instagramUrl: 'https://www.instagram.com/one.zero.four/',
  instagramHandle: '@one.zero.four',
  locationSummary: 'Pondicherry, Puducherry, India',
  pickupReferences: [
    '71, Kamatchi Amman Kovil Street, Heritage Town, Puducherry 605001',
    '104, Montorsier Street, Puducherry',
  ],
} as const;

export type ProductCategory =
  | 'All'
  | 'Artisan Bread'
  | 'Sourdough'
  | 'Cakes'
  | 'Chocolate Desserts'
  | 'Croissants'
  | 'Viennoiserie'
  | 'Cookies and Brownies'
  | 'Cheesecakes'
  | 'Seasonal Specials'
  | 'Weekend Specials';

export type AvailabilityStatus = 'available' | 'limited' | 'enquiry' | 'sold_out';

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'preparing'
  | 'ready_for_pickup'
  | 'completed'
  | 'cancelled';

export type PaymentStatus = 'unpaid' | 'pending_enquiry' | 'paid' | 'refunded';

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  preparing: 'Preparing',
  ready_for_pickup: 'Ready for Pickup',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

export interface ProductVariant {
  name: string;
  value: string;
  additionalPrice: number;
}

export interface BakeryProduct {
  id: string;
  name: string;
  category: Exclude<ProductCategory, 'All'>;
  description: string;
  editorialNote: string;
  craftDetail: string;
  pairing: string;
  price: number | null;
  imageUrl: string;
  imageAlt: string;
  availability: AvailabilityStatus;
  featured: boolean;
  isFreshDrop?: boolean;
  dropLabel?: string;
  stockQuantity?: number | null;
  lowStockThreshold?: number | null;
  ingredients?: string;
  allergens?: string;
  sizes: string[];
  variants?: ProductVariant[];
  demoContent?: boolean;
  sortOrder: number;
}

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  'All',
  'Artisan Bread',
  'Sourdough',
  'Cakes',
  'Chocolate Desserts',
  'Croissants',
  'Viennoiserie',
  'Cookies and Brownies',
  'Cheesecakes',
  'Seasonal Specials',
  'Weekend Specials',
];

export const ACTIVE_CATEGORIES: Array<Exclude<ProductCategory, 'All'>> = [
  'Artisan Bread',
  'Sourdough',
  'Cakes',
  'Chocolate Desserts',
  'Croissants',
  'Viennoiserie',
  'Cookies and Brownies',
  'Cheesecakes',
  'Seasonal Specials',
  'Weekend Specials',
];

export const AVAILABILITY_LABELS: Record<AvailabilityStatus, string> = {
  available: 'Available to Order',
  limited: 'Limited Batch',
  enquiry: 'Enquire for Availability',
  sold_out: 'Currently Sold Out',
};

export const DEFAULT_PRODUCTS: BakeryProduct[] = [
  // Sourdough
  {
    id: 'artisan-sourdough-loaf',
    name: 'Sourdough Loaf',
    category: 'Sourdough',
    description:
      'Naturally leavened country boule with a deeply blistered mahogany crust and open, tender crumb.',
    editorialNote:
      'Built from wild yeast, stone-milled flour, water, and sea salt—slowly cold-proofed so every slice carries quiet complexity and lasting moisture.',
    craftDetail: 'Slow natural fermentation · Baked directly on hearth heat',
    pairing: 'Cultured butter, flaky sea salt, or ripe tomato and olive oil',
    price: null,
    imageUrl: '/src/assets/images/product_sourdough.jpg',
    imageAlt: 'Crusty naturally leavened artisan sourdough boule on dark wood',
    availability: 'enquiry',
    featured: true,
    isFreshDrop: true,
    dropLabel: 'Signature Bake',
    sizes: ['Whole Boule', 'Sliced Boule'],
    demoContent: true,
    sortOrder: 1,
  },
  {
    id: 'sourdough-pizza',
    name: 'Artisan Sourdough Pizza',
    category: 'Sourdough',
    description:
      'Naturally leavened, blistered sourdough crust topped simply with bright tomato, mozzarella, and basil.',
    editorialNote:
      'Fermented slowly for a light, digestible base with a delicately charred rim that sings with olive oil and fresh herbs.',
    craftDetail: 'Naturally leavened crust · High-heat blistered rim',
    pairing: 'Chilli-infused olive oil, crisp greens, or evening gatherings',
    price: null,
    imageUrl: '/src/assets/images/product_pizza.jpg',
    imageAlt: 'Blistered wood-fired naturally leavened sourdough pizza on stoneware plate',
    availability: 'enquiry',
    featured: true,
    sizes: ['Individual', 'Sharing Size'],
    demoContent: true,
    sortOrder: 2,
  },

  // Artisan Bread
  {
    id: 'french-baguette',
    name: 'French Baguette',
    category: 'Artisan Bread',
    description:
      'Slender, crisp golden crust giving way to a light, creamy, irregularly honeycombed interior.',
    editorialNote:
      'Shaped by hand and scored with confidence for that unmistakable crackle, crafted to be torn warm at the table.',
    craftDetail: 'Hand-rolled · High-hydration lean dough',
    pairing: 'Soft cheeses, herb butter, or morning espresso',
    price: null,
    imageUrl: '/src/assets/images/product_baguette.jpg',
    imageAlt: 'Pair of golden crusty French baguettes on warm linen',
    availability: 'enquiry',
    featured: false,
    sizes: ['Single Baguette', 'Pair of Baguettes'],
    demoContent: true,
    sortOrder: 3,
  },
  {
    id: 'ciabatta',
    name: 'Ciabatta',
    category: 'Artisan Bread',
    description:
      'Rustic flour-dusted Italian slipper loaf celebrated for its thin shattering crust and wide airy crumb.',
    editorialNote:
      'Handled gently to preserve every gas bubble built during slow fermentation, yielding a wonderfully chewy, versatile table bread.',
    craftDetail: 'Gentle hand-cut dough · Lightly floured crust',
    pairing: 'Pressed sandwiches, soups, or dipping in green olive oil',
    price: null,
    imageUrl: '/src/assets/images/product_ciabatta.jpg',
    imageAlt: 'Flour-dusted rustic artisan ciabatta loaf on linen cloth',
    availability: 'enquiry',
    featured: false,
    sizes: ['Single Loaf'],
    demoContent: true,
    sortOrder: 4,
  },
  {
    id: 'focaccia',
    name: 'Rosemary Focaccia',
    category: 'Artisan Bread',
    description:
      'Olive oil-rich hearth bread dimpled with fresh rosemary sprigs and a delicate scatter of flaky sea salt.',
    editorialNote:
      'Airy, golden along every edge, and deeply fragrant—fermented patiently until light inside a crisp olive-oil base.',
    craftDetail: 'Extra-virgin olive oil · Rosemary & flaky sea salt',
    pairing: 'Roasted vegetables, aged balsamic, or fresh burrata',
    price: null,
    imageUrl: '/src/assets/images/product_focaccia.jpg',
    imageAlt: 'Golden olive oil focaccia topped with rosemary and flaky sea salt',
    availability: 'limited',
    featured: true,
    isFreshDrop: true,
    dropLabel: 'Limited Batch',
    sizes: ['Half Slab', 'Whole Tray'],
    demoContent: true,
    sortOrder: 5,
  },
  {
    id: 'brioche',
    name: 'Brioche Loaf',
    category: 'Artisan Bread',
    description:
      'Golden braided loaf enriched with butter and eggs, baked to a glossy amber sheen with a feather-soft crumb.',
    editorialNote:
      'Rich yet balanced—slowly rested so the butter weaves seamlessly into tender, pull-apart strands ideal for unhurried mornings.',
    craftDetail: 'Slow-chilled enriched dough · Braided by hand',
    pairing: 'Seasonal fruit preserves, poached eggs, or warm French toast',
    price: null,
    imageUrl: '/src/assets/images/product_brioche.jpg',
    imageAlt: 'Golden glossy braided brioche loaf on unbleached parchment paper',
    availability: 'enquiry',
    featured: false,
    sizes: ['Whole Loaf'],
    demoContent: true,
    sortOrder: 6,
  },
  {
    id: 'hokkaido-milk-bread',
    name: 'Hokkaido Milk Bread',
    category: 'Artisan Bread',
    description:
      'Pillowy Japanese-style shokupan with gossamer, cloud-soft layers and a whisper of natural sweetness.',
    editorialNote:
      'Crafted using traditional milk-bread technique to stay remarkably tender and plush long after it leaves the oven.',
    craftDetail: 'Tangzhong-style softness · Tall golden loaf',
    pairing: 'Whipped salted honey butter, thick toast, or delicate tea sandwiches',
    price: null,
    imageUrl: '/src/assets/images/product_hokkaido.jpg',
    imageAlt: 'Soft pillowy Japanese Hokkaido milk bread shokupan loaf showing feathered crumb',
    availability: 'enquiry',
    featured: false,
    sizes: ['Whole Shokupan'],
    demoContent: true,
    sortOrder: 7,
  },

  // Cakes
  {
    id: 'chocolate-ganache-cake',
    name: 'Chocolate Ganache Cake',
    category: 'Cakes',
    description:
      'Decadent chocolate layer cake draped in a glossy poured dark chocolate ganache drip.',
    editorialNote:
      'A celebration centerpiece defined by smooth mirror-like dark ganache cascading over tender cocoa crumb.',
    craftDetail: 'Hand-poured glossy ganache · Small-batch celebration cake',
    pairing: 'Lightly sweetened vanilla cream or roasted hazelnuts',
    price: null,
    imageUrl: '/src/assets/images/product_ganache_cake.jpg',
    imageAlt: 'Glossy dark chocolate ganache cake slice with smooth dripping glaze',
    availability: 'enquiry',
    featured: true,
    sizes: ['500g Whole', '1kg Whole', 'Custom Size'],
    demoContent: true,
    sortOrder: 8,
  },
  {
    id: 'seasonal-cake-collection',
    name: 'Seasonal Cake Collection',
    category: 'Cakes',
    description:
      'Rotating vanilla cream and seasonal fruit layer cakes inspired by what is fresh and in peak season.',
    editorialNote:
      'Delicate sponge, airy vanilla bean cream, and gently macerated fruits composed to order for gatherings.',
    craftDetail: 'Rotating seasonal flavours · Pre-order recommended',
    pairing: 'Iced herbal infusions or bright pour-over coffee',
    price: null,
    imageUrl: '/src/assets/images/product_seasonal_cake.jpg',
    imageAlt: 'Slice of seasonal vanilla cream and fresh fig layer cake on stoneware plate',
    availability: 'limited',
    featured: false,
    sizes: ['500g Whole', '1kg Whole', 'Custom Cake'],
    demoContent: true,
    sortOrder: 9,
  },

  // Chocolate Desserts
  {
    id: 'chocolate-truffle-cake',
    name: 'Chocolate Truffle Cake',
    category: 'Chocolate Desserts',
    description:
      'Rich dark cocoa sponge layered with silky truffle ganache, finished with a delicate chocolate curl.',
    editorialNote:
      'Crafted for deep chocolate purists—balanced bitterness, plush tender sponge, and velvety ganache folded patiently by hand.',
    craftDetail: 'Layered dark cocoa sponge · Whipped truffle ganache',
    pairing: 'Single-origin espresso or warm cream poured tableside',
    price: null,
    imageUrl: '/src/assets/images/product_truffle_cake.jpg',
    imageAlt: 'Slice of rich dark chocolate truffle cake with layered mousse on cream plate',
    availability: 'enquiry',
    featured: true,
    isFreshDrop: true,
    dropLabel: 'Atelier Feature',
    sizes: ['Slice Box', '500g Whole', '1kg Whole'],
    demoContent: true,
    sortOrder: 10,
  },
  {
    id: 'chocolate-tart',
    name: 'Sea Salt Chocolate Tart',
    category: 'Chocolate Desserts',
    description:
      'Crisp cocoa shortcrust shell filled with glossy dark chocolate ganache and flaky sea salt.',
    editorialNote:
      'A study in contrast—snappy buttery pastry holding a smooth, barely-set pool of bittersweet dark chocolate.',
    craftDetail: 'Cocoa pâte sucrée · Flaky sea salt finish',
    pairing: 'Whipped mascarpone or afternoon Darjeeling tea',
    price: null,
    imageUrl: '/src/assets/images/product_choc_tart.jpg',
    imageAlt: 'Glossy dark chocolate tart with cocoa shortcrust and flaky sea salt',
    availability: 'enquiry',
    featured: false,
    sizes: ['Individual Tart', 'Whole Tart'],
    demoContent: true,
    sortOrder: 11,
  },

  // Cheesecakes
  {
    id: 'basque-cheesecake',
    name: 'Basque Cheesecake',
    category: 'Cheesecakes',
    description:
      'Deeply caramelized crustless cheesecake with a toasted bittersweet top and a velvety, custardy center.',
    editorialNote:
      'Baked hot and briefly so the edges set dark and fragrant while the heart stays luxuriously creamy on the plate.',
    craftDetail: 'Small-batch baked · Deep caramelized top',
    pairing: 'Dark roast coffee, roasted figs, or simply enjoyed chilled',
    price: null,
    imageUrl: '/src/assets/images/product_cheesecake.jpg',
    imageAlt: 'Slice of caramelized burnt Basque cheesecake with creamy interior on stoneware plate',
    availability: 'limited',
    featured: true,
    isFreshDrop: true,
    dropLabel: 'Small Batch',
    sizes: ['Single Slice', '6-inch Whole', '8-inch Whole'],
    demoContent: true,
    sortOrder: 12,
  },

  // Cookies and Brownies
  {
    id: 'classic-chocolate-brownie',
    name: 'Classic Chocolate Brownie',
    category: 'Cookies and Brownies',
    description:
      'Dense, fudgy dark chocolate squares with papery crackled tops and a subtle dusting of cocoa.',
    editorialNote:
      'Intense cocoa richness with delicate crisp edges and a soft molten-like center, baked in small tray batches.',
    craftDetail: 'Crackled top · Dark chocolate & cocoa butter',
    pairing: 'Vanilla bean ice cream, flaky sea salt, or cold milk',
    price: null,
    imageUrl: '/src/assets/images/product_brownie.jpg',
    imageAlt: 'Stack of fudgy classic chocolate brownies dusted with cocoa powder',
    availability: 'enquiry',
    featured: false,
    sizes: ['Box of 4', 'Box of 6', 'Half Slab'],
    demoContent: true,
    sortOrder: 13,
  },
  {
    id: 'artisan-cookies',
    name: 'Artisan Sea Salt Cookies',
    category: 'Cookies and Brownies',
    description:
      'Golden-edged brown butter cookies studded with dark chocolate chunks and a delicate pinch of sea salt.',
    editorialNote:
      'Crisp around the rim and chewy at the center, rested cold before baking for caramelized depth.',
    craftDetail: 'Brown butter dough · Dark chocolate pools',
    pairing: 'Chilled milk or afternoon cold brew',
    price: null,
    imageUrl: '/src/assets/images/product_cookies.jpg',
    imageAlt: 'Stack of golden artisan dark chocolate chunk cookies dusted with sea salt',
    availability: 'enquiry',
    featured: false,
    sizes: ['Box of 4', 'Box of 6'],
    demoContent: true,
    sortOrder: 14,
  },

  // Croissants
  {
    id: 'butter-croissant',
    name: 'Butter Croissant',
    category: 'Croissants',
    description:
      'Crisp, shattering laminated pastry folded with generous butter layers revealing a delicate honeycomb interior.',
    editorialNote:
      'Patience dictates every fold—resting the dough cold between turns so the butter puffs into gossamer, caramelized flakes.',
    craftDetail: 'Multi-day cold lamination · Flaky honeycomb crumb',
    pairing: 'Pour-over coffee, flaky salt, or orchard apricot jam',
    price: null,
    imageUrl: '/src/assets/images/product_croissant_classic.jpg',
    imageAlt: 'Golden flaky laminated French butter croissant on unbleached parchment',
    availability: 'limited',
    featured: true,
    isFreshDrop: true,
    dropLabel: 'Morning Batch',
    sizes: ['Single', 'Box of 4', 'Box of 6'],
    demoContent: true,
    sortOrder: 15,
  },
  {
    id: 'chocolate-croissant',
    name: 'Chocolate Croissant',
    category: 'Croissants',
    description:
      'Flaky golden pain au chocolat wrapped around two dark chocolate batons baked until softly molten.',
    editorialNote:
      'Crisp honeycombed lamination cradling bittersweet dark chocolate for a timeless morning indulgence.',
    craftDetail: 'Dark chocolate batons · Classic laminated dough',
    pairing: 'Hot cappuccino or iced cold brew',
    price: null,
    imageUrl: '/src/assets/images/product_choc_croissant.jpg',
    imageAlt: 'Golden flaky chocolate croissant pain au chocolat showing dark chocolate batons',
    availability: 'limited',
    featured: false,
    sizes: ['Single', 'Box of 4'],
    demoContent: true,
    sortOrder: 16,
  },
  {
    id: 'almond-croissant',
    name: 'Almond Croissant',
    category: 'Croissants',
    description:
      'Twice-baked croissant generously filled with toasted almond frangipane, flaked almonds, and light sugar dust.',
    editorialNote:
      'Golden, crisp-edged, and luxuriously nutty inside—twice-baked so the almond cream caramelizes beautifully.',
    craftDetail: 'House almond frangipane · Twice-baked golden finish',
    pairing: 'Flat white or lightly spiced chai',
    price: null,
    imageUrl: '/src/assets/images/product_almond_croissant.jpg',
    imageAlt: 'Toasted almond croissant topped with flaked almonds and light dusting of sugar',
    availability: 'enquiry',
    featured: false,
    sizes: ['Single', 'Box of 4'],
    demoContent: true,
    sortOrder: 17,
  },

  // Viennoiserie
  {
    id: 'danish-pastry',
    name: 'Fruit Custard Danish',
    category: 'Viennoiserie',
    description:
      'Tender laminated pastry pocket cradling silky vanilla custard and glazed seasonal stone fruit.',
    editorialNote:
      'Flaky crisp perimeter holding creamy patisserie custard crowned with bright roasted fruit.',
    craftDetail: 'Vanilla bean custard · Rotating fruit topping',
    pairing: 'Chilled iced tea or crisp morning coffee',
    price: null,
    imageUrl: '/src/assets/images/product_danish.jpg',
    imageAlt: 'Golden flaky Danish pastry with vanilla custard and seasonal fruit',
    availability: 'limited',
    featured: false,
    sizes: ['Single', 'Assorted Box of 4'],
    demoContent: true,
    sortOrder: 18,
  },

  // Seasonal Specials
  {
    id: 'seasonal-specials',
    name: 'Spiced Morning Buns',
    category: 'Seasonal Specials',
    description:
      'Spiced laminated morning buns and seasonal pastries baked in small rotating batches.',
    editorialNote:
      'A shifting window of warm spices, toasted nuts, and bright citrus glazes released according to the bakery calendar.',
    craftDetail: 'Rotating seasonal release · Check availability',
    pairing: 'Fresh morning brew or gifting boxes',
    price: null,
    imageUrl: '/src/assets/images/product_seasonal_special.jpg',
    imageAlt: 'Golden spiced morning buns dusted with cinnamon sugar on stoneware plate',
    availability: 'limited',
    featured: false,
    sizes: ['Box of 3', 'Box of 6'],
    demoContent: true,
    sortOrder: 19,
  },

  // Weekend Specials
  {
    id: 'limited-edition-bakes',
    name: 'Dark Chocolate Babka',
    category: 'Weekend Specials',
    description:
      'Hand-braided dark chocolate babka and small-run loaves swirled with rich cocoa.',
    editorialNote:
      'Produced strictly in small numbered batches—confirm upcoming bake days directly on WhatsApp or Instagram.',
    craftDetail: 'Dark cocoa swirl · Braided enriched dough',
    pairing: 'Warm morning espresso or shared weekend table',
    price: null,
    imageUrl: '/src/assets/images/product_limited_babka.jpg',
    imageAlt: 'Braided dark chocolate babka loaf sliced to show rich cocoa swirls',
    availability: 'limited',
    featured: true,
    isFreshDrop: true,
    dropLabel: 'Weekend Drop',
    sizes: ['Whole Babka'],
    demoContent: true,
    sortOrder: 20,
  },
  {
    id: 'weekend-specials',
    name: 'Weekend Rustic Galette',
    category: 'Weekend Specials',
    description:
      'Rustic weekend galettes and chocolate-drizzled tarts crafted for slow Saturday and Sunday mornings.',
    editorialNote:
      'Caramelized folded pastry crust cradling roasted seasonal fillings with a delicate dark chocolate ribbon.',
    craftDetail: 'Weekend bake schedule · Pre-order ahead',
    pairing: 'Crème fraîche or afternoon espresso',
    price: null,
    imageUrl: '/src/assets/images/product_weekend_special.jpg',
    imageAlt: 'Rustic golden weekend galette with caramelized pastry and chocolate drizzle',
    availability: 'enquiry',
    featured: false,
    sizes: ['Whole Galette'],
    demoContent: true,
    sortOrder: 21,
  },
];

export interface CraftStep {
  number: string;
  figure: string;
  title: string;
  caption: string;
  image: string;
  imageAlt: string;
}

export const BAKING_STEPS: CraftStep[] = [
  {
    number: '01',
    figure: 'Fig. 01',
    title: 'Sourdough Starter',
    caption: 'A living wild-yeast culture fed daily with flour and water—the quiet heart behind every loaf.',
    image: '/src/assets/images/process_starter.jpg',
    imageAlt: 'Bubbling wild sourdough starter in a glass jar with wheat stalks',
  },
  {
    number: '02',
    figure: 'Fig. 02',
    title: 'Dough Preparation',
    caption: 'Measured flour, water, salt, and levain folded patiently by hand to build supple gluten structure.',
    image: '/src/assets/images/artisan_shaping_hands_1798000009799.jpg',
    imageAlt: 'Baker hands preparing naturally leavened dough on wooden table',
  },
  {
    number: '03',
    figure: 'Fig. 03',
    title: 'Fermentation',
    caption: 'Unhurried cold proofing in woven bannetons unlocks delicate aromatics and tender crumb.',
    image: '/src/assets/images/process_banneton.jpg',
    imageAlt: 'Woven rattan banneton proofing basket, bread lame, and bowl of flour',
  },
  {
    number: '04',
    figure: 'Fig. 04',
    title: 'Hand Shaping',
    caption: 'Every boule, baguette, ciabatta, and focaccia is tensioned by hand with quiet attention to feel.',
    image: '/src/assets/images/european_hearth_breads_1798000011595.jpg',
    imageAlt: 'Freshly shaped and baked baguettes, focaccia, and ciabatta on cream linen',
  },
  {
    number: '05',
    figure: 'Fig. 05',
    title: 'Chocolate & Cream',
    caption: 'Silky dark ganache, caramelized pastry glazes, and whipped vanilla cream finished just before service.',
    image: '/src/assets/images/showcase_ganache_pour.jpg',
    imageAlt: 'Glossy dark chocolate ganache poured over cocoa cake on cream stand',
  },
];

export interface GalleryPost {
  id: string;
  image: string;
  caption: string;
  alt: string;
}

export const INSTAGRAM_GALLERY: GalleryPost[] = [
  {
    id: 'ig-1',
    image: '/src/assets/images/hero_sourdough_loaf_1798000009223.jpg',
    caption: 'Morning light across the country boule.',
    alt: 'Sourdough boule loaf and sliced crumb on dark wood table',
  },
  {
    id: 'ig-2',
    image: '/src/assets/images/showcase_ganache_pour.jpg',
    caption: 'Glossy dark chocolate ganache pour.',
    alt: 'Silky chocolate ganache poured over a dark cake',
  },
  {
    id: 'ig-3',
    image: '/src/assets/images/product_focaccia.jpg',
    caption: 'Rosemary, olive oil, and flaky sea salt.',
    alt: 'Freshly baked golden rosemary focaccia',
  },
  {
    id: 'ig-4',
    image: '/src/assets/images/product_choc_croissant.jpg',
    caption: 'Pain au chocolat, laminated slowly.',
    alt: 'Flaky laminated chocolate croissant showing dark chocolate batons',
  },
  {
    id: 'ig-5',
    image: '/src/assets/images/product_truffle_cake.jpg',
    caption: 'Layers of dark truffle mousse & cocoa.',
    alt: 'Rich slice of dark chocolate truffle cake',
  },
  {
    id: 'ig-6',
    image: '/src/assets/images/product_limited_babka.jpg',
    caption: 'Weekend dark chocolate babka swirls.',
    alt: 'Braided dark chocolate babka loaf on stoneware',
  },
  {
    id: 'ig-7',
    image: '/src/assets/images/product_cheesecake.jpg',
    caption: 'Deeply toasted top, velvety heart.',
    alt: 'Caramelized Basque cheesecake slice on ceramic plate',
  },
  {
    id: 'ig-8',
    image: '/src/assets/images/product_pizza.jpg',
    caption: 'Blistered naturally leavened crust.',
    alt: 'Wood-fired sourdough pizza with basil and mozzarella',
  },
];

export const ANNOUNCEMENT_ITEMS = [
  'Naturally Leavened Sourdough & Artisan Patisserie',
  'Small-Batch Baking in Pondicherry',
  'Chocolate Ganache Cakes · Viennoiserie · Hearth Bread',
  'Order Enquiries via WhatsApp · +91 97905 75205',
  'Good Bread Takes Time',
];

export const CUSTOM_CAKE_OPTIONS = {
  cakeTypes: [
    'Chocolate Ganache Layer Cake',
    'Chocolate Truffle Celebration Cake',
    'Caramelized Basque Cheesecake',
    'Seasonal Fruit & Vanilla Cream Cake',
    'Custom Event Tiered Cake (Request)',
  ],
  flavours: [
    'Dark Chocolate',
    'Vanilla Bean',
    'Mocha Espresso (Request)',
    'Salted Caramel (Request)',
    'Seasonal Fruit Compote (Request)',
  ],
  sizes: [
    '500g Whole Cake',
    '1kg Whole Cake',
    '1.5kg Celebration Cake',
    '2kg+ Custom Event (Request)',
  ],
  layers: ['Single Layer', '2 Layers', '3 Layers (Request)'],
  frostings: [
    'Dark Chocolate Ganache',
    'Whipped Vanilla Cream',
    'Swiss Meringue Buttercream (Request)',
    'Semi-Naked Minimalist (Request)',
  ],
  chocolatePreferences: [
    'Bittersweet Dark (70% style request)',
    'Balanced Classic Dark',
    'Milk Chocolate (Request)',
    'No Chocolate',
  ],
  decorationStyles: [
    'Glossy Ganache Drip',
    'Minimalist Palette Texture',
    'Fresh Seasonal Fruit & Herbs (Request)',
    'Chocolate Curls & Shards',
    'Custom Reference Design (Request)',
  ],
};

export function buildWhatsAppLink(message: string): string {
  return `${BRAND.whatsappBaseUrl}?text=${encodeURIComponent(message)}`;
}

export function buildProductWhatsAppMessage(
  product: BakeryProduct,
  quantity = 1,
  size?: string,
  pickupDate?: string,
  notes?: string,
): string {
  return [
    'Hello OneZeroFour!',
    '',
    'I am interested in ordering:',
    '',
    `Product: ${product.name}`,
    size ? `Size / Option: ${size}` : null,
    `Quantity: ${quantity}`,
    pickupDate ? `Preferred pickup date: ${pickupDate}` : 'Preferred pickup date: [Please confirm]',
    notes?.trim() ? `Additional notes: ${notes.trim()}` : null,
    '',
    'Please let me know the availability and pricing.',
    '',
    'Thank you!',
  ]
    .filter((line) => line !== null)
    .join('\n');
}

export function buildCakeEnquiryWhatsAppMessage(input: {
  customerName: string;
  customerPhone: string;
  cakeType: string;
  flavour: string;
  size: string;
  layers: string;
  frosting: string;
  chocolatePreference: string;
  decorationStyle: string;
  customMessage: string;
  pickupDate: string;
  specialInstructions: string;
  hasReferenceImage?: boolean;
}): string {
  return [
    'Hello OneZeroFour!',
    '',
    'I would like to enquire about a custom cake (not a confirmed order):',
    '',
    `Name: ${input.customerName || 'Not provided'}`,
    `Phone: ${input.customerPhone || 'Not provided'}`,
    `Cake Type: ${input.cakeType}`,
    `Flavour: ${input.flavour}`,
    `Size: ${input.size}`,
    `Layers: ${input.layers}`,
    `Frosting: ${input.frosting}`,
    `Chocolate Preference: ${input.chocolatePreference}`,
    `Decoration Style: ${input.decorationStyle}`,
    input.customMessage ? `Message on Cake: ${input.customMessage}` : null,
    input.hasReferenceImage ? 'Reference image: Noted (will share image in chat)' : null,
    `Preferred Pickup Date: ${input.pickupDate || 'Flexible'}`,
    input.specialInstructions ? `Special Instructions: ${input.specialInstructions}` : null,
    '',
    'Please confirm feasibility, availability, and pricing. Thank you!',
  ]
    .filter((line) => line !== null)
    .join('\n');
}

export function formatINR(price: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(price);
}

export function formatPaiseINR(paise: number): string {
  return formatINR(paise / 100);
}
