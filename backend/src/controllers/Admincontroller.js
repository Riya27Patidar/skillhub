import User from "../models/Usermodel.js";
import Course from "../models/Coursemodel.js";
import Order from "../models/Ordermodel.js";
import Enrollment from "../models/Enrollmentmodel.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import escapeRegex from "../utils/escapeRegex.js";
import getPagination, { buildPagination } from "../utils/pagination.js";

// GET /api/admin/stats
export const getStats = asyncHandler(async (req, res) => {
  const [totalStudents, totalCourses, publishedCourses, revenueResult, recentOrders] =
    await Promise.all([
      User.countDocuments({ role: "student" }),
      Course.countDocuments(),
      Course.countDocuments({ isPublished: true }),
      Order.aggregate([
        { $match: { status: "paid" } },
        { $group: { _id: null, totalRevenue: { $sum: "$amount" }, paidOrders: { $sum: 1 } } },
      ]),
      Order.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .populate("user", "name email")
        .populate("course", "title")
        .select("user course amount status createdAt")
        .lean(),
    ]);

  res.status(200).json({
    success: true,
    stats: {
      totalStudents,
      totalCourses,
      publishedCourses,
      paidOrders: revenueResult[0]?.paidOrders || 0,
      totalRevenue: revenueResult[0]?.totalRevenue || 0, // paise me
    },
    recentOrders,
  });
});

// GET /api/admin/students
export const getStudents = asyncHandler(async (req, res) => {
  const { search } = req.query;
  const { page, limit, skip } = getPagination(req.query);

  const filter = { role: "student" };
  if (search) {
    const pattern = new RegExp(escapeRegex(search), "i");
    filter.$or = [{ name: pattern }, { email: pattern }];
  }

  const [students, total] = await Promise.all([
    User.find(filter)
      .select("name email isBlocked createdAt")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    User.countDocuments(filter),
  ]);

  // In students ke active enrollments ek hi query me (N+1 se bachav)
  const enrollments = await Enrollment.find({
    user: { $in: students.map((s) => s._id) },
    status: "active",
  })
    .populate("course", "title")
    .select("user course")
    .lean();

  const coursesByUser = new Map();
  enrollments.forEach((e) => {
    if (!e.course) return; // course delete ho chuka ho
    const key = e.user.toString();
    if (!coursesByUser.has(key)) coursesByUser.set(key, []);
    coursesByUser.get(key).push({ _id: e.course._id, title: e.course.title });
  });

  const data = students.map((student) => ({
    ...student,
    courses: coursesByUser.get(student._id.toString()) || [],
  }));

  res.status(200).json({
    success: true,
    students: data,
    pagination: buildPagination(total, page, limit),
  });
});

// PATCH /api/admin/students/:id/block   body: { isBlocked: true | false }
export const setStudentBlocked = asyncHandler(async (req, res) => {
  // role: "student" ki shart se admin ko block karna impossible
  const student = await User.findOne({ _id: req.params.id, role: "student" });
  if (!student) throw new ApiError(404, "Student not found");

  student.isBlocked = req.body.isBlocked;
  await student.save();

  res.status(200).json({
    success: true,
    message: student.isBlocked ? "Student blocked" : "Student unblocked",
    student: { _id: student._id, name: student.name, isBlocked: student.isBlocked },
  });
});

// GET /api/admin/orders
export const getOrders = asyncHandler(async (req, res) => {
  const { search, status } = req.query;
  const { page, limit, skip } = getPagination(req.query);

  const filter = {};
  if (status) filter.status = status;

  if (search) {
    const pattern = new RegExp(escapeRegex(search), "i");

    // Search: student ka naam/email, course ka title, ya Razorpay ids
    const [users, courses] = await Promise.all([
      User.find({ $or: [{ name: pattern }, { email: pattern }] }).select("_id").lean(),
      Course.find({ title: pattern }).select("_id").lean(),
    ]);

    filter.$or = [
      { user: { $in: users.map((u) => u._id) } },
      { course: { $in: courses.map((c) => c._id) } },
      { razorpayOrderId: pattern },
      { razorpayPaymentId: pattern },
    ];
  }

  const [orders, total] = await Promise.all([
    Order.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("user", "name email")
      .populate("course", "title")
      .select("user course amount currency status razorpayOrderId razorpayPaymentId paidAt createdAt")
      .lean(),
    Order.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    orders,
    pagination: buildPagination(total, page, limit),
  });
});