const STYLES = {
  paid: "bg-emerald-100 text-emerald-700",
  pending: "bg-amber-100 text-amber-700",
  failed: "bg-red-100 text-red-700",
  refunded: "bg-slate-200 text-slate-700",
};

const StatusBadge = ({ status }) => (
  <span
    className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${
      STYLES[status] || STYLES.refunded
    }`}
  >
    {status}
  </span>
);

export default StatusBadge;