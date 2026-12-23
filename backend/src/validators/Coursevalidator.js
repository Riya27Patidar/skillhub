import { body , query } from "express-validator";

export const createCourseValidator = [
  body("title").trim().isLength({ min: 3, max: 100 }).withMessage("Title must be 3-100 characters"),
  body("description").trim().isLength({ min: 10 }).withMessage("Description must be at least 10 characters"),
  body("price").isFloat({ min: 0 }).withMessage("Price must be a number, 0 or more"),
  body("category").trim().notEmpty().withMessage("Category is required"),
  body("level")
    .optional()
    .isIn(["beginner", "intermediate", "advanced"])
    .withMessage("Level must be beginner, intermediate or advanced"),
];

export const updateCourseValidator = [
  body("title").optional().trim().isLength({ min: 3, max: 100 }).withMessage("Title must be 3-100 characters"),
  body("description").optional().trim().isLength({ min: 10 }).withMessage("Description must be at least 10 characters"),
  body("price").optional().isFloat({ min: 0 }).withMessage("Price must be a number, 0 or more"),
  body("category").optional().trim().notEmpty().withMessage("Category cannot be empty"),
  body("level")
    .optional()
    .isIn(["beginner", "intermediate", "advanced"])
    .withMessage("Level must be beginner, intermediate or advanced"),
];

export const listCoursesValidator = [
  query("page").optional().isInt({ min: 1 }).withMessage("page must be 1 or more"),
  query("limit").optional().isInt({ min: 1, max: 50 }).withMessage("limit must be between 1 and 50"),
  query("minPrice").optional().isFloat({ min: 0 }).withMessage("minPrice must be 0 or more"),
  query("maxPrice").optional().isFloat({ min: 0 }).withMessage("maxPrice must be 0 or more"),
  query("level")
    .optional()
    .isIn(["beginner", "intermediate", "advanced"])
    .withMessage("Invalid level"),
  query("sort")
    .optional()
    .isIn(["newest", "oldest", "price_asc", "price_desc"])
    .withMessage("Invalid sort option"),
  query("search").optional().trim().isLength({ max: 100 }).withMessage("Search text is too long"),
  query("category").optional().trim().isLength({ max: 50 }).withMessage("Category is too long"),
];

