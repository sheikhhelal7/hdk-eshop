import type { Banner, Category, Product } from '../types';

export const SEED_CATEGORIES: Omit<Category, 'id'>[] = [
  {
    name: 'ইয়ারবাডস ও হেডফোন',
    label: 'ইয়ারবাডস',
    bgColor: 'bg-amber-50',
    icon: 'fa-headphones',
    order: 1,
    active: true,
  },
  {
    name: 'স্মার্টওয়াচ',
    label: 'স্মার্টওয়াচ',
    bgColor: 'bg-emerald-50',
    icon: 'fa-clock',
    order: 2,
    active: true,
  },
  {
    name: 'চার্জার ও ক্যাবল',
    label: 'ফাস্ট চার্জার',
    bgColor: 'bg-yellow-50',
    icon: 'fa-bolt',
    order: 3,
    active: true,
  },
  {
    name: 'পাওয়ার ব্যাংক',
    label: 'পাওয়ার ব্যাংক',
    bgColor: 'bg-teal-50',
    icon: 'fa-battery-full',
    order: 4,
    active: true,
  },
  {
    name: 'মোবাইল কেস',
    label: 'মোবাইল কেস',
    bgColor: 'bg-blue-50',
    icon: 'fa-mobile-screen',
    order: 5,
    active: true,
  },
  {
    name: 'গেমিং গ্যাজেট',
    label: 'গেমিং কুলার',
    bgColor: 'bg-rose-50',
    icon: 'fa-gamepad',
    order: 6,
    active: true,
  },
  {
    name: 'ট্রাইপড ও মাইক',
    label: 'ট্রাইপড ও মাইক',
    bgColor: 'bg-orange-50',
    icon: 'fa-microphone',
    order: 7,
    active: true,
  },
  {
    name: 'অ্যাক্সেসরিজ',
    label: 'অ্যাক্সেসরিজ',
    bgColor: 'bg-purple-50',
    icon: 'fa-usb',
    order: 8,
    active: true,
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
    title: 'অরিজিনাল ৬৫W GaN ফাস্ট চার্জার ও পাওয়ার ব্যাংক',
    subtitle: 'নিরাপদ ও সুপার-ফাস্ট চার্জিং সলিউশন এখন আপনার হাতের নাগালে।',
    imageUrl:
      'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=1200&q=80',
  },
  {
    type: 'side',
    title: 'গেমিং ও ভ্লগিং গ্যাজেট কম্বো — ২৫% ছাড়',
    subtitle: 'সীমিত সময়ের জন্য সেরা অফার!',
    imageUrl:
      'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=800&q=80',
  },
];

