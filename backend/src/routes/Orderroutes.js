import { Router } from "express";
import { getMyOrders } from "../controllers/Ordercontroller.js";
import { protect } from "../middlewares/Authmiddleware.js";
import validate from "../middlewares/Validatemiddleware.js";
import { listMyOrdersValidator } from "../validators/Adminvalidator.js";

const router = Router();

router.get("/my", protect, listMyOrdersValidator, validate, getMyOrders);

export default router;