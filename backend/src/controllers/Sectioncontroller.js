import Course from "../models/Coursemodel.js";
import Section from "../models/Sectionmodel.js";
import Lecture from "../models/Lecturemodel.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import getNextOrder from "../utils/getNextOrder.js";
import { deleteLectureAssets } from "../services/contentservice.js";

// POST /api/courses/:courseId/sections  (admin)
export const createSection = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.courseId);
  if (!course) throw new ApiError(404, "Course not found");

  const order =
    req.body.order !== undefined
      ? req.body.order
      : await getNextOrder(Section, { course: course._id });

  const section = await Section.create({
    course: course._id,
    title: req.body.title,
    order,
  });

  res.status(201).json({ success: true, message: "Section created", section });
});

// GET /api/courses/:courseId/content  (admin)
export const getCourseContent = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.courseId);
  if (!course) throw new ApiError(404, "Course not found");

  const [sections, lectures] = await Promise.all([
    Section.find({ course: course._id }).sort({ order: 1 }).lean(),
    Lecture.find({ course: course._id }).sort({ order: 1 }).lean(),
  ]);

  // Har section ke andar uske lectures jodo
  const content = sections.map((section) => ({
    ...section,
    lectures: lectures.filter(
      (lecture) => lecture.section.toString() === section._id.toString()
    ),
  }));

  res.status(200).json({ success: true, count: content.length, sections: content });
});

// PUT /api/sections/:id  (admin)
export const updateSection = asyncHandler(async (req, res) => {
  const section = await Section.findById(req.params.id);
  if (!section) throw new ApiError(404, "Section not found");

  if (req.body.title !== undefined) section.title = req.body.title;
  if (req.body.order !== undefined) section.order = req.body.order;

  await section.save();

  res.status(200).json({ success: true, message: "Section updated", section });
});

// DELETE /api/sections/:id  (admin)
export const deleteSection = asyncHandler(async (req, res) => {
  const section = await Section.findById(req.params.id);
  if (!section) throw new ApiError(404, "Section not found");

  const lectures = await Lecture.find({ section: section._id });
  await deleteLectureAssets(lectures);
  await Lecture.deleteMany({ section: section._id });
  await section.deleteOne();

  res.status(200).json({ success: true, message: "Section and its lectures deleted" });
});