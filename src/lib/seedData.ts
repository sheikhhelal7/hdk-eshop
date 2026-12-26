import type {
  Banner,
  Category,
  Product,
  ProductColorOption,
  ProductReview,
} from '../types';

export const SEED_CATEGORIES: Omit<Category, 'id'>[] = [
  {
    name: 'ইয়ারবাডস ও হেডফোন',
    label: 'ইয়ারবাডস',
    bgColor: 'bg-amber-50',
    icon: 'fa-headphones',
    order: 1,
    active: true,
    enableColorOption: true,
    enableSizeOption: false,
  },
  {
    name: 'স্মার্টওয়াচ',
    label: 'স্মার্টওয়াচ',
    bgColor: 'bg-emerald-50',
    icon: 'fa-clock',
    order: 2,
    active: true,
    enableColorOption: true,
    enableSizeOption: true,
  },
  {
    name: 'চার্জার ও ক্যাবল',
    label: 'ফাস্ট চার্জার',
    bgColor: 'bg-yellow-50',
    icon: 'fa-bolt',
    order: 3,
    active: true,
    enableColorOption: true,
    enableSizeOption: true,
  },
  {
    name: 'পাওয়ার ব্যাংক',
    label: 'পাওয়ার ব্যাংক',
    bgColor: 'bg-teal-50',
    icon: 'fa-battery-full',
    order: 4,
    active: true,
    enableColorOption: true,
    enableSizeOption: false,
  },
  {
    name: 'মোবাইল কেস',
    label: 'মোবাইল কেস',
    bgColor: 'bg-blue-50',
    icon: 'fa-mobile-screen',
    order: 5,
    active: true,
    enableColorOption: true,
    enableSizeOption: false,
  },
  {
    name: 'গেমিং গ্যাজেট',
    label: 'গেমিং গ্যাজেট',
    bgColor: 'bg-rose-50',
    icon: 'fa-gamepad',
    order: 6,
    active: true,
    enableColorOption: true,
    enableSizeOption: false,
  },
  {
    name: 'ছেলেদের পোশাক',
    label: 'ছেলেদের',
    bgColor: 'bg-blue-50',
    icon: 'fa-shirt',
    order: 7,
    active: true,
    enableColorOption: true,
    enableSizeOption: true,
  },
  {
    name: 'মেয়েদের পোশাক',
    label: 'মেয়েদের',
    bgColor: 'bg-rose-50',
    icon: 'fa-dress-women',
    order: 8,
    active: true,
    enableColorOption: true,
    enableSizeOption: true,
  },
  {
    name: 'বাচ্চাদের পোশাক',
    label: 'বাচ্চাদের',
    bgColor: 'bg-amber-50',
    icon: 'fa-child',
    order: 9,
    active: true,
    enableColorOption: true,
    enableSizeOption: true,
  },
  {
    name: 'পাঞ্জাবি',
    label: 'পাঞ্জাবি',
    bgColor: 'bg-emerald-50',
    icon: 'fa-panjabi',
    order: 10,
    active: true,
    enableColorOption: true,
    enableSizeOption: true,
  },
];

export const SEED_BANNERS: Omit<Banner, 'id'>[] = [
  {
    type: 'main',
    title: 'প্রিমিয়াম TWS ইয়ারবাড ও স্মার্টওয়াচ — সেরা দামে',
    subtitle:
      'অরিজিনাল অডিও গ্যাজেট ও ফিটনেস ওয়াচে পেয়ে যান আকর্ষণীয় ছাড় ও দ্রুত হোম ডেলিভারি।',
    imageUrl:
      'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=1200&q=80',
  },
  {
    type: 'main',
    title: 'নতুন ফ্যাশন কালেকশন — পাঞ্জাবি, মেন, উইমেন ও কিডস',
    subtitle: 'প্রিমিয়াম কটন ও আরামদায়ক ডিজাইনে সাশ্রয়ী দামে অর্ডার করুন।',
    imageUrl:
      'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&q=80',
  },
  {
    type: 'main',
    title: 'অরিজিনাল ৬৫W GaN ফাস্ট চার্জার ও পাওয়ার ব্যাংক',
    subtitle: 'নিরাপদ ও সুপার-ফাস্ট চার্জিং সলিউশন এখন আপনার হাতের নাগালে।',
    imageUrl:
      'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=1200&q=80',
  },
  {
    type: 'side',
    title: 'গেমিং ও ফ্যাশন কম্বো — ২৫% ছাড়',
    subtitle: 'সীমিত সময়ের জন্য সেরা অফার!',
    imageUrl:
      'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=800&q=80',
  },
];

// Curated Unsplash image helper (fast, reliable CDN)
const img = (photoId: string, w = 800) =>
  `https://images.unsplash.com/photo-${photoId}?auto=format&fit=crop&w=${w}&q=80`;

const POOL_EARBUDS = [
  img('1606220588913-b3aacb4d2f46'),
  img('1590658268037-6bf12165a8df'),
  img('1505740420928-5e560c06d30e'),
  img('1484704849700-f032a568e944'),
  img('1546435770-a3e426bf472b'),
  img('1572569511254-d8f925fe2cbb'),
  img('1583394838336-acd977736f90'),
  img('1613040809024-b4ef7ba99bc3'),
];

const POOL_WATCH = [
  img('1579586337278-3befd40fd17a'),
  img('1523275335684-37898b6baf30'),
  img('1546868871-7041f2a55e12'),
  img('1508685096489-7aacd43bd3b1'),
  img('1551816230-ef5deaed4a26'),
  img('1434493789847-2f02dc6ca35d'),
  img('1617043786394-f977fa12eddf'),
];

const POOL_CHARGER = [
  img('1583863788434-e58a36330cf0'),
  img('1610945415295-d9bbf067e59c'),
  img('1586816879360-004f5b0c51e5'),
  img('1585338107529-13afc5f02586'),
  img('1609091839311-d5365f9ff1c5'),
];

const POOL_POWERBANK = [
  img('1609091839311-d5365f9ff1c5'),
  img('1583863788434-e58a36330cf0'),
  img('1586953208448-b95a79798f07'),
  img('1511707171634-5f897ff02aa9'),
  img('1610945415295-d9bbf067e59c'),
];

const POOL_CASE = [
  img('1601784551446-20c9e07cdbdb'),
  img('1511707171634-5f897ff02aa9'),
  img('1592899677977-9c10ca588bbd'),
  img('1565849904461-04a58ad377e0'),
  img('1580910051074-3eb694886505'),
];

const POOL_GAMING = [
  img('1592840496694-26d035b52b48'),
  img('1542751371-adc38448a05e'),
  img('1600080972464-8e5f35f63d08'),
  img('1612287230202-1ff1d85d1bdf'),
  img('1593305841991-05c297ba4575'),
  img('1587202372775-e229f172b9d7'),
];

const POOL_MEN = [
  img('1521572163474-6864f9cf17ab'),
  img('1596755094514-f87e34085b2c'),
  img('1602810318383-e386cc2a3ccf'),
  img('1576566588028-4147f3842f27'),
  img('1556821840-3a63f95609a7'),
  img('1542272604-787c3835535d'),
  img('1598033129183-c4f50c736f10'),
  img('1618354691373-d851c5c3a990'),
];

