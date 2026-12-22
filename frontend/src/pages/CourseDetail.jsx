import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import api from "../api/axios";
import Spinner from "../components/Spinner";
import useAuth from "../hooks/useAuth";
import getErrorMessage from "../utils/getErrorMessage";
import { formatDuration, formatPrice } from "../utils/formatters";

const CourseDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const { data } = await api.get(`/courses/${id}`);
        setCourse(data.course);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  const handleBuy = () => {
    if (!user) {
      navigate("/login", { state: { from: location } });
      return;
    }
    // Razorpay Phase 4 me judega
    setNotice("Payment will be added in Phase 4.");
  };

  if (loading) return <Spinner />;

  if (error || !course) {
    return (
      <div className="glass mx-auto max-w-md rounded-3xl p-10 text-center">
        <p className="text-slate-600">{error || "Course not found"}</p>
        <Link to="/courses" className="btn-primary mt-6 inline-block">
          Back to courses
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-3">
      {/* Left: info + syllabus */}
      <div className="space-y-8 lg:col-span-2">
        <div>
          <div className="flex flex-wrap gap-2 text-xs">
            <span className="rounded-full bg-violet-100 px-2.5 py-1 font-medium text-violet-700">
              {course.category}
            </span>
            <span className="rounded-full bg-sky-100 px-2.5 py-1 font-medium capitalize text-sky-700">
              {course.level}
            </span>
          </div>
          <h1 className="mt-3 text-3xl font-extrabold text-slate-900 sm:text-4xl">
            {course.title}
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Instructor: <span className="font-medium text-slate-700">{course.instructor?.name}</span>
          </p>
          <p className="mt-1 text-sm text-slate-500">
            {course.totalLectures} lectures · {formatDuration(course.totalDuration)} total
          </p>
        </div>

        <section className="glass rounded-3xl p-6">
          <h2 className="text-xl font-bold text-slate-900">About this course</h2>
          <p className="mt-3 whitespace-pre-line text-slate-600">{course.description}</p>
        </section>

        <section>
          <h2 className="mb-4 text-xl font-bold text-slate-900">Syllabus</h2>
          {course.syllabus.length === 0 ? (
            <p className="glass rounded-3xl p-6 text-slate-500">Content coming soon.</p>
          ) : (
            <div className="space-y-3">
              {course.syllabus.map((section, index) => (
                <details
                  key={section._id}
                  open={index === 0}
                  className="glass group overflow-hidden rounded-2xl"
                >
                  <summary className="flex cursor-pointer items-center justify-between px-5 py-4 font-semibold text-slate-900">
                    <span>{section.title}</span>
                    <span className="text-xs font-normal text-slate-500">
                      {section.lectures.length} lectures
                    </span>
                  </summary>
                  <ul className="divide-y divide-white/60 border-t border-white/60">
                    {section.lectures.map((lecture) => (
                      <li
                        key={lecture._id}
                        className="flex items-center justify-between gap-3 px-5 py-3 text-sm"
                      >
                        <span className="text-slate-700">{lecture.title}</span>
                        <span className="flex shrink-0 items-center gap-3">
                          {lecture.isPreview && (
                            <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                              Free preview
                            </span>
                          )}
                          <span className="text-slate-500">
                            {formatDuration(lecture.duration)}
                          </span>
                        </span>
                      </li>
                    ))}
                  </ul>
                </details>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Right: buy card */}
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <div className="glass overflow-hidden rounded-3xl">
          <div className="aspect-video bg-violet-100">
            {course.thumbnail?.url && (
              <img
                src={course.thumbnail.url}
                alt={course.title}
                className="h-full w-full object-cover"
              />
            )}
          </div>
          <div className="p-6">
            <p className="text-3xl font-extrabold text-slate-900">
              {formatPrice(course.price)}
            </p>
            <button onClick={handleBuy} className="btn-primary mt-5 w-full">
              Buy Now
            </button>
            {notice && (
              <p className="mt-4 rounded-xl border border-sky-200 bg-sky-50 p-3 text-sm text-sky-700">
                {notice}
              </p>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
};

export default CourseDetail;