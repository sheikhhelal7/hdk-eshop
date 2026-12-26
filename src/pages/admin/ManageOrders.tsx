import { useMemo, useState, type FormEvent } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  CheckCircle2,
  Copy,
  Download,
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
const RUNNING_STATUSES: OrderStatus[] = ['Pending', 'Confirmed', 'Shipped'];

type StatusFilterValue = 'ALL' | 'RUNNING' | OrderStatus;

function csvEscape(value: string | number | undefined): string {
  const str = String(value ?? '');
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function ManageOrders() {
  const { orders, ordersLoading, ordersError, refreshOrders } =
    useOutletContext<AdminOutletContext>();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilterValue>('ALL');
  const [busyId, setBusyId] = useState<string | null>(null);

  const [invoiceOrder, setInvoiceOrder] = useState<Order | null>(null);
  const [reportOpen, setReportOpen] = useState(false);
  const [trackOrder, setTrackOrder] = useState<Order | null>(null);
  const [modalStatus, setModalStatus] = useState<OrderStatus>('Pending');
  const [modalNote, setModalNote] = useState('');
  const [modalCourierNote, setModalCourierNote] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((order) => {
      const matchStatus =
        statusFilter === 'ALL'
          ? true
          : statusFilter === 'RUNNING'
            ? RUNNING_STATUSES.includes(order.status)
            : order.status === statusFilter;
      const matchQuery =
        !q ||
        (order.trackingNumber ?? '').toLowerCase().includes(q) ||
        order.orderId.toLowerCase().includes(q) ||
        order.customerName.toLowerCase().includes(q) ||
        order.customerPhone.includes(q);
      return matchStatus && matchQuery;
    });
  }, [orders, search, statusFilter]);

  const filteredTotalAmount = useMemo(
    () => filtered.reduce((sum, o) => sum + o.totalAmount, 0),
    [filtered],
  );

  const activeFilterLabel =
    statusFilter === 'ALL'
      ? 'সকল অর্ডার'
      : statusFilter === 'RUNNING'
        ? 'চলমান অর্ডার (Pending / Confirmed / Shipped)'
        : `${statusFilter} (${ORDER_STATUS_LABELS[statusFilter]})`;

  const handleCopy = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast(`${label} কপি হয়েছে!`);
    } catch {
      showToast('কপি করা যায়নি।', 'error');
    }
  };

  const handleExportCsv = () => {
    if (filtered.length === 0) {
      showToast('এক্সপোর্ট করার মতো কোনো অর্ডার নেই।', 'error');
      return;
    }
    const headers = [
      'Order ID',
      'Tracking Number',
      'Date',
      'Status',
      'Customer Name',
      'Phone',
      'Address',
      'Delivery Area',
      'Delivery Charge',
      'Items',
      'Subtotal',
      'Total Amount (COD)',
      'Courier Note',
    ];
    const rows = filtered.map((order) => {
      const subtotal = order.items.reduce(
        (sum, item) => sum + item.price * item.qty,
        0,
      );
      const itemsSummary = order.items
        .map((item) => {
          const variant = [item.selectedColor, item.selectedSize]
            .filter(Boolean)
            .join('/');
          return `${item.name}${variant ? ` [${variant}]` : ''} x${item.qty}`;
        })
        .join(' | ');
      return [
        order.orderId,
        order.trackingNumber || order.orderId,
        formatOrderDate(order.createdAt),
        order.status,
        order.customerName,
        order.customerPhone,
        order.customerAddress,
        order.deliveryArea,
        order.deliveryCharge,
        itemsSummary,
        subtotal,
        order.totalAmount,
        order.courierNote || '',
      ]
        .map(csvEscape)
        .join(',');
    });

    // UTF-8 BOM ensures Excel renders Bangla characters correctly
    const csv = `\uFEFF${headers.map(csvEscape).join(',')}\r\n${rows.join('\r\n')}`;
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const dateStamp = new Date().toISOString().slice(0, 10);
    const scope = statusFilter.toLowerCase();
    a.href = url;
    a.download = `hdk-orders-${scope}-${dateStamp}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(`${filtered.length}টি অর্ডার CSV ফাইলে ডাউনলোড হয়েছে!`);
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
      <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-gray-200 space-y-3">
        <div className="flex flex-col sm:flex-row gap-3 justify-between">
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
              onChange={(e) => setStatusFilter(e.target.value as StatusFilterValue)}
              aria-label="অর্ডার স্ট্যাটাস ফিল্টার"
              className="flex-grow sm:flex-grow-0 px-3.5 py-2 rounded-xl border border-gray-300 focus:border-forest-700 outline-none text-sm bg-white font-semibold"
            >
              <option value="ALL">সকল স্ট্যাটাস</option>
              <option value="RUNNING">চলমান অর্ডার (Pending/Confirmed/Shipped)</option>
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

        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-gray-100">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-gray-600 tabular-nums">
            <button
              type="button"
              onClick={() =>
                setStatusFilter((prev) => (prev === 'RUNNING' ? 'ALL' : 'RUNNING'))
              }
              className={`px-3 py-1 rounded-full border font-bold transition ${
                statusFilter === 'RUNNING'
                  ? 'bg-amberbrand-500 text-white border-amberbrand-500'
                  : 'bg-gray-50 text-forest-900 border-gray-200 hover:border-amberbrand-500'
              }`}
            >
              চলমান অর্ডার ({orders.filter((o) => RUNNING_STATUSES.includes(o.status)).length})
            </button>
            <span>
              ফিল্টারকৃত: <strong>{filtered.length}টি</strong> • মোট:{' '}
              <strong>{formatBDT(filteredTotalAmount)}</strong>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={filtered.length === 0}
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 bg-forest-900 hover:bg-forest-700 disabled:opacity-40 text-white font-bold text-xs px-3.5 py-2 rounded-xl transition"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              CSV এক্সপোর্ট
            </button>
            <button
              type="button"
              disabled={filtered.length === 0}
              onClick={() => setReportOpen(true)}
              className="inline-flex items-center gap-1.5 bg-amberbrand-500 hover:bg-amberbrand-600 disabled:opacity-40 text-white font-bold text-xs px-3.5 py-2 rounded-xl transition"
            >
              <Printer className="w-3.5 h-3.5" aria-hidden="true" />
              তালিকা প্রিন্ট
            </button>
          </div>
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

      {reportOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="প্রিন্টেবল অর্ডার তালিকা"
          onClick={() => setReportOpen(false)}
          className="fixed inset-0 z-[70] bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto print-invoice-root"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl max-h-[94dvh] flex flex-col overflow-hidden print:shadow-none print:max-h-none print:rounded-none print:max-w-none"
          >
            <div className="no-print bg-forest-900 text-white px-5 py-3.5 flex items-center justify-between gap-2 shrink-0">
              <span className="font-bold text-sm sm:text-base">
                অর্ডার তালিকা প্রিন্ট ({filtered.length}টি)
              </span>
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
                  onClick={() => setReportOpen(false)}
                  aria-label="বন্ধ করুন"
                  className="w-8 h-8 rounded-full bg-forest-700 hover:bg-forest-600 flex items-center justify-center"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="p-5 sm:p-6 overflow-y-auto bg-white text-gray-900 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b-2 border-forest-900 pb-3">
                <div>
                  <h2 className="text-xl font-extrabold text-forest-900">
                    HDK E-Shop — অর্ডার রিপোর্ট
                  </h2>
                  <p className="text-xs text-gray-600 mt-0.5">
                    ফিল্টার: <strong>{activeFilterLabel}</strong>
                    {search.trim() ? ` • সার্চ: "${search.trim()}"` : ''}
                  </p>
                </div>
                <div className="text-right text-xs tabular-nums">
                  <p className="font-bold">মোট অর্ডার: {filtered.length}টি</p>
                  <p className="font-extrabold text-forest-900 text-sm">
                    মোট COD বিল: {formatBDT(filteredTotalAmount)}
                  </p>
                  <p className="text-gray-500">
                    প্রিন্টের তারিখ: {formatOrderDate(new Date())}
                  </p>
                </div>
              </div>

              <table className="w-full text-[11px] border-collapse border border-gray-300">
                <thead>
                  <tr className="bg-gray-100 text-left">
                    <th className="border border-gray-300 p-2">#</th>
                    <th className="border border-gray-300 p-2">অর্ডার / ট্র্যাকিং</th>
                    <th className="border border-gray-300 p-2">কাস্টমার ও ঠিকানা</th>
                    <th className="border border-gray-300 p-2">পণ্যসমূহ</th>
                    <th className="border border-gray-300 p-2 text-right">COD বিল</th>
                    <th className="border border-gray-300 p-2 text-center">স্ট্যাটাস</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((order, idx) => (
                    <tr key={`rep-${order.id}`} className="align-top">
                      <td className="border border-gray-300 p-2 tabular-nums">
                        {idx + 1}
                      </td>
                      <td className="border border-gray-300 p-2 whitespace-nowrap tabular-nums">
                        <p className="font-bold">{order.orderId}</p>
                        {order.trackingNumber && (
                          <p className="text-[10px] text-gray-600">
                            {order.trackingNumber}
                          </p>
                        )}
                      </td>
                      <td className="border border-gray-300 p-2">
                        <p className="font-bold">{order.customerName}</p>
                        <p className="tabular-nums font-semibold">
                          {order.customerPhone}
                        </p>
                        <p className="text-[10px] text-gray-700">
                          {order.customerAddress} ({order.deliveryArea === 'Inside Dhaka' ? 'ঢাকা' : 'বাইরে'})
                        </p>
                      </td>
                      <td className="border border-gray-300 p-2 space-y-0.5">
                        {order.items.map((item) => (
                          <p key={`rep-${order.id}-${getCartItemKey(item)}`}>
                            {item.name}
                            {item.selectedColor || item.selectedSize
                              ? ` (${[item.selectedColor, item.selectedSize]
                                  .filter(Boolean)
                                  .join('/')})`
                              : ''}{' '}
                            ×{item.qty}
                          </p>
                        ))}
                        {order.courierNote && (
                          <p className="text-[10px] font-semibold text-gray-700">
                            নোট: {order.courierNote}
                          </p>
                        )}
                      </td>
                      <td className="border border-gray-300 p-2 text-right font-extrabold tabular-nums whitespace-nowrap">
                        {formatBDT(order.totalAmount)}
                      </td>
                      <td className="border border-gray-300 p-2 text-center font-bold whitespace-nowrap">
                        {ORDER_STATUS_LABELS[order.status]}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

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
