import { Router } from "express";
import {
  createCourse,
  getAllCoursesAdmin,
  updateCourse,
  deleteCourse,
  togglePublish,
} from "../controllers/Coursecontroller.js";
import { protect, authorize } from "../middlewares/Authmiddleware.js";
import { uploadImage } from "../middlewares/uploadmiddleware.js";
import validate from "../middlewares/Validatemiddleware.js";
import {
  createCourseValidator,
  updateCourseValidator,
} from "../validators/Coursevalidator.js";
import { createSection, getCourseContent } from "../controllers/Sectioncontroller.js";
import { createSectionValidator } from "../validators/Sectionvalidator.js";
const router = Router();

router.get("/admin/all", protect, authorize("admin"), getAllCoursesAdmin);

router.get("/:courseId/content", protect, authorize("admin"), getCourseContent);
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