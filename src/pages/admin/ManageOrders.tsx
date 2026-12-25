import { useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Inbox, Loader2, RefreshCw, Search, Trash2 } from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { deleteOrder, updateOrderStatus } from '../../lib/firestoreQueries';
import { formatBDT, formatOrderDate } from '../../lib/format';
import {
  ORDER_STATUSES,
  ORDER_STATUS_LABELS,
  type OrderStatus,
} from '../../types';
import type { AdminOutletContext } from './AdminLayout';

export function ManageOrders() {
  const { orders, ordersLoading, ordersError, refreshOrders } =
    useOutletContext<AdminOutletContext>();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | OrderStatus>('ALL');
  const [busyId, setBusyId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((order) => {
      const matchStatus = statusFilter === 'ALL' || order.status === statusFilter;
      const matchQuery =
        !q ||
        order.orderId.toLowerCase().includes(q) ||
        order.customerName.toLowerCase().includes(q) ||
        order.customerPhone.includes(q);
      return matchStatus && matchQuery;
    });
  }, [orders, search, statusFilter]);

  const handleStatusChange = async (id: string, nextStatus: OrderStatus) => {
    setBusyId(id);
    try {
      await updateOrderStatus(id, nextStatus);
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
      <div className="bg-white p-4 rounded-2xl border border-gray-200 flex flex-col sm:flex-row gap-3 justify-between">
        <div className="relative flex-grow max-w-md">
          <Search
            className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="অর্ডার আইডি, নাম বা ফোন নম্বর দিয়ে খুঁজুন..."
            aria-label="অর্ডার খুঁজুন"
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-300 focus:border-forest-700 outline-none text-sm"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'ALL' | OrderStatus)}
            aria-label="অর্ডার স্ট্যাটাস ফিল্টার"
            className="px-4 py-2 rounded-xl border border-gray-300 focus:border-forest-700 outline-none text-sm bg-white font-semibold"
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
            className="p-2.5 rounded-xl border border-gray-300 hover:bg-gray-50 text-gray-700 transition"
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
            <table className="w-full text-left border-collapse min-w-[820px]">
              <thead>
                <tr className="bg-forest-900 text-white text-xs font-bold">
                  <th className="py-3.5 px-4">অর্ডার আইডি</th>
                  <th className="py-3.5 px-4">তারিখ</th>
                  <th className="py-3.5 px-4">কাস্টমার</th>
                  <th className="py-3.5 px-4">পণ্য(সমূহ)</th>
                  <th className="py-3.5 px-4">মোট বিল</th>
                  <th className="py-3.5 px-4">স্ট্যাটাস</th>
                  <th className="py-3.5 px-4 text-center">মুছুন</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm">
                {filtered.map((order) => (
                  <tr key={order.id} className="hover:bg-gray-50">
                    <td className="py-3 px-4 font-bold text-forest-900 whitespace-nowrap tabular-nums">
                      {order.orderId}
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
                    <td className="py-3 px-4 text-xs text-gray-800 space-y-0.5">
                      {order.items.map((item) => (
                        <div key={`${order.id}-${item.productId}`}>
                          {item.name} (×{item.qty})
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
                          void handleStatusChange(order.id, e.target.value as OrderStatus)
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
                    <td className="py-3 px-4 text-center">
                      <button
                        type="button"
                        disabled={busyId === order.id}
                        onClick={() => void handleDelete(order.id, order.orderId)}
                        aria-label={`${order.orderId} মুছে ফেলুন`}
                        className="text-rose-600 hover:bg-rose-50 disabled:opacity-50 p-1.5 rounded-lg transition"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
