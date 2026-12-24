import { body, param } from "express-validator";

export const lectureIdParamValidator = [
  param("id").isMongoId().withMessage("Valid lecture id is required"),
];

export const courseIdParamValidator = [
  param("courseId").isMongoId().withMessage("Valid courseId is required"),
];

export const completeValidator = [
  body("lectureId").isMongoId().withMessage("Valid lectureId is required"),
  body("completed").optional().isBoolean().withMessage("completed must be true or false"),
];

export const watchValidator = [
  body("lectureId").isMongoId().withMessage("Valid lectureId is required"),
  body("time").isFloat({ min: 0 }).withMessage("time must be 0 or more"),
];