import { body } from "express-validator";

export const createLectureValidator = [
  body("title").trim().isLength({ min: 2, max: 150 }).withMessage("Title must be 2-150 characters"),
  body("isPreview").optional().isBoolean().withMessage("isPreview must be true or false").toBoolean(),
  body("order").optional().isInt({ min: 0 }).withMessage("Order must be a number, 0 or more").toInt(),
];

export const updateLectureValidator = [
  body("title").optional().trim().isLength({ min: 2, max: 150 }).withMessage("Title must be 2-150 characters"),
  body("isPreview").optional().isBoolean().withMessage("isPreview must be true or false").toBoolean(),
  body("order").optional().isInt({ min: 0 }).withMessage("Order must be a number, 0 or more").toInt(),
];