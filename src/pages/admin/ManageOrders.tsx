import { useMemo, useState, type FormEvent } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  CheckCircle2,
  Copy,
  Inbox,
  Loader2,
  Printer,
  RefreshCw,
  Search,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { PrintableInvoice } from '../../components/PrintableInvoice';
import { useToast } from '../../context/ToastContext';
import { deleteOrder, updateOrderStatus } from '../../lib/firestoreQueries';
import { formatBDT, formatOrderDate } from '../../lib/format';
import {
  getCartItemKey,
  ORDER_STATUSES,
  ORDER_STATUS_LABELS,
  type Order,
  type OrderStatus,
} from '../../types';
import type { AdminOutletContext } from './AdminLayout';

const TRACK_STEPS: OrderStatus[] = ['Pending', 'Confirmed', 'Shipped', 'Delivered'];

export function ManageOrders() {
  const { orders, ordersLoading, ordersError, refreshOrders } =
    useOutletContext<AdminOutletContext>();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | OrderStatus>('ALL');
  const [busyId, setBusyId] = useState<string | null>(null);

  const [invoiceOrder, setInvoiceOrder] = useState<Order | null>(null);
  const [trackOrder, setTrackOrder] = useState<Order | null>(null);
  const [modalStatus, setModalStatus] = useState<OrderStatus>('Pending');
  const [modalNote, setModalNote] = useState('');
  const [modalCourierNote, setModalCourierNote] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((order) => {
      const matchStatus = statusFilter === 'ALL' || order.status === statusFilter;
      const matchQuery =
        !q ||
        (order.trackingNumber ?? '').toLowerCase().includes(q) ||
        order.orderId.toLowerCase().includes(q) ||
        order.customerName.toLowerCase().includes(q) ||
        order.customerPhone.includes(q);
      return matchStatus && matchQuery;
    });
  }, [orders, search, statusFilter]);

  const handleCopy = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast(`${label} কপি হয়েছে!`);
    } catch {
      showToast('কপি করা যায়নি।', 'error');
    }
  };

  const handleQuickStatusChange = async (order: Order, nextStatus: OrderStatus) => {
    setBusyId(order.id);
    try {
      await updateOrderStatus(order.id, nextStatus, {
        existingHistory: order.statusHistory,
      });
      await refreshOrders();
      showToast('অর্ডার স্ট্যাটাস আপডেট হয়েছে!');
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'স্ট্যাটাস আপডেট করা যায়নি।',
        'error',
      );
    } finally {
      setBusyId(null);
    }
  };

  const openTrackModal = (order: Order) => {
    setTrackOrder(order);
    setModalStatus(order.status);
    setModalNote('');
    setModalCourierNote(order.courierNote ?? '');
  };

  const handleSaveTrackUpdate = async (e: FormEvent) => {
    e.preventDefault();
    if (!trackOrder) return;
    setBusyId(trackOrder.id);
    try {
      await updateOrderStatus(trackOrder.id, modalStatus, {
        note: modalNote,
        courierNote: modalCourierNote,
        existingHistory: trackOrder.statusHistory,
      });
      await refreshOrders();
      showToast('অর্ডার ট্র্যাকিং ও স্ট্যাটাস আপডেট হয়েছে!');
      setTrackOrder(null);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'আপডেট করতে সমস্যা হয়েছে।',
        'error',
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: string, orderCode: string) => {
    if (!window.confirm(`${orderCode} অর্ডারটি স্থায়ীভাবে মুছে ফেলবেন?`)) return;
    setBusyId(id);
    try {
      await deleteOrder(id);
      await refreshOrders();
      showToast('অর্ডার মুছে ফেলা হয়েছে।', 'info');
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'অর্ডার মুছে ফেলা যায়নি।',
        'error',
      );
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-gray-200 flex flex-col sm:flex-row gap-3 justify-between">
        <div className="relative flex-grow max-w-md">
          <Search
            className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ট্র্যাকিং নম্বর, অর্ডার আইডি, নাম বা ফোন..."
            aria-label="অর্ডার খুঁজুন"
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-300 focus:border-forest-700 outline-none text-sm"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'ALL' | OrderStatus)}
            aria-label="অর্ডার স্ট্যাটাস ফিল্টার"
            className="flex-grow sm:flex-grow-0 px-3.5 py-2 rounded-xl border border-gray-300 focus:border-forest-700 outline-none text-sm bg-white font-semibold"
          >
            <option value="ALL">সকল স্ট্যাটাস</option>
            {ORDER_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st} ({ORDER_STATUS_LABELS[st]})
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => void refreshOrders()}
            aria-label="অর্ডার রিফ্রেশ করুন"
            className="p-2.5 rounded-xl border border-gray-300 hover:bg-gray-50 text-gray-700 transition shrink-0"
          >
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        {ordersLoading ? (
          <div className="py-14 flex flex-col items-center justify-center gap-2.5 text-gray-600">
            <Loader2 className="w-7 h-7 animate-spin text-amberbrand-500" aria-hidden="true" />
            <p className="text-sm font-semibold">অর্ডার লোড হচ্ছে...</p>
          </div>
        ) : ordersError ? (
          <div className="py-10 px-6 text-center text-rose-700 text-sm font-semibold">
            {ordersError}
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-14 text-center text-gray-500">
            <Inbox className="w-10 h-10 mx-auto text-gray-300 mb-2" aria-hidden="true" />
            <p className="font-semibold text-gray-700">কোনো অর্ডার পাওয়া যায়নি</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[920px]">
              <thead>
                <tr className="bg-forest-900 text-white text-xs font-bold">
                  <th className="py-3.5 px-4">অর্ডার / ট্র্যাকিং</th>
                  <th className="py-3.5 px-4">তারিখ</th>
                  <th className="py-3.5 px-4">কাস্টমার</th>
                  <th className="py-3.5 px-4">পণ্য(সমূহ)</th>
                  <th className="py-3.5 px-4">মোট বিল</th>
                  <th className="py-3.5 px-4">স্ট্যাটাস</th>
                  <th className="py-3.5 px-4 text-center">অ্যাকশন</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm">
                {filtered.map((order) => (
                  <tr key={order.id} className="hover:bg-gray-50 align-top">
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="font-bold text-forest-900 tabular-nums">
                        {order.orderId}
                      </div>
                      {order.trackingNumber && (
                        <div className="flex items-center gap-1 text-[11px] font-bold text-amberbrand-700 tabular-nums mt-0.5">
                          <span>{order.trackingNumber}</span>
                          <button
                            type="button"
                            onClick={() =>
                              void handleCopy(order.trackingNumber!, 'ট্র্যাকিং নম্বর')
                            }
                            aria-label="ট্র্যাকিং নম্বর কপি করুন"
                            className="p-0.5 hover:text-forest-900"
                          >
                            <Copy className="w-3 h-3" aria-hidden="true" />
                          </button>
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4 text-xs text-gray-600 whitespace-nowrap">
                      {formatOrderDate(order.createdAt)}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-bold text-gray-900">{order.customerName}</div>
                      <div className="text-xs text-gray-600 tabular-nums">
                        {order.customerPhone}
                      </div>
                      <div className="text-xs text-gray-500 truncate max-w-[180px]">
                        {order.customerAddress}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-xs text-gray-800 space-y-1">
                      {order.items.map((item) => (
                        <div key={`${order.id}-${getCartItemKey(item)}`}>
                          <span className="font-semibold">
                            {item.name} (×{item.qty})
                          </span>
                          {(item.selectedColor || item.selectedSize) && (
                            <span className="block text-[10px] text-gray-500">
                              {[item.selectedColor, item.selectedSize]
                                .filter(Boolean)
                                .join(' • ')}
                            </span>
                          )}
                        </div>
                      ))}
                    </td>
                    <td className="py-3 px-4 font-extrabold text-forest-900 whitespace-nowrap tabular-nums">
                      {formatBDT(order.totalAmount)}
                    </td>
                    <td className="py-3 px-4">
                      <select
                        disabled={busyId === order.id}
                        value={order.status}
                        onChange={(e) =>
                          void handleQuickStatusChange(
                            order,
                            e.target.value as OrderStatus,
                          )
                        }
                        aria-label={`${order.orderId} স্ট্যাটাস`}
                        className="text-xs font-bold px-2.5 py-1.5 rounded-lg border border-gray-300 bg-white disabled:opacity-50"
                      >
                        {ORDER_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          type="button"
                          onClick={() => openTrackModal(order)}
                          title="ট্র্যাক ও স্ট্যাটাস আপডেট"
                          aria-label={`${order.orderId} ট্র্যাক করুন`}
                          className="p-1.5 bg-emerald-50 hover:bg-emerald-100 text-forest-900 rounded-lg transition"
                        >
                          <Truck className="w-4 h-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setInvoiceOrder(order)}
                          title="ইনভয়েস / বক্স লেবেল প্রিন্ট"
                          aria-label={`${order.orderId} ইনভয়েস প্রিন্ট করুন`}
                          className="p-1.5 bg-amber-50 hover:bg-amber-100 text-amberbrand-700 rounded-lg transition"
                        >
                          <Printer className="w-4 h-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          disabled={busyId === order.id}
                          onClick={() => void handleDelete(order.id, order.orderId)}
                          title="মুছে ফেলুন"
                          aria-label={`${order.orderId} মুছে ফেলুন`}
                          className="p-1.5 text-rose-600 hover:bg-rose-50 disabled:opacity-50 rounded-lg transition"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {trackOrder && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="অর্ডার ট্র্যাক ও স্ট্যাটাস আপডেট"
          onClick={() => setTrackOrder(null)}
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl sm:rounded-3xl max-w-lg w-full shadow-2xl overflow-hidden max-h-[92dvh] flex flex-col animate-modal-in"
          >
            <div className="bg-forest-900 text-white px-5 py-4 flex items-center justify-between shrink-0">
              <div className="min-w-0">
                <h3 className="text-base font-bold flex items-center gap-2">
                  <Truck className="w-5 h-5 text-amberbrand-400" aria-hidden="true" />
                  অর্ডার ট্র্যাক ও স্ট্যাটাস আপডেট
                </h3>
                <p className="text-xs text-emerald-200 tabular-nums mt-0.5 truncate">
                  {trackOrder.orderId}
                  {trackOrder.trackingNumber ? ` • ${trackOrder.trackingNumber}` : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTrackOrder(null)}
                aria-label="বন্ধ করুন"
                className="w-8 h-8 rounded-full bg-forest-700 hover:bg-forest-600 flex items-center justify-center shrink-0"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <form
              onSubmit={handleSaveTrackUpdate}
              className="p-4 sm:p-6 space-y-4 overflow-y-auto"
            >
              {trackOrder.status !== 'Cancelled' && (
                <div className="grid grid-cols-4 gap-1.5 text-center bg-gray-50 border border-gray-200 rounded-xl p-3">
                  {TRACK_STEPS.map((st, idx) => {
                    const activeIdx = TRACK_STEPS.indexOf(trackOrder.status);
                    const done = idx <= activeIdx;
                    return (
                      <div key={st} className="flex flex-col items-center gap-1">
                        <div
                          className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                            done
                              ? 'bg-emerald-600 text-white'
                              : 'bg-gray-200 text-gray-500'
                          }`}
                        >
                          {done ? (
                            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                          ) : (
                            idx + 1
                          )}
                        </div>
                        <span
                          className={`text-[10px] font-bold ${
                            done ? 'text-forest-900' : 'text-gray-400'
                          }`}
                        >
                          {ORDER_STATUS_LABELS[st]}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}

              <div>
                <label
                  htmlFor="modal-order-status"
                  className="block text-xs font-bold text-gray-700 mb-1"
                >
                  নতুন স্ট্যাটাস *
                </label>
                <select
                  id="modal-order-status"
                  value={modalStatus}
                  onChange={(e) => setModalStatus(e.target.value as OrderStatus)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 bg-white outline-none text-sm font-bold"
                >
                  {ORDER_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st} ({ORDER_STATUS_LABELS[st]})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="modal-status-note"
                  className="block text-xs font-bold text-gray-700 mb-1"
                >
                  হিস্ট্রি নোট (ঐচ্ছিক)
                </label>
                <input
                  id="modal-status-note"
                  type="text"
                  maxLength={200}
                  value={modalNote}
                  onChange={(e) => setModalNote(e.target.value)}
                  placeholder="যেমন: Steadfast কুরিয়ারে হ্যান্ডওভার করা হয়েছে"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 outline-none text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor="modal-courier-note"
                  className="block text-xs font-bold text-gray-700 mb-1"
                >
                  কুরিয়ার নোট / Consignment ID (ক্রেতা দেখতে পাবেন)
                </label>
                <input
                  id="modal-courier-note"
                  type="text"
                  maxLength={300}
                  value={modalCourierNote}
                  onChange={(e) => setModalCourierNote(e.target.value)}
                  placeholder="যেমন: Pathao ID #123456"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 outline-none text-sm"
                />
              </div>

              {trackOrder.statusHistory && trackOrder.statusHistory.length > 0 && (
                <div className="bg-gray-50 border border-gray-200 rounded-xl p-3 space-y-1.5">
                  <p className="text-xs font-bold text-gray-700">স্ট্যাটাস ইতিহাস</p>
                  <div className="space-y-1 max-h-36 overflow-y-auto">
                    {[...trackOrder.statusHistory].reverse().map((h, i) => (
                      <div
                        key={`hist-${i}`}
                        className="flex justify-between gap-2 text-[11px] text-gray-600"
                      >
                        <span>
                          <strong className="text-gray-900">
                            {ORDER_STATUS_LABELS[h.status]}
                          </strong>
                          {h.note ? ` — ${h.note}` : ''}
                        </span>
                        <span className="shrink-0 tabular-nums">
                          {formatOrderDate(h.at)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex items-center gap-2 pt-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => {
                    const ord = trackOrder;
                    setTrackOrder(null);
                    setInvoiceOrder(ord);
                  }}
                  className="inline-flex items-center gap-1.5 bg-amber-100 hover:bg-amber-200 text-amberbrand-700 font-bold text-xs px-4 py-2.5 rounded-xl transition"
                >
                  <Printer className="w-4 h-4" aria-hidden="true" />
                  ইনভয়েস প্রিন্ট
                </button>
                <button
                  type="submit"
                  disabled={busyId === trackOrder.id}
                  className="flex-grow bg-forest-900 hover:bg-forest-700 disabled:opacity-50 text-white font-bold text-sm py-2.5 rounded-xl transition inline-flex items-center justify-center gap-2"
                >
                  {busyId === trackOrder.id && (
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  )}
                  আপডেট সেভ করুন
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <PrintableInvoice order={invoiceOrder} onClose={() => setInvoiceOrder(null)} />
    </div>
  );
}