const POOL_WOMEN = [
  img('1515372039744-b8f02a3ae446'),
  img('1496747611176-843222e1e57c'),
  img('1572804013309-59a88b7e92f1'),
  img('1539008835657-9e8e9680c956'),
  img('1566174053879-31528523f8ae'),
  img('1595777457583-95e059d581b8'),
  img('1583744946564-b52ac1c389c8'),
];

const POOL_KIDS = [
  img('1519238263530-99bdd11df2ea'),
  img('1503919545889-aef636e10ad4'),
  img('1522771930-78848d9293e8'),
  img('1519457431-44ccd64a579b'),
  img('1622290291468-a28f7a7dc6a8'),
  img('1471286174890-9c112ffca5b4'),
];

const POOL_PANJABI = [
  img('1593030761757-71fae45fa0e7'),
  img('1610030469983-98e550d6193c'),
  img('1583391733956-6c78276477e2'),
  img('1596755094514-f87e34085b2c'),
  img('1602810318383-e386cc2a3ccf'),
  img('1598033129183-c4f50c736f10'),
];

interface RawProductSpec {
  name: string;
  price: number;
  oldPrice: number;
  stock: number;
  description: string;
  youtubeUrl?: string;
  sizes?: string[];
  colors: Array<{ name: string; hex: string }>;
}

function makeGallery(pool: string[], startIndex: number): [string, string[]] {
  const len = pool.length;
  const primary = pool[startIndex % len];
  const extra1 = pool[(startIndex + 1) % len];
  const extra2 = pool[(startIndex + 2) % len];
  const extras = [extra1, extra2].filter((u) => u !== primary);
  return [primary, extras];
}

function buildCategoryProducts(
  category: string,
  slugPrefix: string,
  pool: string[],
  specs: RawProductSpec[],
): Product[] {
  return specs.map((spec, idx) => {
    const [imageUrl, imageUrls] = makeGallery(pool, idx);
    const colors: ProductColorOption[] = spec.colors.map((c, cIdx) => ({
      name: c.name,
      hex: c.hex,
      imageUrl: pool[(idx + cIdx) % pool.length],
    }));
    const daysAgo = (idx * 3 + 1) * 86400000;
    return {
      id: `dummy-${slugPrefix}-${idx + 1}`,
      name: spec.name,
      category,
      price: spec.price,
      oldPrice: spec.oldPrice,
      stock: spec.stock,
      description: spec.description,
      imageUrl,
      imageUrls,
      youtubeUrl: spec.youtubeUrl ?? '',
      colors,
      sizes: spec.sizes ?? [],
      createdAt: new Date(Date.now() - daysAgo).toISOString(),
    };
  });
}

const EARBUDS_PRODUCTS = buildCategoryProducts('ইয়ারবাডস ও হেডফোন', 'ear', POOL_EARBUDS, [
  {
    name: 'Oraimo FreePods 4 ANC TWS Earbuds',
    price: 2650,
    oldPrice: 3200,
    stock: 20,
    description: 'অ্যাক্টিভ নয়েজ ক্যান্সেলেশন (ANC), ৩৫.৫ ঘণ্টা প্লেব্যাক, ৪টি মাইক ক্লিয়ার কল এবং সুপার বাস কোয়ালিটি।',
    youtubeUrl: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
    colors: [
      { name: 'ম্যাট ব্ল্যাক', hex: '#18181B' },
      { name: 'পার্ল হোয়াইট', hex: '#F4F4F5' },
      { name: 'এমারেল্ড গ্রিন', hex: '#0F422D' },
    ],
  },
  {
    name: 'Baseus Bowie WM02 Compact Earbuds',
    price: 1590,
    oldPrice: 1990,
    stock: 25,
    description: 'হালকা ওজন, ব্লুটুথ ৫.৩ লো-লেটেন্সি গেমিং মোড এবং ২৫ ঘণ্টা ব্যাটারি ব্যাকআপ।',
    colors: [
      { name: 'ব্ল্যাক', hex: '#111827' },
      { name: 'ল্যাভেন্ডার', hex: '#A78BFA' },
      { name: 'হোয়াইট', hex: '#F9FAFB' },
    ],
  },
  {
    name: 'JBL Tune 510BT Wireless Headphone',
    price: 4290,
    oldPrice: 4990,
    stock: 12,
    description: 'JBL Pure Bass সাউন্ড, ৪০ ঘণ্টা প্লেব্যাক ও ৫ মিনিট চার্জে ২ ঘণ্টা ব্যাকআপ।',
    colors: [
      { name: 'ব্ল্যাক', hex: '#18181B' },
      { name: 'রয়্যাল ব্লু', hex: '#1D4ED8' },
      { name: 'রোজ গোল্ড', hex: '#E11D48' },
    ],
  },
  {
    name: 'SoundPEATS Air4 Pro ANC Earbuds',
    price: 3890,
    oldPrice: 4600,
    stock: 14,
    description: 'Snapdragon Sound, অ্যাডাপ্টিভ ANC এবং মাল্টিপয়েন্ট কানেকশন সাপোর্ট।',
    colors: [
      { name: 'ব্ল্যাক', hex: '#0F172A' },
      { name: 'বেইজ', hex: '#D6D3D1' },
    ],
  },
  {
    name: 'Lenovo LP40 Pro Dual Driver TWS',
    price: 890,
    oldPrice: 1250,
    stock: 40,
    description: 'সাশ্রয়ী দামে ক্রিস্টাল ক্লিয়ার মিউজিক, টাচ কন্ট্রোল ও ফাস্ট চার্জিং কেস।',
    colors: [
      { name: 'হোয়াইট', hex: '#FFFFFF' },
      { name: 'ব্ল্যাক', hex: '#171717' },
      { name: 'মিন্ট গ্রিন', hex: '#6EE7B7' },
    ],
  },
  {
    name: 'Sony WH-CH520 On-Ear Bluetooth Headphone',
    price: 5490,
    oldPrice: 6200,
    stock: 9,
    description: '৫০ ঘণ্টা ব্যাটারি লাইফ, DSEE সাউন্ড আপস্কেলিং ও হালকা কমফোর্টেবল ডিজাইন।',
    colors: [
      { name: 'ব্ল্যাক', hex: '#18181B' },
      { name: 'ক্রিম', hex: '#E7E5E4' },
      { name: 'নেভি ব্লু', hex: '#1E3A8A' },
    ],
  },
  {
    name: 'OnePlus Bullets Wireless Z2 Neckband',
    price: 2190,
    oldPrice: 2650,
    stock: 18,
    description: '১০ মিনিট চার্জে ২০ ঘণ্টা মিউজিক, IP55 ওয়াটার রেজিস্ট্যান্ট এবং ১২.৪mm বাস ড্রাইভার।',
    colors: [
      { name: 'ম্যাজিকো ব্ল্যাক', hex: '#111827' },
      { name: 'বিম ব্লু', hex: '#2563EB' },
    ],
  },
  {
    name: 'Portable RGB Mini Bluetooth Speaker',
    price: 950,
    oldPrice: 1290,
    stock: 30,
    description: 'পাওয়ারফুল ডিপ বাস, RGB অ্যাম্বিয়েন্ট লাইট ও দীর্ঘ ব্যাটারি ব্যাকআপসহ পোর্টেবল স্পিকার।',
    colors: [
      { name: 'চারকোল', hex: '#27272A' },
      { name: 'অরেঞ্জ', hex: '#EA580C' },
      { name: 'টিল', hex: '#0F766E' },
    ],
  },
]);

