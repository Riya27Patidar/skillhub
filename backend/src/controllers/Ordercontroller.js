import Order from "../models/Ordermodel.js";
import asyncHandler from "../utils/asyncHandler.js";
import getPagination, { buildPagination } from "../utils/pagination.js";

// GET /api/orders/my  (login zaroori)
export const getMyOrders = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);

  // Hamesha sirf logged-in user ke orders
  const filter = { user: req.user._id };

  const [orders, total] = await Promise.all([
    Order.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("course", "title thumbnail.url")
      .select("course amount currency status razorpayPaymentId paidAt createdAt")
      .lean(),
    Order.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    orders,
    pagination: buildPagination(total, page, limit),
  });
});