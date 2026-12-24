import { body, param, query } from "express-validator";

const pageLimit = [
  query("page").optional().isInt({ min: 1 }).withMessage("page must be 1 or more"),
  query("limit").optional().isInt({ min: 1, max: 50 }).withMessage("limit must be between 1 and 50"),
  query("search").optional().trim().isLength({ max: 100 }).withMessage("Search text is too long"),
];

export const listStudentsValidator = [...pageLimit];

export const listOrdersValidator = [
  ...pageLimit,
  query("status")
    .optional()
    .isIn(["pending", "paid", "failed", "refunded"])
    .withMessage("Invalid status"),
];

export const listMyOrdersValidator = [
  query("page").optional().isInt({ min: 1 }).withMessage("page must be 1 or more"),
  query("limit").optional().isInt({ min: 1, max: 50 }).withMessage("limit must be between 1 and 50"),
];

export const blockStudentValidator = [
  param("id").isMongoId().withMessage("Valid student id is required"),
  body("isBlocked").isBoolean().withMessage("isBlocked must be true or false").toBoolean(),
];