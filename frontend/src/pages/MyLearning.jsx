import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import ProgressBar from "../components/ProgressBar";
import Spinner from "../components/Spinner";
import getErrorMessage from "../utils/getErrorMessage";

const MyLearning = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/learning/my-courses")
      .then((res) => setItems(res.data.courses))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner />;

  return (
    <div>
      <h1 className="text-3xl font-extrabold text-slate-900">My Learning</h1>

      {error && (
        <p className="mt-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600">
          {error}
        </p>
      )}

      {!error && items.length === 0 ? (
        <div className="glass mt-6 rounded-3xl p-10 text-center">
          <p className="text-slate-600">You have not enrolled in any course yet.</p>
          <Link to="/courses" className="btn-primary mt-5 inline-block">
            Browse courses
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => {
            const { course } = item;
            const started = item.completedLectures > 0 || item.lastWatchedLecture;
            const target = item.lastWatchedLecture
              ? `/learn/${course._id}?lecture=${item.lastWatchedLecture}`
              : `/learn/${course._id}`;

            return (
              <div
                key={course._id}
                className="glass glass-hover flex flex-col overflow-hidden rounded-3xl"
              >
                <div className="aspect-video bg-violet-100">
                  {course.thumbnail?.url && (
                    <img
                      src={course.thumbnail.url}
                      alt={course.title}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <h3 className="line-clamp-2 text-lg font-bold text-slate-900">
                    {course.title}
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">by {course.instructor?.name}</p>

                  <div className="mt-4">
                    <ProgressBar percent={item.progressPercent} />
                    <p className="mt-2 text-xs text-slate-500">
                      {item.completedLectures} of {item.totalLectures} lectures ·{" "}
                      {item.progressPercent}%
                    </p>
                  </div>

                  <Link to={target} className="btn-primary mt-auto block pt-2.5 text-center">
                    {started ? "Continue learning" : "Start learning"}
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MyLearning;