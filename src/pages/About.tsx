import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Code2,
  ExternalLink,
  HandCoins,
  Headphones,
  Phone,
  ShieldCheck,
  Store,
  Truck,
  UserRound,
} from 'lucide-react';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';

export function About() {
  return (
    <div className="flex flex-col min-h-screen bg-[#F8FAFC] text-[#1F2937]">
      <Header showCategoryNav={false} showSearch={false} />

      <main className="flex-grow max-w-5xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6 sm:space-y-8">
        <section className="bg-gradient-to-br from-forest-950 via-forest-900 to-forest-700 text-white rounded-2xl sm:rounded-3xl p-6 sm:p-10 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white flex items-center justify-center overflow-hidden shadow-lg shrink-0">
                <img
                  src="/assets/logo.jpeg"
                  alt="HDK E-Shop"
                  className="w-full h-full object-contain scale-[1.75]"
                />
              </div>
              <div>
                <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
                  HDK <span className="text-amberbrand-400">E-Shop</span> সম্পর্কে
                </h1>
                <p className="text-xs sm:text-sm text-emerald-100 mt-1.5 max-w-xl leading-relaxed">
                  সারা বাংলাদেশে অরিজিনাল গ্যাজেট, মোবাইল অ্যাক্সেসরিজ ও ফ্যাশন পণ্য পৌঁছে দেওয়ার বিশ্বস্ত অনলাইন শপ।
                </p>
              </div>
            </div>

            <Link
              to="/"
              className="self-start sm:self-center shrink-0 inline-flex items-center gap-1.5 bg-amberbrand-500 hover:bg-amberbrand-600 text-white font-bold text-xs sm:text-sm px-4 py-2.5 rounded-xl shadow transition"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              দোকানে ফিরুন
            </Link>
          </div>
        </section>

        <section className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
          <div className="bg-white rounded-2xl p-3.5 sm:p-4 border border-gray-200 flex items-center gap-2.5 sm:gap-3">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-forest-900 text-amberbrand-400 flex items-center justify-center shrink-0">
              <Truck className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="font-bold text-xs sm:text-sm text-gray-900">দ্রুত ডেলিভারি</p>
              <p className="text-[11px] text-gray-600">সারা বাংলাদেশে</p>
            </div>
          </div>
          <div className="bg-white rounded-2xl p-3.5 sm:p-4 border border-gray-200 flex items-center gap-2.5 sm:gap-3">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-amberbrand-500 text-white flex items-center justify-center shrink-0">
              <HandCoins className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="font-bold text-xs sm:text-sm text-gray-900">ক্যাশ অন ডেলিভারি</p>
              <p className="text-[11px] text-gray-600">চেক করে টাকা দিন</p>
            </div>
          </div>
          <div className="bg-white rounded-2xl p-3.5 sm:p-4 border border-gray-200 flex items-center gap-2.5 sm:gap-3">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-forest-700 text-white flex items-center justify-center shrink-0">
              <ShieldCheck className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="font-bold text-xs sm:text-sm text-gray-900">অরিজিনাল পণ্য</p>
              <p className="text-[11px] text-gray-600">ওয়ারেন্টি সাপোর্ট</p>
            </div>
          </div>
          <div className="bg-white rounded-2xl p-3.5 sm:p-4 border border-gray-200 flex items-center gap-2.5 sm:gap-3">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-amberbrand-600 text-white flex items-center justify-center shrink-0">
              <Headphones className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="font-bold text-xs sm:text-sm text-gray-900">২৪/৭ সাপোর্ট</p>
              <p className="text-[11px] text-gray-600">যেকোনো প্রয়োজনে</p>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
          <article className="bg-white rounded-2xl sm:rounded-3xl border border-gray-200 p-5 sm:p-7 shadow-sm flex flex-col gap-4">
            <div className="flex flex-col items-center text-center gap-3 pb-5 border-b border-gray-100">
              <div className="w-44 h-44 sm:w-52 sm:h-52 rounded-3xl overflow-hidden border-4 border-forest-900 shadow-lg bg-gray-100 shrink-0">
                <img
                  src="/assets/helal.jpg"
                  alt="Sheikh Helal"
                  className="w-full h-full object-cover object-top"
                />
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-amberbrand-600 inline-flex items-center justify-center gap-1">
                  <Store className="w-3.5 h-3.5 text-forest-800" aria-hidden="true" />
                  Owner (প্রতিষ্ঠাতা ও স্বত্বাধিকারী)
                </p>
                <h2 className="text-2xl font-extrabold text-forest-900 mt-0.5">
                  Sheikh Helal
                </h2>
              </div>
            </div>

            <div className="space-y-2.5 text-sm">
              <a
                href="tel:+8801910915659"
                className="flex items-center justify-between gap-3 bg-gray-50 hover:bg-emerald-50 border border-gray-200 hover:border-forest-700/40 rounded-xl px-4 py-3 transition"
              >
                <span className="inline-flex items-center gap-2.5 font-semibold text-gray-800">
                  <Phone className="w-4 h-4 text-forest-800 shrink-0" aria-hidden="true" />
                  ফোন
                </span>
                <span className="font-bold text-forest-900 tabular-nums">
                  +880 1910-915659
                </span>
              </a>

              <a
                href="https://www.facebook.com/sheikh.helal.250228"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-3 bg-gray-50 hover:bg-blue-50 border border-gray-200 hover:border-blue-300 rounded-xl px-4 py-3 transition"
              >
                <span className="inline-flex items-center gap-2.5 font-semibold text-gray-800">
                  <UserRound className="w-4 h-4 text-blue-600 shrink-0" aria-hidden="true" />
                  Facebook
                </span>
                <span className="inline-flex items-center gap-1.5 font-bold text-blue-700 text-xs sm:text-sm">
                  Sheikh Helal
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                </span>
              </a>

              <a
                href="https://www.youtube.com/@Mr.SheikhHelal"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-3 bg-gray-50 hover:bg-rose-50 border border-gray-200 hover:border-rose-300 rounded-xl px-4 py-3 transition"
              >
                <span className="inline-flex items-center gap-2.5 font-semibold text-gray-800">
                  <svg
                    className="w-4 h-4 text-rose-600 shrink-0"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31.3 31.3 0 0 0 0 12a31.3 31.3 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31.3 31.3 0 0 0 24 12a31.3 31.3 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z" />
                  </svg>
                  YouTube
                </span>
                <span className="inline-flex items-center gap-1.5 font-bold text-rose-700 text-xs sm:text-sm">
                  @Mr.SheikhHelal
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                </span>
              </a>
            </div>
          </article>

          <article className="bg-white rounded-2xl sm:rounded-3xl border border-gray-200 p-5 sm:p-7 shadow-sm flex flex-col gap-4">
            <div className="flex flex-col items-center text-center gap-3 pb-5 border-b border-gray-100">
              <div className="w-44 h-44 sm:w-52 sm:h-52 rounded-3xl overflow-hidden border-4 border-amberbrand-500 shadow-lg bg-gray-100 shrink-0">
                <img
                  src="/assets/shefat.jpg"
                  alt="Md Shefat Al Mahmud"
                  className="w-full h-full object-cover object-top"
                />
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-forest-700 inline-flex items-center justify-center gap-1">
                  <Code2 className="w-3.5 h-3.5 text-amberbrand-600" aria-hidden="true" />
                  Developed By (ডেভেলপার)
                </p>
                <h2 className="text-2xl font-extrabold text-forest-900 mt-0.5">
                  Md Shefat Al Mahmud
                </h2>
              </div>
            </div>

            <div className="space-y-2.5 text-sm">
              <a
                href="tel:+8801757345509"
                className="flex items-center justify-between gap-3 bg-gray-50 hover:bg-emerald-50 border border-gray-200 hover:border-forest-700/40 rounded-xl px-4 py-2.5 transition"
              >
                <span className="inline-flex items-center gap-2.5 font-semibold text-gray-800">
                  <Phone className="w-4 h-4 text-forest-800 shrink-0" aria-hidden="true" />
                  ফোন
                </span>
                <span className="font-bold text-forest-900 tabular-nums">
                  +8801757345509
                </span>
              </a>

              <a
                href="https://fb.com/shefat2002"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-3 bg-gray-50 hover:bg-blue-50 border border-gray-200 hover:border-blue-300 rounded-xl px-4 py-2.5 transition"
              >
                <span className="inline-flex items-center gap-2.5 font-semibold text-gray-800">
                  <UserRound className="w-4 h-4 text-blue-600 shrink-0" aria-hidden="true" />
                  Facebook
                </span>
                <span className="inline-flex items-center gap-1.5 font-bold text-blue-700 text-xs sm:text-sm truncate">
                  Md Shefat Al Mahmud
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                </span>
              </a>

              <a
                href="https://www.linkedin.com/in/shefat2002"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-3 bg-gray-50 hover:bg-sky-50 border border-gray-200 hover:border-sky-300 rounded-xl px-4 py-2.5 transition"
              >
                <span className="inline-flex items-center gap-2.5 font-semibold text-gray-800">
                  <ExternalLink className="w-4 h-4 text-sky-700 shrink-0" aria-hidden="true" />
                  LinkedIn
                </span>
                <span className="inline-flex items-center gap-1.5 font-bold text-sky-800 text-xs sm:text-sm truncate">
                  linkedin.com/in/shefat2002
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                </span>
              </a>

              <a
                href="https://github.com/shefat2002"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-3 bg-gray-50 hover:bg-gray-100 border border-gray-200 hover:border-gray-400 rounded-xl px-4 py-2.5 transition"
              >
                <span className="inline-flex items-center gap-2.5 font-semibold text-gray-800">
                  <Code2 className="w-4 h-4 text-gray-800 shrink-0" aria-hidden="true" />
                  GitHub
                </span>
                <span className="inline-flex items-center gap-1.5 font-bold text-gray-900 text-xs sm:text-sm">
                  shefat2002
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                </span>
              </a>

              <a
                href="https://www.youtube.com/shefat2002"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-3 bg-gray-50 hover:bg-rose-50 border border-gray-200 hover:border-rose-300 rounded-xl px-4 py-2.5 transition"
              >
                <span className="inline-flex items-center gap-2.5 font-semibold text-gray-800">
                  <svg
                    className="w-4 h-4 text-rose-600 shrink-0"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31.3 31.3 0 0 0 0 12a31.3 31.3 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31.3 31.3 0 0 0 24 12a31.3 31.3 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z" />
                  </svg>
                  YouTube
                </span>
                <span className="inline-flex items-center gap-1.5 font-bold text-rose-700 text-xs sm:text-sm">
                  youtube.com/shefat2002
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                </span>
              </a>
            </div>
          </article>
        </section>
      </main>

      <Footer />
    </div>
  );
}
