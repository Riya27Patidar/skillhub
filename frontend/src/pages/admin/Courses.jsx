import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api/axios";
import Spinner from "../../components/Spinner";
import getErrorMessage from "../../utils/getErrorMessage";
import { formatPrice } from "../../utils/formatters";

const Courses = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    api
      .get("/courses/admin/all")
      .then((res) => setCourses(res.data.courses))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const togglePublish = async (course) => {
    setBusyId(course._id);
    setError("");
    try {
      const { data } = await api.patch(`/courses/${course._id}/publish`);
      setCourses((prev) =>
        prev.map((c) => (c._id === course._id ? { ...c, isPublished: data.isPublished } : c))
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (course) => {
    const ok = window.confirm(
      `Delete "${course.title}"?\n\nThis also deletes all its sections, lectures, videos and notes. This cannot be undone.`
    );
    if (!ok) return;

    setBusyId(course._id);
    setError("");
    try {
      await api.delete(`/courses/${course._id}`);
      setCourses((prev) => prev.filter((c) => c._id !== course._id));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  if (loading) return <Spinner />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-extrabold text-slate-900">Courses</h1>
        <Link to="/admin/courses/new" className="btn-primary">
          + New course
        </Link>
      </div>

      {error && (
        <p className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600">
          {error}
        </p>
      )}

      {courses.length === 0 ? (
        <p className="glass rounded-3xl p-10 text-center text-slate-500">
          No courses yet. Create your first one.
        </p>
      ) : (
        <div className="space-y-4">
          {courses.map((course) => (
            <div
              key={course._id}
              className="glass flex flex-wrap items-center gap-4 rounded-3xl p-4"
            >
              <div className="h-16 w-28 shrink-0 overflow-hidden rounded-xl bg-violet-100">
                {course.thumbnail?.url && (
                  <img src={course.thumbnail.url} alt="" className="h-full w-full object-cover" />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-slate-900">{course.title}</p>
                <p className="text-xs capitalize text-slate-500">
                  {course.category} · {course.level} · {formatPrice(course.price)}
                </p>
              </div>

              <span
                className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                  course.isPublished
                    ? "bg-emerald-100 text-emerald-700"
                    : "bg-amber-100 text-amber-700"
                }`}
              >
                {course.isPublished ? "Published" : "Draft"}
              </span>

              <div className="flex flex-wrap gap-2">
                <Link to={`/admin/courses/${course._id}/content`} className="btn-ghost">
                  Content
                </Link>
                <Link to={`/admin/courses/${course._id}/edit`} className="btn-ghost">
                  Edit
                </Link>
                <button
                  onClick={() => togglePublish(course)}
                  disabled={busyId === course._id}
                  className="btn-ghost disabled:opacity-50"
                >
                  {course.isPublished ? "Unpublish" : "Publish"}
                </button>
                <button
                  onClick={() => handleDelete(course)}
                  disabled={busyId === course._id}
                  className="btn-ghost !text-red-600 disabled:opacity-50"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Courses;