const WATCH_PRODUCTS = buildCategoryProducts('স্মার্টওয়াচ', 'watch', POOL_WATCH, [
  {
    name: 'Ultra 9 Pro Bluetooth Calling Smart Watch',
    price: 1890,
    oldPrice: 2450,
    stock: 18,
    description: '২.০৯" HD AMOLED ডিসপ্লে, ব্লুটুথ কলিং, হার্ট রেট, SpO2 ও ১০০+ স্পোর্টস মোড।',
    sizes: ['44mm', '49mm'],
    colors: [
      { name: 'অরেঞ্জ ওশেন', hex: '#EA580C' },
      { name: 'ব্ল্যাক', hex: '#18181B' },
      { name: 'সিলভার', hex: '#CBD5E1' },
    ],
  },
  {
    name: 'Amazfit Bip 5 GPS Smart Watch',
    price: 5990,
    oldPrice: 6800,
    stock: 10,
    description: 'বিল্ট-ইন GPS, বড় ১.৯১" ডিসপ্লে, ১০ দিন ব্যাটারি ও ১২০+ স্পোর্টস মোড।',
    sizes: ['44mm', '46mm'],
    colors: [
      { name: 'সফট ব্ল্যাক', hex: '#1F2937' },
      { name: 'ক্রিম হোয়াইট', hex: '#F5F5F4' },
    ],
  },
  {
    name: 'Haylou Watch 2 Pro Calling Edition',
    price: 2590,
    oldPrice: 3100,
    stock: 15,
    description: 'IP68 ওয়াটারপ্রুফ, মেটালিক ফ্রেম এবং স্মুথ স্লিপ ও ফিটনেস ট্র্যাকিং।',
    sizes: ['42mm', '45mm'],
    colors: [
      { name: 'ব্ল্যাক', hex: '#111827' },
      { name: 'সিলভার', hex: '#D1D5DB' },
    ],
  },
  {
    name: 'Kieslect Kr2 Luxury AMOLED Smart Watch',
    price: 4990,
    oldPrice: 5790,
    stock: 11,
    description: 'ডুয়াল-কোর প্রসেসর, ৬০ FPS AMOLED স্ক্রিন এবং প্রিমিয়াম ম্যাগনেটিক স্ট্র্যাপ।',
    sizes: ['44mm', '46mm'],
    colors: [
      { name: 'সিলভার মেটাল', hex: '#94A3B8' },
      { name: 'মিডনাইট ব্ল্যাক', hex: '#0F172A' },
    ],
  },
  {
    name: 'Redmi Watch 3 Active Bluetooth Watch',
    price: 3690,
    oldPrice: 4290,
    stock: 16,
    description: '১.৮৩" LCD বড় ডিসপ্লে, ৫ATM ওয়াটার রেজিস্ট্যান্স ও ১২ দিন ব্যাটারি লাইফ।',
    sizes: ['42mm', '46mm'],
    colors: [
      { name: 'চারকোল ব্ল্যাক', hex: '#1E293B' },
      { name: 'গ্রে', hex: '#9CA3AF' },
    ],
  },
  {
    name: 'Colmi P71 Voice Calling Fitness Watch',
    price: 1450,
    oldPrice: 1890,
    stock: 28,
    description: 'হালকা ও আরামদায়ক ডিজাইন, কাস্টম ওয়াচফেস এবং বাংলা নোটিফিকেশন সাপোর্ট।',
    sizes: ['42mm', '44mm'],
    colors: [
      { name: 'ব্ল্যাক', hex: '#111827' },
      { name: 'গোল্ড', hex: '#D97706' },
      { name: 'রোজ পিংক', hex: '#F472B6' },
    ],
  },
  {
    name: 'HW9 Mini Compact Smart Watch',
    price: 1750,
    oldPrice: 2250,
    stock: 19,
    description: 'ছোট ও স্লিম ডায়াল, মেয়েদের ও স্টাইলিশ ইউজারদের জন্য পারফেক্ট ফিটনেস ওয়াচ।',
    sizes: ['40mm', '42mm'],
    colors: [
      { name: 'স্টারলাইট', hex: '#E7E5E4' },
      { name: 'রোজ গোল্ড', hex: '#FB7185' },
      { name: 'ব্ল্যাক', hex: '#18181B' },
    ],
  },
]);

const CHARGER_PRODUCTS = buildCategoryProducts('চার্জার ও ক্যাবল', 'chg', POOL_CHARGER, [
  {
    name: 'Anker 65W GaN II Fast Charger',
    price: 3490,
    oldPrice: 4100,
    stock: 16,
    description: 'এক সাথে ল্যাপটপ, ট্যাব ও ফোন সুপার-ফাস্ট চার্জ করার কমপ্যাক্ট GaN চার্জার।',
    sizes: ['UK Pin', 'US Pin'],
    colors: [
      { name: 'ম্যাট ব্ল্যাক', hex: '#18181B' },
      { name: 'হোয়াইট', hex: '#F8FAFC' },
    ],
  },
  {
    name: 'Baseus 30W Super Si PD Adapter',
    price: 1190,
    oldPrice: 1490,
    stock: 30,
    description: 'আইফোন ১৪/১৫/১৬ ও স্যামসাং ফাস্ট চার্জিংয়ের জন্য নিরাপদ ৩০W টাইপ-সি অ্যাডাপ্টার।',
    sizes: ['UK Pin', 'EU Pin'],
    colors: [
      { name: 'হোয়াইট', hex: '#FFFFFF' },
      { name: 'ব্ল্যাক', hex: '#111827' },
    ],
  },
  {
    name: 'UGREEN 100W Braided Type-C to Type-C Cable',
    price: 590,
    oldPrice: 790,
    stock: 45,
    description: 'মজবুত নাইলন ব্রেইডেড ১০০W পিডি চার্জিং ও হাই-স্পিড ডাটা ট্রান্সফার ক্যাবল।',
    sizes: ['1m', '1.5m', '2m'],
    colors: [
      { name: 'স্পেস গ্রে', hex: '#475569' },
      { name: 'ব্ল্যাক', hex: '#0F172A' },
    ],
  },
  {
    name: 'Samsung 45W Super Fast Charger (Cable সহ)',
    price: 1490,
    oldPrice: 1950,
    stock: 22,
    description: 'S23/S24 Ultra ও ট্যাবলেটের জন্য সুপার ফাস্ট চার্জিং ২.০ সাপোর্টেড অ্যাডাপ্টার।',
    sizes: ['3-Pin UK'],
    colors: [
      { name: 'ব্ল্যাক', hex: '#18181B' },
      { name: 'হোয়াইট', hex: '#F1F5F9' },
    ],
  },
  {
    name: '3-in-1 Foldable Magnetic Wireless Charger',
    price: 2490,
    oldPrice: 3100,
    stock: 14,
    description: 'ফোন, স্মার্টওয়াচ ও ইয়ারবাড একসাথে চার্জ করার ফোল্ডেবল ট্রাভেল স্টেশন।',
    sizes: ['Standard'],
    colors: [
      { name: 'ব্ল্যাক', hex: '#111827' },
      { name: 'হোয়াইট', hex: '#F8FAFC' },
    ],
  },
  {
    name: 'Joyroom 20W MFi Lightning Cable',
    price: 490,
    oldPrice: 650,
    stock: 38,
    description: 'আইফোনের জন্য টেকসই ২০W ফাস্ট চার্জিং ও ব্যাটারি সেফটি চিপযুক্ত ক্যাবল।',
    sizes: ['1m', '2m'],
    colors: [
      { name: 'হোয়াইট', hex: '#FFFFFF' },
      { name: 'ব্ল্যাক', hex: '#1F2937' },
    ],
  },
  {
    name: 'Baseus 60W 3-in-1 Multi Charging Cable',
    price: 650,
    oldPrice: 850,
    stock: 34,
    description: 'Type-C, Lightning ও Micro USB — এক ক্যাবলেই সব ডিভাইস চার্জ করুন।',
    sizes: ['1.2m'],
    colors: [
      { name: 'ব্ল্যাক', hex: '#18181B' },
      { name: 'রেড', hex: '#DC2626' },
      { name: 'ব্লু', hex: '#2563EB' },
    ],
  },
]);

