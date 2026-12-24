import { Router } from "express";
import { setLectureCompleted, saveWatchPosition } from "../controllers/Progresscontroller.js";
import { protect } from "../middlewares/Authmiddleware.js";
import validate from "../middlewares/Validatemiddleware.js";
import { completeValidator, watchValidator } from "../validators/Learningvalidator.js";

const router = Router();

router.use(protect);

router.post("/complete", completeValidator, validate, setLectureCompleted);
router.put("/watch", watchValidator, validate, saveWatchPosition);

export default router;