import { Router } from "express";
import {
  createCourse,
  getAllCoursesAdmin,
  updateCourse,
  deleteCourse,
  togglePublish,
  getCourses,
  getCategories,
  getCourseById,
} from "../controllers/Coursecontroller.js";
import { protect, authorize } from "../middlewares/Authmiddleware.js";
import { uploadImage } from "../middlewares/uploadmiddleware.js";
import validate from "../middlewares/Validatemiddleware.js";
import {
  createCourseValidator,
  updateCourseValidator,
   listCoursesValidator,
} from "../validators/Coursevalidator.js";
import { createSection, getCourseContent } from "../controllers/Sectioncontroller.js";
import { createSectionValidator } from "../validators/Sectionvalidator.js";

const router = Router();
//public routes
router.get("/", listCoursesValidator, validate, getCourses);
router.get("/categories", getCategories);

router.get("/admin/all", protect, authorize("admin"), getAllCoursesAdmin);

router.get("/:courseId/content", protect, authorize("admin"), getCourseContent);
//public detail
router.get("/:id", getCourseById);

router.post(
  "/:courseId/sections",
  protect,
  authorize("admin"),
  createSectionValidator,
  validate,
  createSection
);

router.post(
  "/",
  protect,
  authorize("admin"),
  uploadImage.single("thumbnail"),
  createCourseValidator,
  validate,
  createCourse
);

router.put(
  "/:id",
  protect,
  authorize("admin"),
  uploadImage.single("thumbnail"),
  updateCourseValidator,
  validate,
  updateCourse
);

router.delete("/:id", protect, authorize("admin"), deleteCourse);
router.patch("/:id/publish", protect, authorize("admin"), togglePublish);

export default router;