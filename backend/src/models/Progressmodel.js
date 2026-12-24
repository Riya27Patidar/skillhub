import mongoose from "mongoose";

const progressSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    course: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true },
    completedLectures: [{ type: mongoose.Schema.Types.ObjectId, ref: "Lecture" }],
    lastWatchedLecture: { type: mongoose.Schema.Types.ObjectId, ref: "Lecture" },
    lastWatchedTime: { type: Number, default: 0, min: 0 }, // seconds
  },
  { timestamps: true }
);

// Ek user ka ek course ka ek hi progress document
progressSchema.index({ user: 1, course: 1 }, { unique: true });

const Progress = mongoose.model("Progress", progressSchema);

export default Progress;