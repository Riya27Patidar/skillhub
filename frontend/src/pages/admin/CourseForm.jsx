import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../../api/axios";
import Spinner from "../../components/Spinner";
import getErrorMessage from "../../utils/getErrorMessage";

const MAX_IMAGE_MB = 2;

const CourseForm = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: "",
    description: "",
    price: "",
    category: "",
    level: "beginner",
  });
  const [thumbnail, setThumbnail] = useState(null);
  const [preview, setPreview] = useState("");
  const [currentThumb, setCurrentThumb] = useState("");
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Edit mode: course ka data laao
  useEffect(() => {
    if (!isEdit) return;
    api
      .get("/courses/admin/all")
      .then((res) => {
        const course = res.data.courses.find((c) => c._id === id);
        if (!course) {
          setError("Course not found");
          return;
        }
        setForm({
          title: course.title,
          description: course.description,
          price: String(course.price),
          category: course.category,
          level: course.level,
        });
        setCurrentThumb(course.thumbnail?.url || "");
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  // Naya chuni hui image ka local preview (memory leak se bachne ke liye revoke)
  useEffect(() => {
    if (!thumbnail) {
      setPreview("");
      return;
    }
    const url = URL.createObjectURL(thumbnail);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [thumbnail]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleFile = (e) => {
    const file = e.target.files[0];
    setError("");
    if (!file) return setThumbnail(null);

    if (!file.type.startsWith("image/")) {
      setError("Thumbnail must be an image file");
      e.target.value = "";
      return;
    }
    if (file.size > MAX_IMAGE_MB * 1024 * 1024) {
      setError(`Thumbnail must be smaller than ${MAX_IMAGE_MB} MB`);
      e.target.value = "";
      return;
    }
    setThumbnail(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!isEdit && !thumbnail) {
      setError("Please choose a thumbnail image");
      return;
    }

    // File bhejni hai, isliye JSON nahi, FormData
    const body = new FormData();
    Object.entries(form).forEach(([key, value]) => body.append(key, value));
    if (thumbnail) body.append("thumbnail", thumbnail);

    setSubmitting(true);
    try {
      if (isEdit) {
        await api.put(`/courses/${id}`, body);
        navigate("/admin/courses");
      } else {
        const { data } = await api.post("/courses", body);
        // Course ban gaya, ab uska content (sections, lectures) banao
        navigate(`/admin/courses/${data.course._id}/content`);
      }
    } catch (err) {
      setError(getErrorMessage(err));
      setSubmitting(false);
    }
  };

  if (loading) return <Spinner />;

  return (
    <div className="max-w-2xl">
      <Link to="/admin/courses" className="text-sm text-violet-600 hover:text-violet-700">
        ← Courses
      </Link>
      <h1 className="mb-6 mt-1 text-3xl font-extrabold text-slate-900">
        {isEdit ? "Edit course" : "New course"}
      </h1>

      <form onSubmit={handleSubmit} className="glass space-y-5 rounded-3xl p-6 sm:p-8">
        {error && (
          <p className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600">
            {error}
          </p>
        )}

        <div>
          <label className="mb-1.5 block text-sm text-slate-700" htmlFor="title">
            Title
          </label>
          <input
            id="title"
            name="title"
            value={form.title}
            onChange={handleChange}
            required
            minLength={3}
            maxLength={100}
            className="glass-input"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm text-slate-700" htmlFor="description">
            Description
          </label>
          <textarea
            id="description"
            name="description"
            rows={5}
            value={form.description}
            onChange={handleChange}
            required
            minLength={10}
            className="glass-input"
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-sm text-slate-700" htmlFor="price">
              Price (₹)
            </label>
            <input
              id="price"
              name="price"
              type="number"
              min="0"
              step="1"
              value={form.price}
              onChange={handleChange}
              required
              className="glass-input"
            />
            <p className="mt-1 text-xs text-slate-500">0 = free course</p>
          </div>

          <div>
            <label className="mb-1.5 block text-sm text-slate-700" htmlFor="category">
              Category
            </label>
            <input
              id="category"
              name="category"
              value={form.category}
              onChange={handleChange}
              required
              className="glass-input"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm text-slate-700" htmlFor="level">
              Level
            </label>
            <select
              id="level"
              name="level"
              value={form.level}
              onChange={handleChange}
              className="glass-input"
            >
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-sm text-slate-700" htmlFor="thumbnail">
            Thumbnail {isEdit && <span className="text-slate-400">(leave empty to keep current)</span>}
          </label>
          <input
            id="thumbnail"
            type="file"
            accept="image/*"
            onChange={handleFile}
            className="glass-input !p-2 text-sm"
          />
          {(preview || currentThumb) && (
            <img
              src={preview || currentThumb}
              alt="Thumbnail preview"
              className="mt-3 aspect-video w-56 rounded-xl object-cover"
            />
          )}
        </div>

        <button type="submit" disabled={submitting} className="btn-primary w-full">
          {submitting ? "Saving..." : isEdit ? "Save changes" : "Create course"}
        </button>
      </form>
    </div>
  );
};

export default CourseForm;