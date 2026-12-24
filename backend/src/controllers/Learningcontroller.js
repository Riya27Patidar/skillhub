import Course from "../models/Coursemodel.js";
import Section from "../models/Sectionmodel.js";
import Lecture from "../models/Lecturemodel.js";
import Enrollment from "../models/Enrollmentmodel.js";
import Progress from "../models/Progressmodel.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { hasCourseAccess } from "../services/accessservice.js";
import { getSignedUrl } from "../services/cloudinaryservice.js";

// GET /api/lectures/:id/video  (optionalAuth)
export const getLectureVideo = asyncHandler(async (req, res) => {
  const lecture = await Lecture.findById(req.params.id);
  if (!lecture) throw new ApiError(404, "Lecture not found");

  const hasAccess = await hasCourseAccess(req.user, lecture.course);

  if (!hasAccess) {
    // Unpublished course ke preview bhi bahar nahi aane chahiye
    const published = await Course.exists({ _id: lecture.course, isPublished: true });
    if (!published) throw new ApiError(404, "Lecture not found");

    if (!lecture.isPreview) {
      if (!req.user) throw new ApiError(401, "Please login to watch this lecture");
      throw new ApiError(403, "Enroll in this course to watch this lecture");
    }
  }

  const notes =
    hasAccess && lecture.notes?.publicId
      ? {
          name: lecture.notes.originalName,
          url: getSignedUrl(lecture.notes.publicId, "raw"),
        }
      : null;

  res.set("Cache-Control", "no-store");
  res.status(200).json({
    success: true,
    lecture: { _id: lecture._id, title: lecture.title, duration: lecture.duration },
    videoUrl: getSignedUrl(lecture.videoPublicId, "video", "mp4"),
    notes,
  });
});

// GET /api/learning/my-courses  (login)
export const getMyCourses = asyncHandler(async (req, res) => {
  const enrollments = await Enrollment.find({ user: req.user._id, status: "active" })
    .sort({ enrolledAt: -1 })
    .populate({
      path: "course",
      select: "title category level thumbnail.url instructor",
      populate: { path: "instructor", select: "name" },
    })
    .lean();

  // Course delete ho chuka ho to enrollment skip
  const valid = enrollments.filter((e) => e.course);
  const courseIds = valid.map((e) => e.course._id);

  const [counts, progresses] = await Promise.all([
    Lecture.aggregate([
      { $match: { course: { $in: courseIds } } },
      { $group: { _id: "$course", total: { $sum: 1 } } },
    ]),
    Progress.find({ user: req.user._id, course: { $in: courseIds } }).lean(),
  ]);

  const totalMap = new Map(counts.map((c) => [c._id.toString(), c.total]));
  const progressMap = new Map(progresses.map((p) => [p.course.toString(), p]));

  const courses = valid.map((enrollment) => {
    const id = enrollment.course._id.toString();
    const total = totalMap.get(id) || 0;
    const progress = progressMap.get(id);
    const completed = Math.min(progress?.completedLectures.length || 0, total);

    return {
      course: enrollment.course,
      enrolledAt: enrollment.enrolledAt,
      totalLectures: total,
      completedLectures: completed,
      progressPercent: total ? Math.round((completed / total) * 100) : 0,
      lastWatchedLecture: progress?.lastWatchedLecture || null,
    };
  });

  res.status(200).json({ success: true, count: courses.length, courses });
});

// GET /api/learning/courses/:courseId  (login + enrolled)
export const getCourseForLearning = asyncHandler(async (req, res) => {
  const { courseId } = req.params;

  if (!(await hasCourseAccess(req.user, courseId))) {
    throw new ApiError(403, "You are not enrolled in this course");
  }

  const course = await Course.findById(courseId).select("title").lean();
  if (!course) throw new ApiError(404, "Course not found");

  const [sections, lectures, progress] = await Promise.all([
    Section.find({ course: courseId }).sort({ order: 1 }).select("title order").lean(),
    // Whitelist: videoPublicId yahan bhi nahi jaata
    Lecture.find({ course: courseId })
      .sort({ order: 1 })
      .select("title duration isPreview order section notes.originalName")
      .lean(),
    Progress.findOne({ user: req.user._id, course: courseId }).lean(),
  ]);

  const content = sections.map((section) => ({
    ...section,
    lectures: lectures.filter((l) => l.section.toString() === section._id.toString()),
  }));

  res.status(200).json({
    success: true,
    course,
    sections: content,
    progress: {
      completedLectures: progress?.completedLectures || [],
      lastWatchedLecture: progress?.lastWatchedLecture || null,
      lastWatchedTime: progress?.lastWatchedTime || 0,
    },
  });
});