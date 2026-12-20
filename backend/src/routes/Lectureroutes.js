import { Router } from "express";
import { updateLecture, deleteLecture } from "../controllers/Lecturecontroller.js";
import { protect, authorize } from "../middlewares/Authmiddleware.js";
import { uploadLectureFiles } from "../middlewares/uploadmiddleware.js";
import validate from "../middlewares/Validatemiddleware.js";
import { updateLectureValidator } from "../validators/Lecturevalidator.js";

const router = Router();

router.put(
  "/:id",
  protect,
  authorize("admin"),
  uploadLectureFiles,
  updateLectureValidator,
  validate,
  updateLecture
);
router.delete("/:id", protect, authorize("admin"), deleteLecture);

export default router;