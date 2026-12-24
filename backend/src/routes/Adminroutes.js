import { Router } from "express";
import {
  getStats,
  getStudents,
  setStudentBlocked,
  getOrders,
} from "../controllers/Admincontroller.js";
import { protect, authorize } from "../middlewares/Authmiddleware.js";
import validate from "../middlewares/Validatemiddleware.js";
import {
  listStudentsValidator,
  listOrdersValidator,
  blockStudentValidator,
} from "../validators/Adminvalidator.js";

const router = Router();

// Is file ke saare routes: login + admin role
router.use(protect, authorize("admin"));

router.get("/stats", getStats);
router.get("/students", listStudentsValidator, validate, getStudents);
router.patch("/students/:id/block", blockStudentValidator, validate, setStudentBlocked);
router.get("/orders", listOrdersValidator, validate, getOrders);

export default router;