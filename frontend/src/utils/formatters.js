export const formatPrice = (price) =>
  price === 0 ? "Free" : `₹${Number(price).toLocaleString("en-IN")}`;

export const formatDuration = (seconds = 0) => {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m`;
  return `${s}s`;
};

// Backend paise me deta hai (49900), screen par rupees (₹499)
export const formatMoney = (paise = 0) =>
  `₹${(paise / 100).toLocaleString("en-IN")}`;

export const formatDate = (date) =>
  date
    ? new Date(date).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "-";