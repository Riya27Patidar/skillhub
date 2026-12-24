import Lecture from "../models/Lecturemodel.js";
import Section from "../models/Sectionmodel.js";
import { deleteFile } from "./cloudinaryservice.js";
import Progress from "../models/Progressmodel.js";
// Lectures ki video aur notes Cloudinary se hatata hai
export const deleteLectureAssets = async (lectures) => {
  const jobs = [];

  lectures.forEach((lecture) => {
    if (lecture.videoPublicId) {
      jobs.push(deleteFile(lecture.videoPublicId, "video", "authenticated"));
    }
    if (lecture.notes?.publicId) {
      jobs.push(deleteFile(lecture.notes.publicId, "raw", "authenticated"));
    }
  });

  // allSettled: ek file delete na ho to baaki phir bhi delete hon
  await Promise.allSettled(jobs);

    // Delete hue lectures ko students ke progress se bhi hatao
  const ids = lectures.map((lecture) => lecture._id);
  if (ids.length > 0) {
    await Progress.updateMany(
      { completedLectures: { $in: ids } },
      { $pull: { completedLectures: { $in: ids } } }
    );
  }
};

// Course delete hone par uska saara content hatata hai
export const deleteCourseContent = async (courseId) => {
  const lectures = await Lecture.find({ course: courseId });
  await deleteLectureAssets(lectures);
  await Lecture.deleteMany({ course: courseId });
  await Progress.deleteMany({ course: courseId });
  await Section.deleteMany({ course: courseId });
};

  