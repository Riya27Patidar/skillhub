import Enrollment from "../models/Enrollmentmodel.js";

// User ko is course ka access hai ya nahi (admin ko hamesha, student ko enrollment se)
export const hasCourseAccess = async (user, courseId) => {
  if (!user) return false;
  if (user.role === "admin") return true;

  const enrollment = await Enrollment.exists({
    user: user._id,
    course: courseId,
    status: "active",
  });
  return Boolean(enrollment);
};