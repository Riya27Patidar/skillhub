import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";

import authRoutes from "./routes/Authroutes.js";
import { notFound, errorHandler } from "./middlewares/ErrorMiddleware.js";
import courseRoutes from "./routes/Courseroutes.js";
const app = express();

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());
app.use(morgan("dev"));

app.get("/api/health", (req, res) => {
  res.status(200).json({ success: true, message: "SkillHub API is running" });
});

app.use("/api/auth", authRoutes);
app.use("/api/courses", courseRoutes);

// Ye dono hamesha sabse neeche (routes ke baad)
app.use(notFound);
app.use(errorHandler);



export default app;