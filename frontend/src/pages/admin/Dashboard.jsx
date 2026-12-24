import { useEffect, useState } from "react";
import api from "../../api/axios";
import Spinner from "../../components/Spinner";
import StatusBadge from "../../components/StatusBadge";
import getErrorMessage from "../../utils/getErrorMessage";
import { formatDate, formatMoney } from "../../utils/formatters";

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/admin/stats")
      .then((res) => setData(res.data))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner />;

  if (error) {
    return (
      <p className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600">
        {error}
      </p>
    );
  }

  const { stats, recentOrders } = data;

  const cards = [
    { label: "Total students", value: stats.totalStudents },
    {
      label: "Courses",
      value: stats.totalCourses,
      hint: `${stats.publishedCourses} published`,
    },
    { label: "Paid orders", value: stats.paidOrders },
    { label: "Total revenue", value: formatMoney(stats.totalRevenue) },
  ];

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-extrabold text-slate-900">Dashboard</h1>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <div key={card.label} className="glass rounded-3xl p-5">
            <p className="text-sm text-slate-500">{card.label}</p>
            <p className="mt-2 text-3xl font-extrabold text-slate-900">{card.value}</p>
            {card.hint && <p className="mt-1 text-xs text-slate-500">{card.hint}</p>}
          </div>
        ))}
      </div>

      <div className="glass overflow-hidden rounded-3xl">
        <h2 className="px-6 pt-5 text-lg font-bold text-slate-900">Recent orders</h2>

        {recentOrders.length === 0 ? (
          <p className="p-6 text-sm text-slate-500">No orders yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="mt-3 w-full text-left text-sm">
              <thead className="text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-3">Student</th>
                  <th className="px-6 py-3">Course</th>
                  <th className="px-6 py-3">Amount</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/60">
                {recentOrders.map((order) => (
                  <tr key={order._id}>
                    <td className="px-6 py-3 text-slate-800">
                      {order.user?.name || "Deleted user"}
                    </td>
                    <td className="px-6 py-3 text-slate-600">
                      {order.course?.title || "Deleted course"}
                    </td>
                    <td className="px-6 py-3 font-medium text-slate-800">
                      {formatMoney(order.amount)}
                    </td>
                    <td className="px-6 py-3">
                      <StatusBadge status={order.status} />
                    </td>
                    <td className="px-6 py-3 text-slate-500">{formatDate(order.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;