const POWERBANK_PRODUCTS = buildCategoryProducts('পাওয়ার ব্যাংক', 'pb', POOL_POWERBANK, [
  {
    name: 'Baseus 20000mAh 22.5W LED Power Bank',
    price: 2290,
    oldPrice: 2790,
    stock: 20,
    description: 'ডিজিটাল LED পার্সেন্টেজ ডিসপ্লে ও ২২.৫W টু-ওয়ে ফাস্ট চার্জিং।',
    colors: [
      { name: 'ব্ল্যাক', hex: '#111827' },
      { name: 'হোয়াইট', hex: '#F8FAFC' },
    ],
  },
  {
    name: 'Xiaomi Redmi 20000mAh 18W Power Bank',
    price: 1890,
    oldPrice: 2350,
    stock: 25,
    description: 'ডুয়াল USB আউটপুট, ওভারচার্জ প্রোটেকশন এবং নির্ভরযোগ্য লিথিয়াম পলিমার সেল।',
    colors: [
      { name: 'ম্যাট ব্ল্যাক', hex: '#18181B' },
      { name: 'স্নো হোয়াইট', hex: '#F4F4F5' },
    ],
  },
  {
    name: 'Anker MagGo 10000mAh Magnetic Power Bank',
    price: 3990,
    oldPrice: 4700,
    stock: 10,
    description: 'আইফোনের পেছনে সরাসরি ম্যাগনেটিক চার্জিং ও ফোল্ডেবল কিকস্ট্যান্ড।',
    colors: [
      { name: 'ব্ল্যাক', hex: '#0F172A' },
      { name: 'পার্পল', hex: '#7C3AED' },
      { name: 'মিন্ট', hex: '#10B981' },
    ],
  },
  {
    name: 'Oraimo Traveler 4 10000mAh Slim',
    price: 1290,
    oldPrice: 1590,
    stock: 30,
    description: 'পকেটে বহনযোগ্য স্লিম ডিজাইন ও ফ্ল্যাশলাইটসহ ডেইলি ব্যাকআপ পাওয়ার ব্যাংক।',
    colors: [
      { name: 'ব্ল্যাক', hex: '#18181B' },
      { name: 'গ্রিন', hex: '#0F422D' },
    ],
  },
  {
    name: 'Baseus Blade 100W Laptop Power Bank',
    price: 5490,
    oldPrice: 6500,
    stock: 8,
    description: 'ম্যাকবুক, ল্যাপটপ ও ফোন চার্জ করার জন্য আল্ট্রা-থিন ১০০W PD পাওয়ার ব্যাংক।',
    colors: [{ name: 'অবসিডিয়ান ব্ল্যাক', hex: '#09090B' }],
  },
  {
    name: 'Joyroom 30000mAh 65W Outdoor Power Bank',
    price: 3690,
    oldPrice: 4400,
    stock: 12,
    description: 'ভ্রমণ ও দীর্ঘ লোডশেডিংয়ের জন্য বিশাল ৩০,০০০mAh ক্যাপাসিটি।',
    colors: [
      { name: 'ব্ল্যাক', hex: '#18181B' },
      { name: 'নেভি', hex: '#1E3A8A' },
    ],
  },
  {
    name: 'Mini 5000mAh Capsule Plug-in Power Bank',
    price: 890,
    oldPrice: 1190,
    stock: 35,
    description: 'কোনো ক্যাবল ছাড়াই সরাসরি ফোনে লাগিয়ে ইমার্জেন্সি চার্জ দেওয়ার মিনি ক্যাপসুল।',
    colors: [
      { name: 'পিংক', hex: '#EC4899' },
      { name: 'হোয়াইট', hex: '#FFFFFF' },
      { name: 'ব্ল্যাক', hex: '#111827' },
    ],
  },
]);

