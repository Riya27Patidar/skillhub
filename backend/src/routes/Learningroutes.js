import { Router } from "express";
import { getMyCourses, getCourseForLearning } from "../controllers/Learningcontroller.js";
import { protect } from "../middlewares/Authmiddleware.js";
import validate from "../middlewares/Validatemiddleware.js";
import { courseIdParamValidator } from "../validators/Learningvalidator.js";

const router = Router();

router.use(protect); // is file ke saare routes login maangte hain

router.get("/my-courses", getMyCourses);
router.get("/courses/:courseId", courseIdParamValidator, validate, getCourseForLearning);

export default router;