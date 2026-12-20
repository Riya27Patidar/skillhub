import mongoose from "mongoose";

const lectureSchema = new mongoose.Schema(
  {
    section: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Section",
      required: true,
    },
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: true,
    },
    title: {
      type: String,
      required: [true, "Lecture title is required"],
      trim: true,
      minlength: [2, "Title must be at least 2 characters"],
      maxlength: [150, "Title cannot exceed 150 characters"],
    },
    videoPublicId: {
      type: String,
      required: true,
    },
    duration: {
      type: Number, // seconds
      default: 0,
    },
    isPreview: {
      type: Boolean,
      default: false,
    },
    order: {
      type: Number,
      required: true,
      min: 0,
    },
    notes: {
      publicId: { type: String },
      originalName: { type: String },
    },
  },
  { timestamps: true }
);

lectureSchema.index({ section: 1, order: 1 });
lectureSchema.index({ course: 1 });

const Lecture = mongoose.model("Lecture", lectureSchema);

export default Lecture;