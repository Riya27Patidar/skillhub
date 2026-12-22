import "dotenv/config";
import crypto from "crypto";

// Use: node src/scripts/simulateWebhook.js <razorpayOrderId> <amountInPaise>
const [orderId, amount] = process.argv.slice(2);
if (!orderId || !amount) {
  console.log("Usage: node src/scripts/simulateWebhook.js <orderId> <amountInPaise>");
  process.exit(1);
}

const body = JSON.stringify({
  event: "payment.captured",
  payload: {
    payment: { entity: { id: `pay_test_${orderId.slice(-8)}`, order_id: orderId, amount: Number(amount) } },
  },
});

const signature = crypto
  .createHmac("sha256", process.env.RAZORPAY_WEBHOOK_SECRET)
  .update(body)
  .digest("hex");

const res = await fetch("http://localhost:5000/api/payment/webhook", {
  method: "POST",
  headers: { "Content-Type": "application/json", "x-razorpay-signature": signature },
  body,
});
console.log(res.status, await res.text());