export interface MenuItem {
  name: string;
  description: string;
  price: number;
}

export interface ComboDeal {
  tag: string;
  title: string;
  description: string;
  price: number;
  originalPrice: number;
}

export interface SweetItem {
  name: string;
  price: number;
}

export interface FavouriteCard {
  title: string;
  description: string;
  image: string;
  alt: string;
}

export const CAFE_INFO = {
  brandName: 'Cafe ETC',
  fullName: 'Cafe ETC (Eat Talk Cherish)',
  devanagariName: 'कैफे ईटीसी (ईट टॉक चेरिश)',
  tagline: 'Eat. Talk. Cherish.',
  dietary: '100% Pure Veg',
  cuisines: 'Mumbai Street Food · North Indian · Cafe Bites · Beverages',
  rating: 4.2,
  reviewCount: 294,
  costForTwo: 800,
  averagePerPerson: 400,
  address:
    'Unit No. G4, Meghal Service Industrial Estate (Purshottam Kheraj Industrial Estate), Devi Dayal Rd, near Mulund Fire Brigade Station, Mulund West, Mumbai, Maharashtra 400080',
  landmark: 'Located in Meghal Service Industrial Estate · Near Mulund Fire Station',
  plusCode: '5WGV+6C Mumbai',
  hours: 'Every day (Mon–Sun), 12:00 PM – 12:00 AM',
  phoneDisplay: '+91 85530 55055',
  phoneHref: 'tel:+918553055055',
  mapsUrl:
    'https://www.google.com/maps/place/Cafe+ETC+(Eat+Talk+Cherish)/@19.1755844,72.9435905,17z',
  swiggyDineoutUrl:
    'https://www.swiggy.com/restaurants/cafe-eat-talk-cherish-mulund-west-andheri-west-mumbai-630567/dineout',
  amenities: ['100% Pure Veg', 'Table Reservations', 'Parking Available', 'Swiggy Dineout (15% Off)'],
} as const;

export const MARQUEE_WORDS = [
  'Masala Maggi',
  'Vada Pav',
  'Pink Pasta',
  '100% Pure Veg',
  'Crinkle Fries',
  'Masala Chai',
  'Good Company',
];

export const REAL_ASSETS = {
  heroKettle: '/assets/real/hero-kettle.png',
  heroCup: '/assets/real/hero-cup.png',
  latteArtTopdown: '/assets/real/latte-art-topdown.jpg',
  roastedBeanTex: '/assets/real/roasted-bean-tex.jpg',
  masalaNoodleTex: '/assets/real/masala-noodle-tex.jpg',
  burgerPlate: '/assets/real/burger-plate.png',
  burgerBottomBun: '/assets/real/burger-bottom-bun.png',
  burgerPatty: '/assets/real/burger-patty.png',
  burgerCheese: '/assets/real/burger-cheese.png',
  burgerTomatoOnion: '/assets/real/burger-tomato-onion.png',
  burgerLettuce: '/assets/real/burger-lettuce.png',
  burgerSauce: '/assets/real/burger-sauce.png',
  burgerTopBun: '/assets/real/burger-top-bun.png',
  noodlesBowl: '/assets/real/noodles-bowl.png',
  noodlesBowlFront: '/assets/real/noodles-bowl-front.png',
  noodlesMaggi: '/assets/real/noodles-maggi.png',
  noodlesChopsticks: '/assets/real/noodles-chopsticks.png',
  maggiPlainMound: '/assets/real/maggi-plain-mound.png',
  maggiTwirl: '/assets/real/maggi-twirl.png',
  maggiClump: '/assets/real/maggi-clump.png',
  veggiePea1: '/assets/real/veggie-pea-1.png',
  veggiePea2: '/assets/real/veggie-pea-2.png',
  veggiePea3: '/assets/real/veggie-pea-3.png',
  veggieCarrot1: '/assets/real/veggie-carrot-1.png',
  veggieCarrot2: '/assets/real/veggie-carrot-2.png',
  veggieCarrot3: '/assets/real/veggie-carrot-3.png',
  spiceChilli1: '/assets/real/spice-chilli-1.png',
  spiceChilli2: '/assets/real/spice-chilli-2.png',
  spiceChilli3: '/assets/real/spice-chilli-3.png',
  spiceChilli4: '/assets/real/spice-chilli-4.png',
  coriander1: '/assets/real/coriander-1.png',
  coriander2: '/assets/real/coriander-2.png',
  coriander3: '/assets/real/coriander-3.png',
  coriander4: '/assets/real/coriander-4.png',
  favMaggi: '/assets/real/fav-maggi.png',
  favVadapav: '/assets/real/fav-vadapav.png',
  favPasta: '/assets/real/fav-pasta.png',
} as const;

export const BURGER_STEPS = [
  'Toasted brioche bun',
  'Flame-grilled veg patty',
  'Melted cheddar cheese',
  'Red onion and tomato',
  'Crisp iceberg lettuce',
  'House chipotle sauce',
  'Sesame top bun',
] as const;

export const NOODLE_STEPS = [
  'The bowl is ready',
  'Masala Maggi in',
  'Hot broth pours',
  'Spring onion and chilli',
  'Dig in',
] as const;