const CASE_PRODUCTS = buildCategoryProducts('মোবাইল কেস', 'case', POOL_CASE, [
  {
    name: 'MagSafe Clear Shockproof iPhone Case',
    price: 490,
    oldPrice: 690,
    stock: 50,
    description: 'হলুদ না হওয়া ক্রিস্টাল ক্লিয়ার অ্যান্টি-শক ম্যাগসেফ কেস ও ক্যামেরা প্রোটেকশন।',
    colors: [
      { name: 'ক্রিস্টাল ক্লিয়ার', hex: '#E2E8F0' },
      { name: 'স্মোক ব্ল্যাক', hex: '#334155' },
    ],
  },
  {
    name: 'Silicone Liquid Soft Touch Back Cover',
    price: 350,
    oldPrice: 500,
    stock: 60,
    description: 'মাইক্রোফাইবার লাইনিংসহ প্রিমিয়াম সফট সিলিকন কেস — ফোনে দাগ পড়বে না।',
    colors: [
      { name: 'ফরেস্ট গ্রিন', hex: '#0F422D' },
      { name: 'ব্ল্যাক', hex: '#18181B' },
      { name: 'অ্যাম্বার', hex: '#F59E0B' },
      { name: 'মেরুন', hex: '#881337' },
    ],
  },
  {
    name: 'Matte Translucent Camera Guard Case',
    price: 420,
    oldPrice: 600,
    stock: 42,
    description: 'ফিঙ্গারপ্রিন্ট রেজিস্ট্যান্ট ম্যাট ফিনিশ ও উঁচু ক্যামেরা রিং প্রোটেকশন।',
    colors: [
      { name: 'ব্ল্যাক', hex: '#111827' },
      { name: 'ডিপ ব্লু', hex: '#1E3A8A' },
      { name: 'অলিভ', hex: '#3F6212' },
    ],
  },
  {
    name: 'Armor Kickstand Rugged Protection Cover',
    price: 550,
    oldPrice: 750,
    stock: 28,
    description: 'মিলিটারি গ্রেড ড্রপ প্রোটেকশন ও ভিডিও দেখার জন্য বিল্ট-ইন কিকস্ট্যান্ড।',
    colors: [
      { name: 'আর্মি গ্রিন', hex: '#365314' },
      { name: 'ব্ল্যাক', hex: '#18181B' },
    ],
  },
  {
    name: 'Leather Finish Luxury MagSafe Case',
    price: 790,
    oldPrice: 1090,
    stock: 24,
    description: 'অফিসিয়াল ও ক্লাসি লুকের জন্য সফট PU লেদার টেক্সচার্ড ম্যাগসেফ কভার।',
    colors: [
      { name: 'ট্যান ব্রাউন', hex: '#92400E' },
      { name: 'ক্লাসিক ব্ল্যাক', hex: '#18181B' },
      { name: 'বারগান্ডি', hex: '#7F1D1D' },
    ],
  },
  {
    name: '9D Full Glue Tempered Glass Protector',
    price: 199,
    oldPrice: 350,
    stock: 80,
    description: 'স্ক্র্যাচ ও ইমপ্যাক্ট প্রোটেকশনসহ এজ-টু-এজ ক্লিয়ার টেম্পার্ড গ্লাস।',
    colors: [{ name: 'ব্ল্যাক বর্ডার', hex: '#0F172A' }],
  },
  {
    name: 'Sapphire Camera Lens Ring Protector',
    price: 290,
    oldPrice: 450,
    stock: 48,
    description: 'ক্যামেরার লেন্স স্ক্র্যাচমুক্ত রাখতে মেটাল রিং ও HD ক্লিয়ার গ্লাস প্রোটেক্টর।',
    colors: [
      { name: 'টাইটানিয়াম', hex: '#94A3B8' },
      { name: 'ব্ল্যাক', hex: '#18181B' },
      { name: 'গোল্ড', hex: '#F59E0B' },
    ],
  },
]);

const GAMING_PRODUCTS = buildCategoryProducts('গেমিং গ্যাজেট', 'game', POOL_GAMING, [
  {
    name: 'Memo DL05 Semiconductor Phone Cooler',
    price: 890,
    oldPrice: 1190,
    stock: 25,
    description: 'টেম্পারেচার ডিসপ্লে ও RGB ফ্যানসহ গেমিংয়ে ফোন ঠান্ডা রাখার সেরা কুলার।',
    colors: [
      { name: 'ব্ল্যাক RGB', hex: '#111827' },
      { name: 'সিলভার', hex: '#CBD5E1' },
    ],
  },
  {
    name: 'PUBG/FreeFire Metal Trigger (1 Pair)',
    price: 290,
    oldPrice: 450,
    stock: 55,
    description: '৪-ফিঙ্গার স্মুথ ফায়ারিং ও হাই-সেনসিটিভিটি মেটাল গেমিং ট্রিগার।',
    colors: [
      { name: 'ব্ল্যাক', hex: '#18181B' },
      { name: 'রেড', hex: '#DC2626' },
    ],
  },
  {
    name: 'Anti-Sweat Pro Gaming Finger Sleeves (4 Pcs)',
    price: 150,
    oldPrice: 250,
    stock: 90,
    description: 'ঘাম প্রতিরোধী আল্ট্রা-থিন সিলভার ফাইবার ফিঙ্গার স্লিভস — ল্যাগ ফ্রি টাচ।',
    colors: [
      { name: 'ব্ল্যাক ইয়েলো', hex: '#EAB308' },
      { name: 'ব্ল্যাক ব্লু', hex: '#3B82F6' },
    ],
  },
  {
    name: 'RGB Mechanical Gaming Keyboard (60%)',
    price: 2490,
    oldPrice: 3100,
    stock: 14,
    description: 'কমপ্যাক্ট ব্লু-সুইচ মেকানিক্যাল কিবোর্ড ও ১৮টি RGB লাইটিং মোড।',
    colors: [
      { name: 'ব্ল্যাক', hex: '#0F172A' },
      { name: 'হোয়াইট', hex: '#F8FAFC' },
    ],
  },
  {
    name: 'Lightweight Honeycomb Gaming Mouse',
    price: 1190,
    oldPrice: 1550,
    stock: 22,
    description: '১২৮০০ DPI সেন্সর, আল্ট্রা-লাইট বডি ও প্রোগ্রামেবল বাটন।',
    colors: [
      { name: 'ম্যাট ব্ল্যাক', hex: '#18181B' },
      { name: 'হোয়াইট', hex: '#FFFFFF' },
    ],
  },
  {
    name: 'Type-C Wireless Gaming Controller',
    price: 2890,
    oldPrice: 3490,
    stock: 11,
    description: 'Android ও iOS সাপোর্টেড এরগোনমিক গেমপ্যাড ও ডুয়াল ভাইব্রেশন মোটর।',
    colors: [
      { name: 'ব্ল্যাক রেড', hex: '#DC2626' },
      { name: 'হোয়াইট', hex: '#F4F4F5' },
    ],
  },
  {
    name: '7.1 Surround Sound RGB Gaming Headset',
    price: 1990,
    oldPrice: 2590,
    stock: 17,
    description: 'নয়েজ-ক্যান্সেলিং মাইক্রোফোন ও সফট মেমোরি ফোম ইয়ারকাপসহ গেমিং হেডসেট।',
    colors: [
      { name: 'ব্ল্যাক', hex: '#111827' },
      { name: 'পিংক', hex: '#EC4899' },
    ],
  },
]);

