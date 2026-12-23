import { body,param } from "express-validator";

export const createSectionValidator = [
  body("title").trim().isLength({ min: 2, max: 100 }).withMessage("Title must be 2-100 characters"),
  body("order").optional().isInt({ min: 0 }).withMessage("Order must be a number, 0 or more").toInt(),
];

export const updateSectionValidator = [
  body("title").optional().trim().isLength({ min: 2, max: 100 }).withMessage("Title must be 2-100 characters"),
  body("order").optional().isInt({ min: 0 }).withMessage("Order must be a number, 0 or more").toInt(),
];

