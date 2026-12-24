import { useEffect, useState } from "react";
import api from "../../api/axios";
import Pagination from "../../components/Pagination";
import Spinner from "../../components/Spinner";
import StatusBadge from "../../components/StatusBadge";
import useDebounce from "../../hooks/useDebounce";
import getErrorMessage from "../../utils/getErrorMessage";
import { formatDate, formatMoney } from "../../utils/formatters";

const STATUSES = ["", "paid", "pending", "failed", "refunded"];

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [searchText, setSearchText] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const search = useDebounce(searchText);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");

    const params = { page, limit: 10 };
    if (search) params.search = search;
    if (status) params.status = status;

    api
      .get("/admin/orders", { params })
      .then((res) => {
        if (cancelled) return;
        setOrders(res.data.orders);
        setPagination(res.data.pagination);
      })
      .catch((err) => !cancelled && setError(getErrorMessage(err)))
      .finally(() => !cancelled && setLoading(false));

    return () => {
      cancelled = true;
    };
  }, [search, status, page]);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-extrabold text-slate-900">Orders</h1>

      <div className="flex flex-wrap gap-3">
        <input
          value={searchText}
          onChange={(e) => {
            setSearchText(e.target.value);
            setPage(1);
          }}
          placeholder="Search student, course or payment id..."
          className="glass-input max-w-md flex-1"
        />
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className="glass-input !w-auto min-w-[10rem]"
        >
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s ? s[0].toUpperCase() + s.slice(1) : "All statuses"}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <p className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600">
          {error}
        </p>
      )}

      {loading ? (
        <Spinner />
      ) : orders.length === 0 ? (
        <p className="glass rounded-3xl p-10 text-center text-slate-500">No orders found.</p>
      ) : (
        <>
          <div className="glass overflow-x-auto rounded-3xl">
            <table className="w-full text-left text-sm">
              <thead className="text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-4">Student</th>
                  <th className="px-6 py-4">Course</th>
                  <th className="px-6 py-4">Amount</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Payment id</th>
                  <th className="px-6 py-4">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/60">
                {orders.map((order) => (
                  <tr key={order._id}>
                    <td className="px-6 py-4">
                      <p className="font-medium text-slate-900">
                        {order.user?.name || "Deleted user"}
                      </p>
                      <p className="text-xs text-slate-500">{order.user?.email}</p>
                    </td>
                    <td className="px-6 py-4 text-slate-700">
                      {order.course?.title || "Deleted course"}
                    </td>
                    <td className="px-6 py-4 font-medium text-slate-900">
                      {formatMoney(order.amount)}
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={order.status} />
                    </td>
                    <td className="px-6 py-4 font-mono text-xs text-slate-500">
                      {order.razorpayPaymentId || "-"}
                    </td>
                    <td className="px-6 py-4 text-slate-500">{formatDate(order.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            onChange={setPage}
          />
        </>
      )}
    </div>
  );
};

export default Orders;