const MEN_PRODUCTS = buildCategoryProducts('ছেলেদের পোশাক', 'men', POOL_MEN, [
  {
    name: 'প্রিমিয়াম কটন সলিড পোলো শার্ট',
    price: 690,
    oldPrice: 950,
    stock: 35,
    description: '১০০% ব্রিদেবল পিকে কটন কাপড়ে তৈরি আরামদায়ক ও কালার-গ্যারান্টিড পোলো শার্ট।',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: [
      { name: 'ফরেস্ট গ্রিন', hex: '#0F422D' },
      { name: 'নেভি ব্লু', hex: '#1E3A8A' },
      { name: 'কালো', hex: '#18181B' },
      { name: 'মেরুন', hex: '#881337' },
    ],
  },
  {
    name: 'ক্লাসিক অক্সফোর্ড ফরমাল শার্ট',
    price: 1190,
    oldPrice: 1550,
    stock: 25,
    description: 'অফিস ও পার্টির জন্য পারফেক্ট স্লিম-ফিট অক্সফোর্ড কটন শার্ট।',
    sizes: ['M', 'L', 'XL', 'XXL'],
    colors: [
      { name: 'সাদা', hex: '#F8FAFC' },
      { name: 'আকাশি', hex: '#38BDF8' },
      { name: 'নেভি', hex: '#1E293B' },
    ],
  },
  {
    name: 'ক্যাজুয়াল ড্রপ-শোল্ডার ওভারসাইজ টি-শার্ট',
    price: 550,
    oldPrice: 750,
    stock: 48,
    description: '২২০ GSM হেভিওয়েট কটন ড্রপ-শোল্ডার টি-শার্ট — ট্রেন্ডি ও আরামদায়ক।',
    sizes: ['M', 'L', 'XL', 'XXL'],
    colors: [
      { name: 'চারকোল', hex: '#27272A' },
      { name: 'বেইজ', hex: '#D6D3D1' },
      { name: 'অলিভ', hex: '#3F6212' },
    ],
  },
  {
    name: 'স্ট্রেচ স্লিম ফিট ডেনিম জিন্স',
    price: 1490,
    oldPrice: 1890,
    stock: 30,
    description: 'সফট স্ট্রেচেবল ডেনিম ফেব্রিক ও টেকসই স্টিচিংসহ আধুনিক কাট জিন্স।',
    sizes: ['30', '32', '34', '36'],
    colors: [
      { name: 'ডিপ ব্লু', hex: '#1E3A8A' },
      { name: 'ব্ল্যাক', hex: '#111827' },
      { name: 'লাইট ওয়াশ', hex: '#64748B' },
    ],
  },
  {
    name: 'প্রিমিয়াম কটন চেক শার্ট',
    price: 990,
    oldPrice: 1350,
    stock: 28,
    description: 'দৈনন্দিন ও ভ্রমণের জন্য নরম সুতি কাপড়ের স্টাইলিশ চেক শার্ট।',
    sizes: ['M', 'L', 'XL'],
    colors: [
      { name: 'রেড চেক', hex: '#B91C1C' },
      { name: 'গ্রিন চেক', hex: '#166534' },
    ],
  },
  {
    name: 'হেভি কটন জিপ-আপ হুডি',
    price: 1290,
    oldPrice: 1690,
    stock: 22,
    description: 'শীতের জন্য উষ্ণ ৩২০ GSM ফ্লিস লাইনিংসহ প্রিমিয়াম হুডি।',
    sizes: ['M', 'L', 'XL', 'XXL'],
    colors: [
      { name: 'ব্ল্যাক', hex: '#18181B' },
      { name: 'হিদার গ্রে', hex: '#94A3B8' },
      { name: 'অ্যাম্বার', hex: '#D97706' },
    ],
  },
  {
    name: 'কমফোর্ট গ্যাবার্ডিন চিনো প্যান্ট',
    price: 1150,
    oldPrice: 1490,
    stock: 26,
    description: 'অফিস ও ক্যাজুয়াল ব্যবহারের জন্য স্ট্রেচ টুইল গ্যাবার্ডিন প্যান্ট।',
    sizes: ['30', '32', '34', '36'],
    colors: [
      { name: 'খাকি', hex: '#A16207' },
      { name: 'নেভি', hex: '#1E3A8A' },
      { name: 'ব্ল্যাক', hex: '#18181B' },
    ],
  },
  {
    name: 'মিনিমালিস্ট লিনেন ক্যাজুয়াল শার্ট',
    price: 1350,
    oldPrice: 1750,
    stock: 19,
    description: 'গরমে সুপার আরামদায়ক ১০০% সফট লিনেন হাফ-কলার শার্ট।',
    sizes: ['M', 'L', 'XL'],
    colors: [
      { name: 'অফ হোয়াইট', hex: '#F5F5F4' },
      { name: 'সেজ গ্রিন', hex: '#4D7C0F' },
      { name: 'স্যান্ড', hex: '#D6D3D1' },
    ],
  },
]);

const WOMEN_PRODUCTS = buildCategoryProducts('মেয়েদের পোশাক', 'women', POOL_WOMEN, [
  {
    name: 'প্রিমিয়াম কটন ফ্লোরাল কুর্তি',
    price: 1190,
    oldPrice: 1590,
    stock: 28,
    description: 'হালকা ও আরামদায়ক পিওর কটন কাপড়ে আকর্ষণীয় ফ্লোরাল প্রিন্ট কুর্তি।',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: [
      { name: 'রোজ পিংক', hex: '#DB2777' },
      { name: 'মিন্ট গ্রিন', hex: '#10B981' },
      { name: 'ল্যাভেন্ডার', hex: '#8B5CF6' },
    ],
  },
  {
    name: 'এক্সক্লুসিভ ৩-পিস সালোয়ার কামিজ সেট',
    price: 2290,
    oldPrice: 2890,
    stock: 18,
    description: 'এমব্রয়ডারি কাজের জামা, আরামদায়ক সালোয়ার ও ম্যাচিং শিফন ওড়না।',
    sizes: ['M', 'L', 'XL', 'XXL'],
    colors: [
      { name: 'মেরুন', hex: '#881337' },
      { name: 'এমারেল্ড', hex: '#065F46' },
      { name: 'গোল্ডেন', hex: '#D97706' },
    ],
  },
  {
    name: 'সফট জর্জেট ম্যাক্সি ড্রেস',
    price: 1690,
    oldPrice: 2150,
    stock: 20,
    description: 'ইনার লাইনিংসহ ফ্লোয়ি জর্জেট ড্রেস — পার্টি ও ক্যাজুয়াল দুইয়ের জন্যই মানানসই।',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { name: 'নেভি ব্লু', hex: '#1E3A8A' },
      { name: 'ওয়াইন', hex: '#7F1D1D' },
      { name: 'ব্ল্যাক', hex: '#18181B' },
    ],
  },
  {
    name: 'ক্লাসিক সুতি শাড়ি (ম্যাচিং ব্লাউজ পিস)',
    price: 1890,
    oldPrice: 2450,
    stock: 16,
    description: 'হ্যান্ডলুম স্টাইল সফট কটন শাড়ি, প্রতিদিনের ও উৎসবের সাজের জন্য।',
    sizes: ['Free Size'],
    colors: [
      { name: 'লাল-সাদা', hex: '#DC2626' },
      { name: 'হলুদ-সবুজ', hex: '#CA8A04' },
      { name: 'আকাশি', hex: '#0284C7' },
    ],
  },
  {
    name: 'স্টাইলিশ দুবাই চেরি বোরকা / আবায়া',
    price: 2490,
    oldPrice: 3100,
    stock: 14,
    description: 'প্রিমিয়াম দুবাই চেরি ফেব্রিক, সুন্দর হাতা ডিজাইন ও ম্যাচিং হিজাবসহ।',
    sizes: ['52', '54', '56'],
    colors: [
      { name: 'জেট ব্ল্যাক', hex: '#09090B' },
      { name: 'চকলেট', hex: '#78350F' },
      { name: 'ডাস্টি রোজ', hex: '#BE185D' },
    ],
  },
  {
    name: 'ক্যাজুয়াল ডেনিম টিউনিক টপস',
    price: 990,
    oldPrice: 1290,
    stock: 25,
    description: 'সফট ওয়াশড কটন টিউনিক টপস — জিন্স বা পালাজ্জোর সাথে দারুণ মানায়।',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { name: 'ব্লু', hex: '#2563EB' },
      { name: 'সাদা', hex: '#F8FAFC' },
    ],
  },
  {
    name: 'আরামদায়ক কটন পালাজ্জো ও কুর্তি কো-অর্ড',
    price: 1590,
    oldPrice: 1990,
    stock: 22,
    description: 'সামার ফ্রেন্ডলি ২-পিস কো-অর্ড সেট, সফট ও ব্রিদেবল ফেব্রিক।',
    sizes: ['M', 'L', 'XL'],
    colors: [
      { name: 'পিচ', hex: '#FB923C' },
      { name: 'টিল', hex: '#0F766E' },
    ],
  },
]);

