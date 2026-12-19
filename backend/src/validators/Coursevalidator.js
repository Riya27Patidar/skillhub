import { body } from "express-validator";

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