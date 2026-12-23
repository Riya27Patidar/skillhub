import { body,param } from "express-validator";

export const createOrderValidator = [
  body("courseId").isMongoId().withMessage("Valid courseId is required"),
];

export const verifyPaymentValidator = [
  body("razorpay_order_id").isString().notEmpty().withMessage("razorpay_order_id is required"),
  body("razorpay_payment_id").isString().notEmpty().withMessage("razorpay_payment_id is required"),
  body("razorpay_signature").isString().notEmpty().withMessage("razorpay_signature is required"),
];
export const courseIdParamValidator = [
  param("courseId").isMongoId().withMessage("Valid courseId is required"),
];