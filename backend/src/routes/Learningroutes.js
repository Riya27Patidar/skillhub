import { Router } from "express";
import { getMyCourses, getCourseForLearning } from "../controllers/learning.controller.js";
import { protect } from "../middlewares/auth.middleware.js";
import validate from "../middlewares/validate.middleware.js";
import { courseIdParamValidator } from "../validators/learning.validator.js";

const router = Router();

router.use(protect); // is file ke saare routes login maangte hain

router.get("/my-courses", getMyCourses);
router.get("/courses/:courseId", courseIdParamValidator, validate, getCourseForLearning);

export default router;