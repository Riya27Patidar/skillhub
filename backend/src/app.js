import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";

import authRoutes from "./routes/Authroutes.js";
import { notFound, errorHandler } from "./middlewares/ErrorMiddleware.js";
import courseRoutes from "./routes/Courseroutes.js";
import sectionRoutes from "./routes/Sectionroutes.js";
import lectureRoutes from "./routes/Lectureroutes.js";
import paymentRoutes from "./routes/paymentroutes.js";
import learningRoutes from "./routes/Learningroutes.js";
import progressRoutes from "./routes/Progressroutes.js";
import adminRoutes from "./routes/Adminroutes.js";
import orderRoutes from "./routes/Orderroutes.js";
const app = express();

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(
  express.json({
    verify: (req, res, buf) => {
      // Webhook signature raw bytes par bana hota hai, isliye original body bacha ke rakho
      if (req.originalUrl.startsWith("/api/payment/webhook")) {
        req.rawBody = buf;
      }
    },
  })
);
app.use(morgan("dev"));

app.get("/api/health", (req, res) => {
  res.status(200).json({ success: true, message: "SkillHub API is running" });
});

app.use("/api/auth", authRoutes);
app.use("/api/courses", courseRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/courses", courseRoutes);
app.use("/api/sections", sectionRoutes);
app.use("/api/lectures", lectureRoutes);
app.use("/api/payment", paymentRoutes);
app.use("/api/learning", learningRoutes);
app.use("/api/progress", progressRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/orders", orderRoutes);
// Ye dono hamesha sabse neeche (routes ke baad)
app.use(notFound);
app.use(errorHandler);



export default app;