const KIDS_PRODUCTS = buildCategoryProducts('বাচ্চাদের পোশাক', 'kids', POOL_KIDS, [
  {
    name: 'কিডস কটন টি-শার্ট ও শর্টস সেট',
    price: 650,
    oldPrice: 890,
    stock: 35,
    description: 'বাচ্চাদের কোমল ত্বকের জন্য ১০০% নরম সুতি কাপড়ের ২-পিস সেট।',
    sizes: ['2-3Y', '4-5Y', '6-7Y', '8-9Y'],
    colors: [
      { name: 'স্কাই ব্লু', hex: '#38BDF8' },
      { name: 'অ্যাম্বার', hex: '#F59E0B' },
      { name: 'গ্রিন', hex: '#10B981' },
    ],
  },
  {
    name: 'বেবি গার্ল প্রিন্সেস ফ্লোরাল ফ্রক',
    price: 990,
    oldPrice: 1350,
    stock: 24,
    description: 'সফট কটন লাইনিং ও কিউট বো ডিজাইনসহ পার্টি ও ঈদের ফ্রক।',
    sizes: ['2-3Y', '4-5Y', '6-7Y', '8-10Y'],
    colors: [
      { name: 'পিংক', hex: '#F472B6' },
      { name: 'পিচ', hex: '#FB923C' },
      { name: 'ল্যাভেন্ডার', hex: '#C084FC' },
    ],
  },
  {
    name: 'জুনিয়র বয়েজ ফেস্টিভ পাঞ্জাবি সেট',
    price: 1090,
    oldPrice: 1450,
    stock: 22,
    description: 'বাচ্চাদের জন্য আরামদায়ক কটন পাঞ্জাবি ও সফট পায়জামা সেট।',
    sizes: ['2-3Y', '4-5Y', '6-7Y', '8-10Y'],
    colors: [
      { name: 'সাদা', hex: '#F8FAFC' },
      { name: 'এমারেল্ড', hex: '#0F422D' },
      { name: 'মেরুন', hex: '#881337' },
    ],
  },
  {
    name: 'কিডস ডেনিম ওভারঅল ড্রেস',
    price: 1190,
    oldPrice: 1590,
    stock: 18,
    description: 'টেকসই সফট ডেনিম কাপড়, টি-শার্টসহ আধুনিক ক্যাজুয়াল লুক।',
    sizes: ['3-4Y', '5-6Y', '7-8Y'],
    colors: [
      { name: 'ব্লু ডেনিম', hex: '#2563EB' },
      { name: 'ব্ল্যাক', hex: '#1F2937' },
    ],
  },
  {
    name: 'কিডস ফুল-স্লিভ উইন্টার হুডি সেট',
    price: 1290,
    oldPrice: 1690,
    stock: 20,
    description: 'নরম ফ্লিস কাপড়ের উষ্ণ হুডি ও জগার্স সেট — শীতের জন্য পারফেক্ট।',
    sizes: ['2-3Y', '4-5Y', '6-7Y', '8-9Y'],
    colors: [
      { name: 'গ্রে', hex: '#94A3B8' },
      { name: 'রেড', hex: '#EF4444' },
      { name: 'নেভি', hex: '#1E3A8A' },
    ],
  },
  {
    name: 'বেবি সফট কটন পোলো শার্ট',
    price: 490,
    oldPrice: 690,
    stock: 40,
    description: 'স্কুল ও ক্যাজুয়াল আউটিংয়ের জন্য আরামদায়ক ও সহজে ধোয়া যায়।',
    sizes: ['3-4Y', '5-6Y', '7-8Y', '9-10Y'],
    colors: [
      { name: 'ইয়েলো', hex: '#EAB308' },
      { name: 'নেভি', hex: '#1E3A8A' },
      { name: 'টিল', hex: '#0D9488' },
    ],
  },
  {
    name: 'বেবি গার্ল পার্টি গাউন',
    price: 1490,
    oldPrice: 1950,
    stock: 15,
    description: 'জন্মদিন ও অনুষ্ঠানের জন্য সফট নেট ও কটন ইনারসহ আরামদায়ক গাউন।',
    sizes: ['2-3Y', '4-5Y', '6-7Y', '8-10Y'],
    colors: [
      { name: 'রোজ গোল্ড', hex: '#FB7185' },
      { name: 'রয়্যাল ব্লু', hex: '#1D4ED8' },
    ],
  },
]);

