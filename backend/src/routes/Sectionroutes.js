import { Router } from "express";
import { updateSection, deleteSection } from "../controllers/Sectioncontroller.js";
import { createLecture } from "../controllers/Lecturecontroller.js";
import { protect, authorize } from "../middlewares/Authmiddleware.js";
import { uploadLectureFiles } from "../middlewares/uploadmiddleware.js";
import validate from "../middlewares/Validatemiddleware.js";
import { updateSectionValidator } from "../validators/Sectionvalidator.js";
import { createLectureValidator } from "../validators/Lecturevalidator.js";

const router = Router();

router.put("/:id", protect, authorize("admin"), updateSectionValidator, validate, updateSection);
router.delete("/:id", protect, authorize("admin"), deleteSection);

router.post(
  "/:sectionId/lectures",
  protect,
  authorize("admin"),
  uploadLectureFiles,
  createLectureValidator,
  validate,
  createLecture
);

export default router;