export const FAVOURITE_CARDS: FavouriteCard[] = [
  {
    title: 'Maggi',
    description: 'Steaming pure-veg Masala & Cheese Maggi, cooked your way.',
    image: REAL_ASSETS.favMaggi,
    alt: 'Bowl of hot cheesy Indian Masala Maggi noodles topped with coriander',
  },
  {
    title: 'Vada pav',
    description: "Mumbai's classic street bite, hot off the pan with garlic chutney.",
    image: REAL_ASSETS.favVadapav,
    alt: 'Authentic Mumbai Vada Pav with red garlic chutney and fried green chilli',
  },
  {
    title: 'Pasta',
    description: 'Creamy pink, white or arrabbiata pasta topped with olives and herbs.',
    image: REAL_ASSETS.favPasta,
    alt: 'Bowl of creamy pink sauce penne pasta with black olives and fresh basil',
  },
];

export const MENU_BOARD: Record<string, MenuItem[]> = {
  'Chai & Coffee': [
    { name: 'Masala Chai', description: 'Ginger, elaichi, brewed strong for Mulund evenings', price: 60 },
    { name: 'Thick Cold Coffee', description: 'Chilled, creamy, topped with cocoa dust', price: 150 },
    { name: 'Cappuccino', description: 'Rich espresso shot with velvety steamed milk', price: 130 },
    { name: 'Belgian Hot Chocolate', description: 'Dark, rich, comforting mug', price: 160 },
    { name: 'Lemon / Peach Iced Tea', description: 'Crisp, chilled refresher', price: 110 },
    { name: 'Classic Filter Coffee', description: 'Aromatic decoction, strong and frothy', price: 95 },
  ],
  'Maggi & Noodles': [
    { name: 'Classic Masala Maggi', description: 'The pure-veg Mulund comfort bowl', price: 90 },
    { name: 'Loaded Cheese Maggi', description: 'Gooey melted cheese over spiced Maggi', price: 130 },
    { name: 'Veg Schezwan Maggi', description: 'Fiery wok-tossed Schezwan twist', price: 120 },
    { name: 'Tandoori Paneer Maggi', description: 'Smoky tandoori spice with soft paneer cubes', price: 150 },
    { name: 'Veg Hakka Noodles', description: 'Wok-tossed veggies, soy and pepper', price: 170 },
    { name: 'Chilli Garlic Noodles', description: 'Bold roasted garlic and red chilli kick', price: 180 },
  ],
  'Burgers & Bites': [
    { name: 'Mumbai Vada Pav', description: 'Spiced batata vada, red garlic chutney & fried mirchi', price: 50 },
    { name: 'ETC Signature Veg Cheese Burger', description: 'Flame-grilled herb veg patty, melted cheddar & house sauce', price: 160 },
    { name: 'Corn & Cheese Grilled Sandwich', description: 'Golden panini-grilled with sweet corn, mint mayo & ketchup', price: 160 },
    { name: 'Crinkle Fries with 4 Dips', description: 'Crispy crinkle-cut fries served with cheesy, tandoori & Schezwan dips', price: 170 },
    { name: 'Loaded Cheese Nachos', description: 'Crispy nachos drenched in creamy cheese sauce, salsa, olives & coriander', price: 190 },
    { name: 'Cheesy Garlic Bread', description: 'Herb buttered, toasted till crisp and bubbly', price: 140 },
  ],
  'Pasta & Sides': [
    { name: 'Pink Sauce Penne Pasta', description: 'Velvety tomato-cream sauce, black olives & fresh basil', price: 220 },
    { name: 'Alfredo White Sauce Pasta', description: 'Creamy garlic-cheese sauce with bell peppers & olives', price: 210 },
    { name: 'Arrabbiata Red Sauce Pasta', description: 'Tangy slow-simmered tomato, chilli flakes & herbs', price: 200 },
    { name: 'Baked Mac & Cheese', description: 'Bubbling mozzarella crust over creamy macaroni', price: 240 },
  ],
};

export const COMBO_DEALS: ComboDeal[] = [
  {
    tag: 'MULUND CLASSIC',
    title: 'Chai & Vada Pav Break',
    description: 'Hot Mumbai vada pav with red garlic chutney and a steaming masala chai.',
    price: 99,
    originalPrice: 110,
  },
  {
    tag: 'FAN FAVOURITE',
    title: 'Maggi & Cold Coffee',
    description: 'Loaded Cheese Maggi cooked your way with a tall chilled thick cold coffee.',
    price: 249,
    originalPrice: 280,
  },
  {
    tag: 'FOR TWO',
    title: 'The Big ETC Hangout',
    description: 'Veg Cheese Burger, Crinkle Fries with 4 dips and two iced teas. Made for long talks.',
    price: 399,
    originalPrice: 460,
  },
];

export const SWEET_ENDINGS: SweetItem[] = [
  { name: 'Chocolate Waffle & Vanilla Ice Cream', price: 190 },
  { name: 'Warm Brownie & Ice Cream', price: 180 },
  { name: 'Oreo Thick Shake', price: 160 },
  { name: 'KitKat Crunch Shake', price: 170 },
];
