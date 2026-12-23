import { Router } from "express";
import { createOrder, verifyPayment, handleWebhook,getEnrollmentStatus } from "../controllers/paymentcontroller.js";
import { protect } from "../middlewares/Authmiddleware.js";
import validate from "../middlewares/Validatemiddleware.js";
import {
  createOrderValidator,
  verifyPaymentValidator,
  courseIdParamValidator
} from "../validators/paymentvalidator.js";

const router = Router();

router.post("/create-order", protect, createOrderValidator, validate, createOrder);
router.post("/verify", protect, verifyPaymentValidator, validate, verifyPayment);

// Login nahi, kyunki Razorpay ka server call karta hai. Security signature se.
router.post("/webhook", handleWebhook);
router.get("/status/:courseId", protect, courseIdParamValidator, validate, getEnrollmentStatus);
export default router;