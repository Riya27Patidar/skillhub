import fs from "fs";
import { validationResult } from "express-validator";

const removeUploadedFiles = (req) => {
  const files = req.files ? Object.values(req.files).flat() : [];
  files.forEach((file) => {
    if (file.path) fs.unlink(file.path, () => {});
  });
};

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    removeUploadedFiles(req);
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
    });
  }
  next();
};

export default validate;