import Course from "../models/Coursemodel.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { uploadBuffer, deleteFile } from "../services/cloudinaryservice.js";
import { deleteCourseContent } from "../services/contentservice.js";
const THUMBNAIL_FOLDER = "skillhub/thumbnails";

// POST /api/courses  (admin)
export const createCourse = asyncHandler(async (req, res) => {
  const { title, description, price, category, level } = req.body;

  if (!req.file) {
    throw new ApiError(400, "Thumbnail image is required");
  }

  const result = await uploadBuffer(req.file.buffer, {
    folder: THUMBNAIL_FOLDER,
    resource_type: "image",
  });

  const course = await Course.create({
    title,
    description,
    price,
    category,
    level,
    thumbnail: { url: result.secure_url, publicId: result.public_id },
    instructor: req.user._id,
  });

  res.status(201).json({ success: true, message: "Course created", course });
});

// GET /api/courses/admin/all  (admin)
export const getAllCoursesAdmin = asyncHandler(async (req, res) => {
  const courses = await Course.find()
    .sort({ createdAt: -1 })
    .populate("instructor", "name email");

  res.status(200).json({ success: true, count: courses.length, courses });
});

// PUT /api/courses/:id  (admin)
export const updateCourse = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) throw new ApiError(404, "Course not found");

  // Sirf allowed fields update hongi
  const allowedFields = ["title", "description", "price", "category", "level"];
  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) course[field] = req.body[field];
  });

  // Nayi thumbnail aayi ho to purani hatao, nayi upload karo
  if (req.file) {
    const result = await uploadBuffer(req.file.buffer, {
      folder: THUMBNAIL_FOLDER,
      resource_type: "image",
    });
    await deleteFile(course.thumbnail.publicId);
    course.thumbnail = { url: result.secure_url, publicId: result.public_id };
  }

  await course.save();

  res.status(200).json({ success: true, message: "Course updated", course });
});

// DELETE /api/courses/:id  (admin)
export const deleteCourse = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) throw new ApiError(404, "Course not found");

  await deleteCourseContent(course._id); // sections, lectures aur unki videos/notes
  await deleteFile(course.thumbnail.publicId);
  await course.deleteOne();

  res.status(200).json({ success: true, message: "Course and all its content deleted" });
});

// PATCH /api/courses/:id/publish  (admin)
export const togglePublish = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) throw new ApiError(404, "Course not found");

  course.isPublished = !course.isPublished;
  await course.save();

  res.status(200).json({
    success: true,
    message: course.isPublished ? "Course published" : "Course unpublished",
    isPublished: course.isPublished,
  });
});