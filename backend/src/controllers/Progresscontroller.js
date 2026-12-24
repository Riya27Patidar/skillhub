import Lecture from "../models/Lecturemodel.js";
import Progress from "../models/Progressmodel.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { hasCourseAccess } from "../services/accessservice.js";

// Lecture dhundo aur check karo ki user enrolled hai
const getLectureWithAccess = async (user, lectureId) => {
  const lecture = await Lecture.findById(lectureId).select("course");
  if (!lecture) throw new ApiError(404, "Lecture not found");

  if (!(await hasCourseAccess(user, lecture.course))) {
    throw new ApiError(403, "You are not enrolled in this course");
  }
  return lecture;
};

// POST /api/progress/complete  { lectureId, completed? }
export const setLectureCompleted = asyncHandler(async (req, res) => {
  const lecture = await getLectureWithAccess(req.user, req.body.lectureId);
  const completed = req.body.completed ?? true;

  const update = completed
    ? { $addToSet: { completedLectures: lecture._id } }
    : { $pull: { completedLectures: lecture._id } };

  const progress = await Progress.findOneAndUpdate(
    { user: req.user._id, course: lecture.course },
    update,
    { upsert: true, new: true }
  );

  res.status(200).json({
    success: true,
    completedLectures: progress.completedLectures,
  });
});

// PUT /api/progress/watch  { lectureId, time }
export const saveWatchPosition = asyncHandler(async (req, res) => {
  const lecture = await getLectureWithAccess(req.user, req.body.lectureId);

  await Progress.findOneAndUpdate(
    { user: req.user._id, course: lecture.course },
    { $set: { lastWatchedLecture: lecture._id, lastWatchedTime: Number(req.body.time) } },
    { upsert: true }
  );

  res.status(200).json({ success: true });
});