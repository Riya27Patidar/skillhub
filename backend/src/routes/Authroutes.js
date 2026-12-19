import { Router } from "express";
import { register, login, getMe } from "../controllers/Authcontroller.js";
import { protect } from "../middlewares/Authmiddleware.js";
import validate from "../middlewares/Validatemiddleware.js";
import { registerValidator, loginValidator } from "../validators/Authvalidator.js";

const router = Router();

router.post("/register", registerValidator, validate, register);
router.post("/login", loginValidator, validate, login);
router.get("/me", protect, getMe);

export default router;