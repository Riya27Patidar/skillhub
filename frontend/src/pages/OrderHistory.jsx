import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import Pagination from "../components/Pagination";
import Spinner from "../components/Spinner";
import StatusBadge from "../components/StatusBadge";
import getErrorMessage from "../utils/getErrorMessage";
import { formatDate, formatMoney } from "../utils/formatters";

const OrderHistory = () => {
  const [orders, setOrders] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    api
      .get("/orders/my", { params: { page, limit: 8 } })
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
  }, [page]);

  if (loading) return <Spinner />;

  return (
    <div>
      <h1 className="text-3xl font-extrabold text-slate-900">Order history</h1>

      {error && (
        <p className="mt-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600">
          {error}
        </p>
      )}

      {!error && orders.length === 0 ? (
        <div className="glass mt-6 rounded-3xl p-10 text-center">
          <p className="text-slate-600">You have no orders yet.</p>
          <Link to="/courses" className="btn-primary mt-5 inline-block">
            Browse courses
          </Link>
        </div>
      ) : (
        <>
          <div className="mt-6 space-y-4">
            {orders.map((order) => (
              <div
                key={order._id}
                className="glass flex flex-wrap items-center gap-4 rounded-3xl p-4"
              >
                <div className="h-16 w-28 shrink-0 overflow-hidden rounded-xl bg-violet-100">
                  {order.course?.thumbnail?.url && (
                    <img
                      src={order.course.thumbnail.url}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-slate-900">
                    {order.course?.title || "Deleted course"}
                  </p>
                  <p className="text-xs text-slate-500">
                    {formatDate(order.createdAt)}
                    {order.razorpayPaymentId && ` · ${order.razorpayPaymentId}`}
                  </p>
                </div>

                <div className="text-right">
                  <p className="font-bold text-slate-900">{formatMoney(order.amount)}</p>
                  <StatusBadge status={order.status} />
                </div>
              </div>
            ))}
          </div>

          {pagination && (
            <Pagination
              page={pagination.page}
              totalPages={pagination.totalPages}
              onChange={setPage}
            />
          )}
        </>
      )}
    </div>
  );
};

export default OrderHistory;