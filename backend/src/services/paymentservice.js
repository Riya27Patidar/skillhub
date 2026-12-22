import crypto from "crypto";
import Order from "../models/Ordermodel.js";
import Enrollment from "../models/Enrollmentmodel.js";

// HMAC SHA256 signature check (payment verify aur webhook dono use karte hain)
export const verifySignature = (payload, signature, secret) => {
  if (!secret || !signature) return false;

  const expected = crypto.createHmac("sha256", secret).update(payload).digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(String(signature));

  // timingSafeEqual ko barabar length chahiye
  return a.length === b.length && crypto.timingSafeEqual(a, b);
};

// Enrollment banao, ya already hai to sirf active kar do. Duplicate kabhi nahi banega.
export const enrollUser = async (order) => {
  const upsert = () =>
    Enrollment.findOneAndUpdate(
      { user: order.user, course: order.course },
      {
        $set: { status: "active" },
        $setOnInsert: { enrolledAt: new Date(), order: order._id },
      },
      { upsert: true, new: true }
    );

  try {
    return await upsert();
  } catch (error) {
    // Do requests ek saath aayi (verify + webhook), ek ko duplicate key mila: dobara try
    if (error.code === 11000) return upsert();
    throw error;
  }
};

// Order ko paid mark karo aur enroll karo. Kitni bhi baar chalao, result ek hi.
export const markOrderPaid = async (order, paymentId) => {
  // Sirf "pending" order hi paid banega. Ye ek atomic operation hai.
  const updated = await Order.findOneAndUpdate(
    { _id: order._id, status: "pending" },
    { $set: { status: "paid", razorpayPaymentId: paymentId, paidAt: new Date() } },
    { new: true }
  );

  // updated null ho to matlab pehle hi paid ho chuka (dusri request ne kar diya)
  const finalOrder = updated || (await Order.findById(order._id));

  if (finalOrder.status === "paid") {
    await enrollUser(finalOrder);
  }
  return finalOrder;
};