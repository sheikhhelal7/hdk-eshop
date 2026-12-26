import type { ComponentType } from 'react';
import {
  Baby,
  BatteryCharging,
  Cable,
  Camera,
  Cpu,
  Gamepad2,
  Headphones,
  Mic,
  Package,
  ShieldCheck,
  Shirt,
  Smartphone,
  Speaker,
  Watch,
  Zap,
} from 'lucide-react';

interface IconProps {
  className?: string;
  strokeWidth?: number | string;
  'aria-hidden'?: boolean | 'true' | 'false';
}

function WomenDressIcon({ className = 'w-7 h-7', strokeWidth = 2, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      <path d="M9 3l3 2 3-2" />
      <path d="M9 3L7 6l2 3-4 11h14l-4-11 2-3-2-3" />
      <path d="M9 9h6" />
    </svg>
  );
}

function PanjabiIcon({ className = 'w-7 h-7', strokeWidth = 2, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      <path d="M9 3c1 1.2 5 1.2 6 0l4 3-2 4-2-1.5V21H9V8.5L7 10 5 6l4-3z" />
      <path d="M12 4.5v6.5" />
      <path d="M12 14v.01" />
    </svg>
  );
}

export interface IconOption {
  value: string;
  label: string;
  colorClass: string;
  Icon: ComponentType<IconProps>;
}

export const CATEGORY_ICON_OPTIONS: IconOption[] = [
  { value: 'fa-headphones', label: 'ইয়ারবাডস / হেডফোন', colorClass: 'text-[#EA580C]', Icon: Headphones },
  { value: 'fa-clock', label: 'স্মার্টওয়াচ', colorClass: 'text-[#0F422D]', Icon: Watch },
  { value: 'fa-bolt', label: 'ফাস্ট চার্জার', colorClass: 'text-[#D97706]', Icon: Zap },
  { value: 'fa-battery-full', label: 'পাওয়ার ব্যাংক', colorClass: 'text-[#0F766E]', Icon: BatteryCharging },
  { value: 'fa-mobile-screen', label: 'মোবাইল কেস', colorClass: 'text-[#2563EB]', Icon: Smartphone },
  { value: 'fa-usb', label: 'ডাটা ক্যাবল', colorClass: 'text-[#7C3AED]', Icon: Cable },
  { value: 'fa-gamepad', label: 'গেমিং গ্যাজেট', colorClass: 'text-[#E11D48]', Icon: Gamepad2 },
  { value: 'fa-microphone', label: 'ট্রাইপড ও মাইক', colorClass: 'text-[#C2410C]', Icon: Mic },
  { value: 'fa-volume-high', label: 'স্পিকার', colorClass: 'text-[#0F422D]', Icon: Speaker },
  { value: 'fa-camera', label: 'ক্যামেরা অ্যাক্সেসরিজ', colorClass: 'text-[#0369A1]', Icon: Camera },
  { value: 'fa-shield-halved', label: 'প্রোটেক্টর', colorClass: 'text-[#15803D]', Icon: ShieldCheck },
  { value: 'fa-microchip', label: 'টেক গ্যাজেট', colorClass: 'text-[#334155]', Icon: Cpu },
  { value: 'fa-box', label: 'অ্যাক্সেসরিজ', colorClass: 'text-[#475569]', Icon: Package },
  { value: 'fa-shirt', label: 'ছেলেদের পোশাক (Men)', colorClass: 'text-[#1D4ED8]', Icon: Shirt },
  { value: 'fa-dress-women', label: 'মেয়েদের পোশাক (Women)', colorClass: 'text-[#DB2777]', Icon: WomenDressIcon },
  { value: 'fa-child', label: 'বাচ্চাদের পোশাক (Kids)', colorClass: 'text-[#F59E0B]', Icon: Baby },
  { value: 'fa-panjabi', label: 'পাঞ্জাবি (Panjabi)', colorClass: 'text-[#0F422D]', Icon: PanjabiIcon },
];

export const CATEGORY_BG_OPTIONS = [
  { value: 'bg-amber-50', label: 'হালকা অ্যাম্বার' },
  { value: 'bg-emerald-50', label: 'হালকা এমারেল্ড' },
  { value: 'bg-yellow-50', label: 'হালকা ইয়েলো' },
  { value: 'bg-teal-50', label: 'হালকা টিল' },
  { value: 'bg-blue-50', label: 'হালকা ব্লু' },
  { value: 'bg-purple-50', label: 'হালকা পার্পল' },
  { value: 'bg-rose-50', label: 'হালকা রোজ' },
  { value: 'bg-orange-50', label: 'হালকা অরেঞ্জ' },
];

const ICON_MAP = new Map<string, IconOption>(
  CATEGORY_ICON_OPTIONS.map((opt) => [opt.value, opt]),
);

export function CategoryIcon({
  icon,
  className = 'w-7 h-7',
}: {
  icon: string;
  className?: string;
}) {
  const normalized = icon.replace(/^fa-(solid|regular|brands)\s+/, '').trim();
  const match = ICON_MAP.get(normalized);
  const Icon = match?.Icon ?? Cpu;
  const colorClass = match?.colorClass ?? 'text-forest-700';
  return <Icon className={`${className} ${colorClass}`} strokeWidth={2} aria-hidden="true" />;
}
