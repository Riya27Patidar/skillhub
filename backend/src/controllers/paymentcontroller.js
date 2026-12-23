import Course from "../models/Coursemodel.js";
import Order from "../models/Ordermodel.js";
import Enrollment from "../models/Enrollmentmodel.js";
import razorpay from "../config/razorpay.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { verifySignature, markOrderPaid, enrollUser } from "../services/paymentservice.js";

// POST /api/payment/create-order  (login zaroori)
export const createOrder = asyncHandler(async (req, res) => {
  const course = await Course.findOne({ _id: req.body.courseId, isPublished: true });
  if (!course) throw new ApiError(404, "Course not found");

  const existing = await Enrollment.findOne({
    user: req.user._id,
    course: course._id,
    status: "active",
  });
  if (existing) throw new ApiError(409, "You are already enrolled in this course");

  // Price hamesha DB se, frontend se kabhi nahi. Paise me convert.
  const amount = Math.round(course.price * 100);

  // Free course: Razorpay 0 amount allow nahi karta, seedha enroll
  if (amount === 0) {
    const order = await Order.create({
      user: req.user._id,
      course: course._id,
      amount: 0,
      status: "paid",
      paidAt: new Date(),
    });
    await enrollUser(order);
    return res.status(201).json({ success: true, free: true, message: "Enrolled successfully" });
  }

  // Pehle DB me pending order, phir Razorpay order
  const order = await Order.create({
    user: req.user._id,
    course: course._id,
    amount,
  });

  let razorpayOrder;
  try {
    razorpayOrder = await razorpay.orders.create({
      amount,
      currency: "INR",
      receipt: order._id.toString(),
      notes: { courseId: course._id.toString(), userId: req.user._id.toString() },
    });
  } catch (error) {
    await order.deleteOne(); // Razorpay fail hua to kachra order mat chhodo
    throw new ApiError(502, "Could not create payment order. Please try again.");
  }

  order.razorpayOrderId = razorpayOrder.id;
  await order.save();

  res.status(201).json({
    success: true,
    free: false,
    orderId: razorpayOrder.id,
    amount: razorpayOrder.amount,
    currency: razorpayOrder.currency,
    keyId: process.env.RAZORPAY_KEY_ID, // public key hai, bhejna safe
    courseTitle: course.title,
    user: { name: req.user.name, email: req.user.email },
  });
});

// POST /api/payment/verify  (login zaroori)
export const verifyPayment = asyncHandler(async (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

  // Order usi user ka hona chahiye jo request bhej raha hai
  const order = await Order.findOne({
    razorpayOrderId: razorpay_order_id,
    user: req.user._id,
  });
  if (!order) throw new ApiError(404, "Order not found");

  const isValid = verifySignature(
    `${razorpay_order_id}|${razorpay_payment_id}`,
    razorpay_signature,
    process.env.RAZORPAY_KEY_SECRET
  );
  if (!isValid) throw new ApiError(400, "Payment verification failed");

  const paidOrder = await markOrderPaid(order, razorpay_payment_id);

  res.status(200).json({
    success: true,
    message: "Payment successful. You are now enrolled.",
    courseId: paidOrder.course,
  });
});

// POST /api/payment/webhook  (public, par signature se protected)
export const handleWebhook = asyncHandler(async (req, res) => {
  const signature = req.headers["x-razorpay-signature"];

  // Raw body se signature check (parsed JSON se nahi)
  if (!req.rawBody || !verifySignature(req.rawBody, signature, process.env.RAZORPAY_WEBHOOK_SECRET)) {
    throw new ApiError(400, "Invalid webhook signature");
  }

  const { event, payload } = req.body;

  if (event === "payment.captured") {
    const payment = payload?.payment?.entity;
    if (payment?.order_id) {
      const order = await Order.findOne({ razorpayOrderId: payment.order_id });
      // Amount bhi match karo, tabhi enroll
      if (order && order.amount === payment.amount) {
        await markOrderPaid(order, payment.id);
      }
    }
  }

  // Baaki events par bhi 200, warna Razorpay baar baar retry karta rahega
  res.status(200).json({ received: true });
});

// GET /api/payment/status/:courseId  (login zaroori)
export const getEnrollmentStatus = asyncHandler(async (req, res) => {
  const enrollment = await Enrollment.findOne({
    user: req.user._id,
    course: req.params.courseId,
    status: "active",
  }).select("_id");

  res.status(200).json({ success: true, enrolled: Boolean(enrollment) });
});