const PANJABI_PRODUCTS = buildCategoryProducts('পাঞ্জাবি', 'pnj', POOL_PANJABI, [
  {
    name: 'প্রিমিয়াম কাবলি কটন সাদা পাঞ্জাবি',
    price: 1690,
    oldPrice: 2150,
    stock: 25,
    description: 'ঈদ ও জুমার জন্য ক্লাসিক পিওর কটন সাদা পাঞ্জাবি — নিখুঁত সেলাই ও আরামদায়ক ফিট।',
    youtubeUrl: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
    sizes: ['38', '40', '42', '44'],
    colors: [
      { name: 'পিওর হোয়াইট', hex: '#F8FAFC' },
      { name: 'অফ হোয়াইট', hex: '#F5F5F4' },
    ],
  },
  {
    name: 'এক্সক্লুসিভ এমব্রয়ডারি ফেস্টিভ পাঞ্জাবি',
    price: 2290,
    oldPrice: 2890,
    stock: 18,
    description: 'কলার ও বুকে সূক্ষ্ম এমব্রয়ডারি কাজ, প্রিমিয়াম জ্যাকার্ড কটন ফেব্রিক।',
    sizes: ['38', '40', '42', '44'],
    colors: [
      { name: 'ফরেস্ট গ্রিন', hex: '#0F422D' },
      { name: 'মেরুন', hex: '#881337' },
      { name: 'নেভি ব্লু', hex: '#1E3A8A' },
    ],
  },
  {
    name: 'সেমি-লং স্লিম ফিট সলিড পাঞ্জাবি',
    price: 1490,
    oldPrice: 1890,
    stock: 30,
    description: 'হালকা ও আরামদায়ক ভিসকস কটন ব্লেন্ড, প্রতিদিনের ও অফিসিয়াল অনুষ্ঠানের জন্য।',
    sizes: ['38', '40', '42', '44'],
    colors: [
      { name: 'ব্ল্যাক', hex: '#18181B' },
      { name: 'অলিভ', hex: '#3F6212' },
      { name: 'চারকোল', hex: '#334155' },
    ],
  },
  {
    name: 'রাজকীয় সিল্ক ব্লেন্ড পার্টি পাঞ্জাবি',
    price: 2690,
    oldPrice: 3390,
    stock: 14,
    description: 'বিয়ে ও বড় উৎসবের জন্য হালকা শাইনযুক্ত প্রিমিয়াম সিল্ক-কটন পাঞ্জাবি।',
    sizes: ['38', '40', '42', '44'],
    colors: [
      { name: 'গোল্ডেন বেইজ', hex: '#D97706' },
      { name: 'ডিপ মেরুন', hex: '#7F1D1D' },
      { name: 'রয়্যাল নেভি', hex: '#1E3A8A' },
    ],
  },
  {
    name: 'হ্যান্ডলুম সুতি সামার পাঞ্জাবি',
    price: 1290,
    oldPrice: 1650,
    stock: 32,
    description: 'গরমে সুপার ব্রিদেবল দেশি হ্যান্ডলুম কটন কাপড়ের আরামদায়ক পাঞ্জাবি।',
    sizes: ['38', '40', '42', '44'],
    colors: [
      { name: 'আকাশি', hex: '#0284C7' },
      { name: 'মিন্ট', hex: '#059669' },
      { name: 'পেস্টেল গ্রে', hex: '#94A3B8' },
    ],
  },
  {
    name: 'ক্লাসিক জ্যাকার্ড সেল্ফ-প্রিন্ট পাঞ্জাবি',
    price: 1990,
    oldPrice: 2490,
    stock: 20,
    description: 'সেল্ফ-প্রিন্টেড প্রিমিয়াম জ্যাকার্ড ডিজাইন ও স্ন্যাপ বাটন ফিনিশিং।',
    sizes: ['38', '40', '42', '44'],
    colors: [
      { name: 'ব্ল্যাক', hex: '#09090B' },
      { name: 'টিল', hex: '#0F766E' },
      { name: 'কফি', hex: '#78350F' },
    ],
  },
  {
    name: 'কলার-লেস মিনিমালিস্ট লিনেন পাঞ্জাবি',
    price: 1850,
    oldPrice: 2350,
    stock: 22,
    description: 'মডার্ন তরুণদের পছন্দমতো সফট লিনেন ও ক্লিন কাটিং পাঞ্জাবি।',
    sizes: ['38', '40', '42', '44'],
    colors: [
      { name: 'স্যান্ড', hex: '#D6D3D1' },
      { name: 'ব্লু গ্রে', hex: '#64748B' },
      { name: 'ব্ল্যাক', hex: '#18181B' },
    ],
  },
  {
    name: 'প্রিমিয়াম কটি ও পাঞ্জাবি কম্বো সেট',
    price: 3490,
    oldPrice: 4290,
    stock: 10,
    description: 'ম্যাচিং ফিনিশড কটি ও সাদা কটন পাঞ্জাবির কমপ্লিট ফেস্টিভ কম্বো।',
    sizes: ['38', '40', '42', '44'],
    colors: [
      { name: 'ফরেস্ট কটি', hex: '#0F422D' },
      { name: 'নেভি কটি', hex: '#1E3A8A' },
      { name: 'মেরুন কটি', hex: '#881337' },
    ],
  },
]);

export const FALLBACK_CATEGORIES: Category[] = SEED_CATEGORIES.map((c, idx) => ({
  ...c,
  id: `dummy-cat-${idx + 1}`,
}));

export const FALLBACK_BANNERS: Banner[] = SEED_BANNERS.map((b, idx) => ({
  ...b,
  id: `dummy-banner-${idx + 1}`,
}));

export const FALLBACK_PRODUCTS: Product[] = [
  ...EARBUDS_PRODUCTS,
  ...WATCH_PRODUCTS,
  ...CHARGER_PRODUCTS,
  ...POWERBANK_PRODUCTS,
  ...CASE_PRODUCTS,
  ...GAMING_PRODUCTS,
  ...MEN_PRODUCTS,
  ...WOMEN_PRODUCTS,
  ...KIDS_PRODUCTS,
  ...PANJABI_PRODUCTS,
];

// Keep SEED_PRODUCTS export compatible with admin one-click seeding
export const SEED_PRODUCTS: Omit<Product, 'id'>[] = FALLBACK_PRODUCTS.map(
  ({ id: _id, createdAt: _createdAt, ...rest }) => rest,
);

const REVIEWERS = [
  'রাফি আহমেদ',
  'তানভীর হাসান',
  'সাদিয়া ইসলাম',
  'মাহমুদুল হক',
  'নুসরাত জাহান',
  'ইমরান হোসেন',
  'ফারহানা আক্তার',
  'শাকিল মাহমুদ',
  'তাসনিম রহমান',
  'কামরুল ইসলাম',
];

const TECH_COMMENTS = [
  'পণ্যের মান দারুণ! ডেলিভারি খুব দ্রুত পেয়েছি।',
  'দামের তুলনায় কোয়ালিটি অনেক ভালো, নিশ্চিন্তে নিতে পারেন।',
  'প্যাকেজিং একদম সুন্দর ছিল। একদম অরিজিনাল প্রোডাক্ট।',
  'ব্যবহার করে খুব সন্তুষ্ট। ব্যাটারি ব্যাকআপ ও সাউন্ড চমৎকার।',
  'ছবির মতোই হুবহু এসেছে, ধন্যবাদ HDK E-Shop!',
];

const FASHION_COMMENTS = [
  'কাপড়ের মান অনেক সফট এবং আরামদায়ক। সাইজ একদম পারফেক্ট!',
  'রং একদম ছবির মতোই সুন্দর। ধোয়ার পরেও কোনো সমস্যা হয়নি।',
  'ডেলিভারি দ্রুত পেয়েছি, ফিটিং দারুণ হয়েছে।',
  'দাম অনুযায়ী খুব প্রিমিয়াম লুক দিচ্ছে, আবারও অর্ডার করবো।',
  'সেলাইয়ের মান ও ফিনিশিং বেশ ভালো লেগেছে।',
];

const FASHION_CATS = new Set(['ছেলেদের পোশাক', 'মেয়েদের পোশাক', 'বাচ্চাদের পোশাক', 'পাঞ্জাবি']);

export const FALLBACK_REVIEWS: ProductReview[] = FALLBACK_PRODUCTS.flatMap((prod, pIdx) => {
  const isFashion = FASHION_CATS.has(prod.category);
  const comments = isFashion ? FASHION_COMMENTS : TECH_COMMENTS;
  const count = (pIdx % 3) + 2; // 2 to 4 reviews per product
  const out: ProductReview[] = [];
  for (let r = 0; r < count; r += 1) {
    const rating = r === 0 ? 5 : r === 1 ? (pIdx % 4 === 0 ? 4 : 5) : (pIdx + r) % 5 === 0 ? 3 : 4;
    const daysAgo = (r * 4 + (pIdx % 7) + 1) * 86400000;
    out.push({
      id: `dummy-rev-${prod.id}-${r + 1}`,
      productId: prod.id,
      userId: `dummy-user-${(pIdx + r) % REVIEWERS.length}`,
      userName: REVIEWERS[(pIdx * 3 + r) % REVIEWERS.length],
      rating,
      comment: comments[(pIdx + r) % comments.length],
      createdAt: new Date(Date.now() - daysAgo).toISOString(),
    });
  }
  return out;
});
