import Course from "../models/Coursemodel.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { uploadBuffer, deleteFile } from "../services/cloudinaryservice.js";
import { deleteCourseContent } from "../services/contentservice.js";
import Section from "../models/Sectionmodel.js";
import Lecture from "../models/Lecturemodel.js";
import escapeRegex from "../utils/escapeRegex.js";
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

const SORT_OPTIONS = {
  newest: { createdAt: -1, _id: -1 },
  oldest: { createdAt: 1, _id: 1 },
  price_asc: { price: 1, _id: 1 },
  price_desc: { price: -1, _id: 1 },
};

// GET /api/courses  (public)
export const getCourses = asyncHandler(async (req, res) => {
  const { search, category, level, minPrice, maxPrice, sort = "newest" } = req.query;

  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 9;
  const skip = (page - 1) * limit;

  // Sirf published courses
  const filter = { isPublished: true };

  if (search) {
    const pattern = new RegExp(escapeRegex(search), "i");
    filter.$or = [{ title: pattern }, { description: pattern }];
  }

  if (category) {
    filter.category = new RegExp(`^${escapeRegex(category)}$`, "i");
  }

  if (level) filter.level = level;

  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.price = {};
    if (minPrice !== undefined) filter.price.$gte = Number(minPrice);
    if (maxPrice !== undefined) filter.price.$lte = Number(maxPrice);
  }

  const [courses, total] = await Promise.all([
    Course.find(filter)
      .select("title price category level thumbnail.url instructor createdAt")
      .populate("instructor", "name")
      .sort(SORT_OPTIONS[sort])
      .skip(skip)
      .limit(limit)
      .lean(),
    Course.countDocuments(filter),
  ]);

  const totalPages = Math.ceil(total / limit);

  res.status(200).json({
    success: true,
    courses,
    pagination: {
      total,
      page,
      limit,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    },
  });
});

// GET /api/courses/categories  (public)
export const getCategories = asyncHandler(async (req, res) => {
  const categories = await Course.distinct("category", { isPublished: true });
  res.status(200).json({ success: true, categories: categories.sort() });
});

// GET /api/courses/:id  (public)
export const getCourseById = asyncHandler(async (req, res) => {
  const course = await Course.findOne({ _id: req.params.id, isPublished: true })
    .populate("instructor", "name profilePhoto")
    .select("-thumbnail.publicId")
    .lean();

  if (!course) throw new ApiError(404, "Course not found");

  const [sections, lectures] = await Promise.all([
    Section.find({ course: course._id }).sort({ order: 1 }).select("title order").lean(),
    // Sirf safe fields: videoPublicId aur notes jaan bujh ke nahi liye
    Lecture.find({ course: course._id })
      .sort({ order: 1 })
      .select("title duration isPreview order section")
      .lean(),
  ]);

  const syllabus = sections.map((section) => ({
    ...section,
    lectures: lectures.filter(
      (lecture) => lecture.section.toString() === section._id.toString()
    ),
  }));

  const totalDuration = lectures.reduce((sum, lecture) => sum + (lecture.duration || 0), 0);

  res.status(200).json({
    success: true,
    course: {
      ...course,
      syllabus,
      totalLectures: lectures.length,
      totalDuration, // seconds
    },
  });
});