export const SEED_PRODUCTS: Omit<Product, 'id'>[] = [
  {
    name: 'Oraimo FreePods 4 TWS Earbuds',
    category: 'ইয়ারবাডস ও হেডফোন',
    price: 2650,
    oldPrice: 3200,
    stock: 20,
    description:
      'অ্যাক্টিভ নয়েজ ক্যান্সেলেশন (ANC), ৩৫.৫ ঘণ্টা প্লেব্যাক এবং সুপার বাস কোয়ালিটিসহ অরিজিনাল ওয়্যারলেস ইয়ারবাড।',
    imageUrl:
      'https://images.unsplash.com/photo-1606220588913-b3aacb4d2f46?auto=format&fit=crop&w=600&q=80',
  },
  {
    name: 'Apple Watch Style Ultra Smart Watch',
    category: 'স্মার্টওয়াচ',
    price: 1890,
    oldPrice: 2450,
    stock: 15,
    description:
      'ব্লুটুথ কলিং, বড় HD ডিসপ্লে, হার্ট রেট ও স্পোর্টস ট্র্যাকিং এবং প্রিমিয়াম ওশেন স্ট্র্যাপ।',
    imageUrl:
      'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?auto=format&fit=crop&w=600&q=80',
  },
  {
    name: 'Anker 65W GaN Fast Charger',
    category: 'চার্জার ও ক্যাবল',
    price: 3490,
    oldPrice: 4100,
    stock: 12,
    description:
      'এক সাথে ল্যাপটপ, ট্যাব ও ফোন সুপার-ফাস্ট চার্জ করার জন্য কমপ্যাক্ট GaN টেকনোলজি চার্জার।',
    imageUrl:
      'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?auto=format&fit=crop&w=600&q=80',
  },
  {
    name: 'Baseus 20000mAh 22.5W Power Bank',
    category: 'পাওয়ার ব্যাংক',
    price: 2290,
    oldPrice: 2790,
    stock: 18,
    description:
      'ডিজিটাল LED ডিসপ্লে ও ২২.৫W ফাস্ট চার্জিং সাপোর্টসহ শক্তিশালী ২০,০০০mAh পাওয়ার ব্যাংক।',
    imageUrl:
      'https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?auto=format&fit=crop&w=600&q=80',
  },
  {
    name: 'MagSafe Clear Shockproof iPhone Case',
    category: 'মোবাইল কেস',
    price: 490,
    oldPrice: 690,
    stock: 45,
    description:
      'হলুদ না হওয়া ক্রিস্টাল ক্লিয়ার অ্যান্টি-শক ম্যাগসেফ কেস, ক্যামেরা প্রোটেকশনসহ।',
    imageUrl:
      'https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?auto=format&fit=crop&w=600&q=80',
  },
  {
    name: 'UGREEN 100W Braided Type-C Cable',
    category: 'চার্জার ও ক্যাবল',
    price: 590,
    oldPrice: 750,
    stock: 35,
    description:
      'মজবুত নাইলন ব্রেইডেড ১০০W পিডি ফাস্ট চার্জিং ও হাই-স্পিড ডাটা ট্রান্সফার ক্যাবল (১.৫ মিটার)।',
    imageUrl:
      'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=600&q=80',
  },
  {
    name: 'Memo DL05 Mobile Gaming Cooler',
    category: 'গেমিং গ্যাজেট',
    price: 890,
    oldPrice: 1150,
    stock: 22,
    description:
      'সেমিকন্ডাক্টর কুলিং ফ্যান ও টেম্পারেচার ডিসপ্লেসহ মোবাইল গেমারদের জন্য সেরা কুলার।',
    imageUrl:
      'https://images.unsplash.com/photo-1592840496694-26d035b52b48?auto=format&fit=crop&w=600&q=80',
  },
  {
    name: 'Boya BY-M1 Pro Wireless Collar Mic',
    category: 'ট্রাইপড ও মাইক',
    price: 1190,
    oldPrice: 1490,
    stock: 16,
    description:
      'ইউটিউব, ভ্লগিং ও রিলস ভিডিওর জন্য ক্রিস্টাল ক্লিয়ার সাউন্ড ও নয়েজ রিডাকশন মাইক্রোফোন।',
    imageUrl:
      'https://images.unsplash.com/photo-1590602847861-f357a9332bbc?auto=format&fit=crop&w=600&q=80',
  },
  {
    name: 'Bluetooth Portable Mini Speaker',
    category: 'ইয়ারবাডস ও হেডফোন',
    price: 950,
    oldPrice: 1250,
    stock: 28,
    description:
      'পাওয়ারফুল ডিপ বাস, RGB লাইট ও দীর্ঘ ব্যাটারি ব্যাকআপসহ পোর্টেবল ব্লুটুথ স্পিকার।',
    imageUrl:
      'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=600&q=80',
  },
  {
    name: '3-in-1 Foldable Magnetic Wireless Charger',
    category: 'চার্জার ও ক্যাবল',
    price: 2490,
    oldPrice: 3100,
    stock: 14,
    description:
      'আইফোন, অ্যাপল ওয়াচ ও এয়ারপডস একসাথে চার্জ করার জন্য ফোল্ডেবল ম্যাগনেটিক চার্জিং স্টেশন।',
    imageUrl:
      'https://images.unsplash.com/photo-1586816879360-004f5b0c51e5?auto=format&fit=crop&w=600&q=80',
  },
  {
    name: 'Adjustable Aluminum Desktop Phone Stand',
    category: 'অ্যাক্সেসরিজ',
    price: 450,
    oldPrice: 600,
    stock: 40,
    description:
      'অনলাইন ক্লাস, ভিডিও কল ও মুভি দেখার জন্য শক্তিশালী অ্যালুমিনিয়াম ফোল্ডেবল ফোন স্ট্যান্ড।',
    imageUrl:
      'https://images.unsplash.com/photo-1586953208448-b95a79798f07?auto=format&fit=crop&w=600&q=80',
  },
  {
    name: 'Tempered Glass 9D Full Glue Screen Protector',
    category: 'অ্যাক্সেসরিজ',
    price: 199,
    oldPrice: 350,
    stock: 60,
    description:
      'ফিঙ্গারপ্রিন্ট ও স্ক্র্যাচ রেজিস্ট্যান্ট 9D ফুল গ্লু এজ-টু-এজ প্রিমিয়াম টেম্পার্ড গ্লাস।',
    imageUrl:
      'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=600&q=80',
  },
];

export const FALLBACK_CATEGORIES: Category[] = SEED_CATEGORIES.map((c, idx) => ({
  ...c,
  id: `seed-cat-${idx + 1}`,
}));

export const FALLBACK_BANNERS: Banner[] = SEED_BANNERS.map((b, idx) => ({
  ...b,
  id: `seed-banner-${idx + 1}`,
}));

export const FALLBACK_PRODUCTS: Product[] = SEED_PRODUCTS.map((p, idx) => ({
  ...p,
  id: `seed-prod-${idx + 1}`,
}));
