import { Link } from 'react-router-dom';
import { MapPin, Phone } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-forest-900 text-emerald-50/90 mt-auto border-t-4 border-amberbrand-500">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center md:text-left">
          <div>
            <h4 className="text-2xl font-extrabold text-white mb-2">
              HDK <span className="text-amberbrand-400">E-Shop</span>
            </h4>
            <p className="text-sm text-emerald-100/80 max-w-sm mx-auto md:mx-0">
              সারা বাংলাদেশে অরিজিনাল গ্যাজেট ও প্রিমিয়াম মোবাইল অ্যাক্সেসরিজ সরবরাহকারী বিশ্বস্ত অনলাইন শপ।
            </p>
          </div>
          <div>
            <h5 className="text-base font-bold text-white mb-2">যোগাযোগ</h5>
            <p className="text-sm inline-flex items-center gap-2 md:flex">
              <Phone className="w-4 h-4 text-amberbrand-400 shrink-0" aria-hidden="true" />
              +880 1700-000000
            </p>
            <p className="text-sm mt-1.5 inline-flex items-center gap-2 md:flex">
              <MapPin className="w-4 h-4 text-amberbrand-400 shrink-0" aria-hidden="true" />
              ঢাকা, বাংলাদেশ
            </p>
          </div>
          <div>
            <h5 className="text-base font-bold text-white mb-2">আমাদের সেবা</h5>
            <p className="text-sm text-emerald-100/85">
              ক্যাশ অন ডেলিভারি, দ্রুত শিপিং, ৭ দিন সহজ রিটার্ন
            </p>
            <div className="mt-3 flex items-center justify-center md:justify-start gap-4 text-xs">
              <Link
                to="/orders"
                className="text-emerald-200 hover:text-amberbrand-400 underline-offset-4 hover:underline transition"
              >
                আমার অর্ডার
              </Link>
              <Link
                to="/admin-login"
                className="text-emerald-200/80 hover:text-amberbrand-400 underline-offset-4 hover:underline transition"
              >
                অ্যাডমিন পোর্টাল
              </Link>
            </div>
          </div>
        </div>
        <div className="border-t border-forest-700 mt-8 pt-6 text-center text-xs text-emerald-200/80">
          © ২০২৬ HDK E-Shop। সর্বস্বত্ব সংরক্ষিত।
        </div>
      </div>
    </footer>
  );
}
