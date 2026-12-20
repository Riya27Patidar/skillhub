import multer from "multer";
import ApiError from "../utils/ApiError.js";
import os from "os";
import path from "path";

const imageFilter = (req, file, cb) => {
  if (file.mimetype.startsWith("image/")) {
    cb(null, true);
  } else {
    cb(new ApiError(400, "Only image files are allowed"), false);
  }
};

export const uploadImage = multer({
  storage: multer.memoryStorage(),
  fileFilter: imageFilter,
  limits: { fileSize: 2 * 1024 * 1024 }, // 2 MB
});

const lectureStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, os.tmpdir()),
  filename: (req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${unique}${path.extname(file.originalname)}`);
  },
});

const lectureFileFilter = (req, file, cb) => {
  if (file.fieldname === "video" && file.mimetype.startsWith("video/")) {
    return cb(null, true);
  }
  if (file.fieldname === "notes" && file.mimetype === "application/pdf") {
    return cb(null, true);
  }
  const message =
    file.fieldname === "video"
      ? "Video field must be a video file"
      : file.fieldname === "notes"
      ? "Notes must be a PDF file"
      : `Unexpected file field: ${file.fieldname}`;
  cb(new ApiError(400, message), false);
};

export const uploadLectureFiles = multer({
  storage: lectureStorage,
  fileFilter: lectureFileFilter,
  limits: { fileSize: 100 * 1024 * 1024 }, // 100 MB
}).fields([
  { name: "video", maxCount: 1 },
  { name: "notes", maxCount: 1 },
]);