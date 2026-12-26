import { useEffect, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Printer, X } from 'lucide-react';
import { formatBDT, formatOrderDate } from '../lib/format';
import { ORDER_STATUS_LABELS, type Order } from '../types';

type InvoiceFormat = 'a6' | 'a4';

interface PrintableInvoiceProps {
  order: Order | null;
  onClose: () => void;
}

export function PrintableInvoice({ order, onClose }: PrintableInvoiceProps) {
  const [format, setFormat] = useState<InvoiceFormat>('a6');

  useEffect(() => {
    if (!order) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [order, onClose]);

  if (!order) return null;

  const trackingCode = order.trackingNumber || order.orderId;
  const subtotal = order.items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const totalQty = order.items.reduce((sum, item) => sum + item.qty, 0);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="প্রিন্টেবল ইনভয়েস ও ডেলিভারি লেবেল"
      onClick={onClose}
      className="fixed inset-0 z-[70] bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto print-invoice-root"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[94dvh] flex flex-col overflow-hidden print:shadow-none print:max-h-none print:rounded-none print:max-w-none"
      >
        <div className="no-print bg-forest-900 text-white px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2">
            <span className="font-bold text-sm sm:text-base">ডেলিভারি ইনভয়েস</span>
            <div className="flex bg-forest-950/60 p-0.5 rounded-lg text-xs">
              <button
                type="button"
                onClick={() => setFormat('a6')}
                className={`px-2.5 py-1 rounded-md font-bold transition ${
                  format === 'a6' ? 'bg-amberbrand-500 text-white' : 'text-emerald-100 hover:text-white'
                }`}
              >
                বক্স লেবেল (A6)
              </button>
              <button
                type="button"
                onClick={() => setFormat('a4')}
                className={`px-2.5 py-1 rounded-md font-bold transition ${
                  format === 'a4' ? 'bg-amberbrand-500 text-white' : 'text-emerald-100 hover:text-white'
                }`}
              >
                ফুল ইনভয়েস (A4)
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 bg-amberbrand-500 hover:bg-amberbrand-600 text-white font-bold text-xs sm:text-sm px-4 py-2 rounded-lg transition"
            >
              <Printer className="w-4 h-4" aria-hidden="true" />
              প্রিন্ট করুন
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="বন্ধ করুন"
              className="w-8 h-8 rounded-full bg-forest-700 hover:bg-forest-600 flex items-center justify-center transition"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="p-4 sm:p-6 overflow-y-auto bg-gray-100 print:bg-white print:p-0">
          {format === 'a6' ? (
            <div className="mx-auto max-w-[420px] bg-white border-2 border-gray-900 rounded-xl print:rounded-none p-4 text-gray-900 space-y-3">
              <div className="flex items-start justify-between gap-3 border-b-2 border-gray-900 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-lg border border-gray-300 flex items-center justify-center overflow-hidden shrink-0">
                    <img
                      src="/assets/logo.jpeg"
                      alt="HDK E-Shop"
                      className="w-full h-full object-contain scale-[1.75]"
                    />
                  </div>
                  <div className="leading-tight">
                    <p className="text-lg font-extrabold tracking-tight text-forest-900">
                      HDK E-Shop
                    </p>
                    <p className="text-[11px] font-semibold text-gray-700">
                      +880 1910-915659
                    </p>
                    <p className="text-[11px] font-semibold text-gray-700">
                      +880 1611-447355
                    </p>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <span className="inline-block bg-gray-900 text-white text-[10px] font-extrabold px-2 py-0.5 rounded uppercase">
                    {order.deliveryArea === 'Inside Dhaka' ? 'Inside Dhaka' : 'Outside Dhaka'}
                  </span>
                  <p className="text-[10px] text-gray-600 mt-1 tabular-nums">
                    {formatOrderDate(order.createdAt)}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 bg-gray-50 border border-gray-300 rounded-lg p-2.5">
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500">
                    Tracking Number
                  </p>
                  <p className="text-base font-extrabold tracking-wider text-gray-900 tabular-nums break-all">
                    {trackingCode}
                  </p>
                  <p className="text-[11px] font-bold text-gray-600 mt-0.5 tabular-nums">
                    Order ID: {order.orderId}
                  </p>
                </div>
                <div className="bg-white p-1 border border-gray-300 rounded shrink-0">
                  <QRCodeSVG value={trackingCode} size={64} level="M" />
                </div>
              </div>

              <div className="border-2 border-dashed border-gray-800 rounded-lg p-3 space-y-1">
                <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500">
                  Deliver To (প্রাপক)
                </p>
                <p className="text-base font-extrabold leading-snug">
                  {order.customerName}
                </p>
                <p className="text-base font-extrabold tabular-nums">
                  {order.customerPhone}
                </p>
                <p className="text-xs font-semibold text-gray-800 leading-relaxed">
                  {order.customerAddress}
                </p>
              </div>

              <div className="border border-gray-300 rounded-lg overflow-hidden">
                <table className="w-full text-[11px]">
                  <thead>
                    <tr className="bg-gray-900 text-white text-left">
                      <th className="py-1.5 px-2">পণ্য ({totalQty}টি)</th>
                      <th className="py-1.5 px-2 text-right w-10">Qty</th>
                      <th className="py-1.5 px-2 text-right w-16">মূল্য</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {order.items.map((item, idx) => (
                      <tr key={`${order.id}-a6-${idx}`}>
                        <td className="py-1.5 px-2 font-semibold">
                          <span>{item.name}</span>
                          {(item.selectedColor || item.selectedSize) && (
                            <span className="block text-[10px] text-gray-600">
                              {[item.selectedColor, item.selectedSize]
                                .filter(Boolean)
                                .join(' • ')}
                            </span>
                          )}
                        </td>
                        <td className="py-1.5 px-2 text-right tabular-nums font-bold">
                          {item.qty}
                        </td>
                        <td className="py-1.5 px-2 text-right tabular-nums font-bold">
                          {formatBDT(item.price * item.qty)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="bg-gray-900 text-white rounded-lg px-3.5 py-2.5 flex items-center justify-between gap-2">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-amberbrand-400">
                    Cash on Delivery (COD)
                  </p>
                  <p className="text-[11px] text-gray-300 tabular-nums">
                    পণ্য {formatBDT(subtotal)} + ডেলিভারি {formatBDT(order.deliveryCharge)}
                  </p>
                </div>
                <p className="text-2xl font-extrabold tabular-nums">
                  {formatBDT(order.totalAmount)}
                </p>
              </div>

              {order.courierNote && (
                <p className="text-[11px] font-semibold text-gray-800 border border-gray-300 rounded-md px-2.5 py-1.5">
                  নোট: {order.courierNote}
                </p>
              )}

              <p className="text-[10px] text-center text-gray-600 font-medium pt-1">
                পণ্য গ্রহণের আগে চেক করে নিন। HDK E-Shop থেকে কেনাকাটার জন্য ধন্যবাদ!
              </p>
            </div>
          ) : (
            <div className="mx-auto max-w-[740px] bg-white border border-gray-300 rounded-xl print:rounded-none print:border-0 p-6 sm:p-8 text-gray-900 space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-forest-900 pb-5">
                <div className="flex items-center gap-3">
                  <div className="w-14 h-14 rounded-xl border border-gray-200 flex items-center justify-center overflow-hidden shrink-0">
                    <img
                      src="/assets/logo.jpeg"
                      alt="HDK E-Shop"
                      className="w-full h-full object-contain scale-[1.75]"
                    />
                  </div>
                  <div>
                    <h2 className="text-2xl font-extrabold text-forest-900">
                      HDK <span className="text-amberbrand-600">E-Shop</span>
                    </h2>
                    <p className="text-xs text-gray-600">ঢাকা, বাংলাদেশ</p>
                    <p className="text-xs text-gray-700 font-semibold tabular-nums">
                      +880 1910-915659 | +880 1611-447355
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <p className="text-xs font-extrabold uppercase tracking-wider text-gray-500">
                      INVOICE
                    </p>
                    <p className="text-lg font-extrabold text-forest-900 tabular-nums">
                      {order.orderId}
                    </p>
                    <p className="text-xs font-bold text-gray-700 tabular-nums">
                      ট্র্যাকিং: {trackingCode}
                    </p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {formatOrderDate(order.createdAt)}
                    </p>
                  </div>
                  <div className="border border-gray-300 rounded-lg p-1.5 bg-white shrink-0">
                    <QRCodeSVG value={trackingCode} size={70} level="M" />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-gray-50 border border-gray-200 rounded-xl p-4 text-sm">
                <div>
                  <p className="text-[11px] font-bold uppercase text-gray-500 mb-1">
                    প্রাপকের তথ্য (Bill &amp; Ship To)
                  </p>
                  <p className="font-extrabold text-base text-gray-900">
                    {order.customerName}
                  </p>
                  <p className="font-bold text-gray-800 tabular-nums">
                    {order.customerPhone}
                  </p>
                  <p className="text-xs text-gray-700 mt-1">{order.customerAddress}</p>
                </div>
                <div className="sm:text-right space-y-1">
                  <p className="text-[11px] font-bold uppercase text-gray-500">
                    অর্ডার তথ্য
                  </p>
                  <p className="text-xs font-semibold">
                    ডেলিভারি এলাকা:{' '}
                    <strong>
                      {order.deliveryArea === 'Inside Dhaka'
                        ? 'ঢাকার ভেতরে'
                        : 'ঢাকার বাইরে'}
                    </strong>
                  </p>
                  <p className="text-xs font-semibold">
                    পেমেন্ট: <strong>ক্যাশ অন ডেলিভারি (COD)</strong>
                  </p>
                  <p className="text-xs font-semibold">
                    স্ট্যাটাস:{' '}
                    <strong>
                      {ORDER_STATUS_LABELS[order.status]} ({order.status})
                    </strong>
                  </p>
                  {order.courierNote && (
                    <p className="text-xs text-gray-700">নোট: {order.courierNote}</p>
                  )}
                </div>
              </div>

              <table className="w-full text-sm border border-gray-200 rounded-xl overflow-hidden">
                <thead>
                  <tr className="bg-forest-900 text-white text-left text-xs">
                    <th className="py-2.5 px-3">#</th>
                    <th className="py-2.5 px-3">পণ্যের নাম</th>
                    <th className="py-2.5 px-3 text-center">পরিমাণ</th>
                    <th className="py-2.5 px-3 text-right">দর</th>
                    <th className="py-2.5 px-3 text-right">মোট</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {order.items.map((item, idx) => (
                    <tr key={`${order.id}-a4-${idx}`}>
                      <td className="py-2.5 px-3 text-gray-500 tabular-nums">
                        {idx + 1}
                      </td>
                      <td className="py-2.5 px-3 font-semibold">
                        <span>{item.name}</span>
                        {(item.selectedColor || item.selectedSize) && (
                          <span className="block text-xs text-gray-500">
                            {[
                              item.selectedColor ? `কালার: ${item.selectedColor}` : null,
                              item.selectedSize ? `সাইজ: ${item.selectedSize}` : null,
                            ]
                              .filter(Boolean)
                              .join(' • ')}
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-center tabular-nums font-bold">
                        {item.qty}
                      </td>
                      <td className="py-2.5 px-3 text-right tabular-nums">
                        {formatBDT(item.price)}
                      </td>
                      <td className="py-2.5 px-3 text-right tabular-nums font-bold">
                        {formatBDT(item.price * item.qty)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="flex justify-end">
                <div className="w-full max-w-xs space-y-2 text-sm tabular-nums">
                  <div className="flex justify-between text-gray-600">
                    <span>সাবটোটাল:</span>
                    <span className="font-bold text-gray-900">
                      {formatBDT(subtotal)}
                    </span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>ডেলিভারি চার্জ:</span>
                    <span className="font-bold text-gray-900">
                      {formatBDT(order.deliveryCharge)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-lg font-extrabold text-forest-900 border-t-2 border-forest-900 pt-2">
                    <span>মোট আদায়যোগ্য:</span>
                    <span>{formatBDT(order.totalAmount)}</span>
                  </div>
                </div>
              </div>

              <div className="border-t border-gray-200 pt-4 text-xs text-gray-600 flex flex-wrap justify-between gap-4">
                <p>পণ্য গ্রহণের আগে ডেলিভারি ম্যানের সামনে চেক করে নিন।</p>
                <p className="font-semibold text-forest-900">
                  HDK E-Shop-এ কেনাকাটার জন্য ধন্যবাদ!
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
