import fs from "fs";
import Section from "../models/Sectionmodel.js";
import Lecture from "../models/Lecturemodel.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import getNextOrder from "../utils/getNextOrder.js";
import { uploadFromPath, deleteFile } from "../services/cloudinaryservice.js";

const VIDEO_FOLDER = "skillhub/videos";
const NOTES_FOLDER = "skillhub/notes";

// Temp files ko disk se hatata hai (success ho ya fail)
const removeTempFiles = (files) => {
  if (!files) return;
  Object.values(files)
    .flat()
    .forEach((file) => fs.unlink(file.path, () => {}));
};

const uploadVideo = (file) =>
  uploadFromPath(file.path, {
    folder: VIDEO_FOLDER,
    resource_type: "video",
    type: "authenticated",
  });

const uploadNotes = (file) =>
  uploadFromPath(file.path, {
    folder: NOTES_FOLDER,
    resource_type: "raw",
    type: "authenticated",
  });

// POST /api/sections/:sectionId/lectures  (admin)
export const createLecture = asyncHandler(async (req, res) => {
  const section = await Section.findById(req.params.sectionId);
  if (!section) {
    removeTempFiles(req.files);
    throw new ApiError(404, "Section not found");
  }

  const videoFile = req.files?.video?.[0];
  const notesFile = req.files?.notes?.[0];

  let video;
  let notes;

  try {
    if (!videoFile) throw new ApiError(400, "Video file is required");

    video = await uploadVideo(videoFile);
    if (notesFile) notes = await uploadNotes(notesFile);

    const order =
      req.body.order !== undefined
        ? req.body.order
        : await getNextOrder(Lecture, { section: section._id });

    const lecture = await Lecture.create({
      section: section._id,
      course: section.course,
      title: req.body.title,
      videoPublicId: video.public_id,
      duration: Math.round(video.duration || 0),
      isPreview: req.body.isPreview ?? false,
      order,
      ...(notes && {
        notes: { publicId: notes.public_id, originalName: notesFile.originalname },
      }),
    });

    res.status(201).json({ success: true, message: "Lecture created", lecture });
  } catch (error) {
    // DB save fail hua to Cloudinary par upload hui files hata do
    if (video) await deleteFile(video.public_id, "video", "authenticated").catch(() => {});
    if (notes) await deleteFile(notes.public_id, "raw", "authenticated").catch(() => {});
    throw error;
  } finally {
    removeTempFiles(req.files);
  }
});

// PUT /api/lectures/:id  (admin)
export const updateLecture = asyncHandler(async (req, res) => {
  const lecture = await Lecture.findById(req.params.id);
  if (!lecture) {
    removeTempFiles(req.files);
    throw new ApiError(404, "Lecture not found");
  }

  try {
    const allowedFields = ["title", "isPreview", "order"];
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) lecture[field] = req.body[field];
    });

    const videoFile = req.files?.video?.[0];
    const notesFile = req.files?.notes?.[0];
    const oldVideoId = lecture.videoPublicId;
    const oldNotesId = lecture.notes?.publicId;

    // Pehle nayi upload, phir purani delete (upload fail ho to purani bachi rahe)
    if (videoFile) {
      const video = await uploadVideo(videoFile);
      lecture.videoPublicId = video.public_id;
      lecture.duration = Math.round(video.duration || 0);
    }
    if (notesFile) {
      const notes = await uploadNotes(notesFile);
      lecture.notes = { publicId: notes.public_id, originalName: notesFile.originalname };
    }

    await lecture.save();

    if (videoFile) await deleteFile(oldVideoId, "video", "authenticated").catch(() => {});
    if (notesFile && oldNotesId) {
      await deleteFile(oldNotesId, "raw", "authenticated").catch(() => {});
    }

    res.status(200).json({ success: true, message: "Lecture updated", lecture });
  } finally {
    removeTempFiles(req.files);
  }
});

// DELETE /api/lectures/:id  (admin)
export const deleteLecture = asyncHandler(async (req, res) => {
  const lecture = await Lecture.findById(req.params.id);
  if (!lecture) throw new ApiError(404, "Lecture not found");

  await deleteFile(lecture.videoPublicId, "video", "authenticated").catch(() => {});
  if (lecture.notes?.publicId) {
    await deleteFile(lecture.notes.publicId, "raw", "authenticated").catch(() => {});
  }
  await lecture.deleteOne();

  res.status(200).json({ success: true, message: "Lecture deleted" });
});