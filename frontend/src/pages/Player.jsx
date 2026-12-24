import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import api from "../api/axios";
import ProgressBar from "../components/ProgressBar";
import Spinner from "../components/Spinner";
import getErrorMessage from "../utils/getErrorMessage";
import { formatDuration } from "../utils/formatters";

const SAVE_EVERY_SECONDS = 10;

const Player = () => {
  const { courseId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const lectureParam = searchParams.get("lecture");

  const [data, setData] = useState(null);
  const [startId, setStartId] = useState(null);
  const [completed, setCompleted] = useState([]); // lecture ids (string)
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [video, setVideo] = useState(null);
  const [videoError, setVideoError] = useState("");
  const [actionError, setActionError] = useState("");

  const videoRef = useRef(null);
  const resumeRef = useRef(0); // is lecture me kahan se shuru karna hai
  const watchRef = useRef({ id: null, time: 0 }); // last saved position
  const lastSavedRef = useRef(0);
  const autoPlayRef = useRef(false);

  // 1. Course ka structure + progress
  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const { data } = await api.get(`/learning/courses/${courseId}`);
        if (cancelled) return;

        const last = data.progress.lastWatchedLecture;
        watchRef.current = {
          id: last ? String(last) : null,
          time: data.progress.lastWatchedTime || 0,
        };
        setStartId(watchRef.current.id);
        setCompleted(data.progress.completedLectures.map(String));
        setData(data);
      } catch (err) {
        if (!cancelled) setError(getErrorMessage(err));
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [courseId]);

  // Saare lectures ek seedhi list me (next/previous ke liye)
  const flat = useMemo(
    () => (data ? data.sections.flatMap((section) => section.lectures) : []),
    [data]
  );

  // Kaunsa lecture chal raha hai: URL, nahi to last watched, nahi to pehla
  const current =
    flat.find((l) => l._id === lectureParam) ||
    flat.find((l) => l._id === startId) ||
    flat[0];
  const currentId = current?._id;
  const currentIndex = flat.findIndex((l) => l._id === currentId);

  const saveWatch = useCallback((lectureId, time) => {
    if (!lectureId) return;
    const rounded = Math.round(time * 10) / 10;
    watchRef.current = { id: lectureId, time: rounded };
    lastSavedRef.current = rounded;
    api.put("/progress/watch", { lectureId, time: rounded }).catch(() => {});
  }, []);

  // 2. Lecture badle to uska signed video URL laao
  useEffect(() => {
    if (!currentId) return;
    let cancelled = false;

    resumeRef.current = watchRef.current.id === currentId ? watchRef.current.time : 0;
    lastSavedRef.current = resumeRef.current;
    setVideo(null);
    setVideoError("");

    api
      .get(`/lectures/${currentId}/video`)
      .then((res) => !cancelled && setVideo(res.data))
      .catch((err) => !cancelled && setVideoError(getErrorMessage(err)));

    // Lecture chhodte waqt (ya page band hote waqt) position save
    return () => {
      cancelled = true;
      const el = videoRef.current;
      if (el && el.currentTime > 0 && !el.ended) saveWatch(currentId, el.currentTime);
    };
  }, [currentId, saveWatch]);

  const goToLecture = (lecture, autoPlay = false) => {
    autoPlayRef.current = autoPlay;
    setSearchParams({ lecture: lecture._id });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Complete / incomplete (UI turant badalta hai, fail ho to wapas)
  const setLectureCompleted = async (lectureId, value) => {
    setActionError("");
    setCompleted((prev) =>
      value ? [...new Set([...prev, lectureId])] : prev.filter((id) => id !== lectureId)
    );
    try {
      await api.post("/progress/complete", { lectureId, completed: value });
    } catch (err) {
      setCompleted((prev) =>
        value ? prev.filter((id) => id !== lectureId) : [...prev, lectureId]
      );
      setActionError(getErrorMessage(err));
    }
  };

  // Video metadata aate hi resume position par jao
  const handleLoadedMetadata = (e) => {
    const el = e.currentTarget;
    const resume = resumeRef.current;
    if (resume > 0 && resume < el.duration - 5) el.currentTime = resume;
    resumeRef.current = 0;
  };

  const handleTimeUpdate = (e) => {
    const time = e.currentTarget.currentTime;
    if (Math.abs(time - lastSavedRef.current) >= SAVE_EVERY_SECONDS) {
      saveWatch(currentId, time);
    }
  };

  const handlePause = (e) => {
    const el = e.currentTarget;
    if (!el.ended && el.currentTime > 0) saveWatch(currentId, el.currentTime);
  };

  const handleEnded = () => {
    saveWatch(currentId, 0);
    if (!completed.includes(currentId)) setLectureCompleted(currentId, true);
    const next = flat[currentIndex + 1];
    if (next) goToLecture(next, true);
  };

  if (loading) return <Spinner />;

  if (error || !data) {
    return (
      <div className="glass mx-auto max-w-md rounded-3xl p-10 text-center">
        <p className="text-slate-600">{error || "Something went wrong"}</p>
        <Link to={`/courses/${courseId}`} className="btn-primary mt-6 inline-block">
          View course
        </Link>
      </div>
    );
  }

  if (flat.length === 0) {
    return (
      <div className="glass mx-auto max-w-md rounded-3xl p-10 text-center">
        <p className="text-slate-600">Content for this course is coming soon.</p>
        <Link to="/my-learning" className="btn-primary mt-6 inline-block">
          Back to My Learning
        </Link>
      </div>
    );
  }

  const completedSet = new Set(completed);
  const completedCount = flat.filter((l) => completedSet.has(l._id)).length;
  const percent = Math.round((completedCount / flat.length) * 100);
  const isCompleted = completedSet.has(currentId);
  const prev = flat[currentIndex - 1];
  const next = flat[currentIndex + 1];

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link to="/my-learning" className="text-sm text-violet-600 hover:text-violet-700">
            ← My Learning
          </Link>
          <h1 className="text-2xl font-extrabold text-slate-900">{data.course.title}</h1>
        </div>
        <div className="w-full sm:w-64">
          <ProgressBar percent={percent} />
          <p className="mt-1 text-xs text-slate-500">
            {completedCount} of {flat.length} completed · {percent}%
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left: video */}
        <div className="space-y-4 lg:col-span-2">
          <div className="glass overflow-hidden rounded-3xl">
            <div className="aspect-video bg-slate-900">
              {videoError ? (
                <p className="flex h-full items-center justify-center p-6 text-center text-sm text-red-300">
                  {videoError}
                </p>
              ) : video ? (
                <video
                  key={video.videoUrl}
                  ref={videoRef}
                  src={video.videoUrl}
                  controls
                  controlsList="nodownload"
                  autoPlay={autoPlayRef.current}
                  onLoadedMetadata={handleLoadedMetadata}
                  onTimeUpdate={handleTimeUpdate}
                  onPause={handlePause}
                  onEnded={handleEnded}
                  className="h-full w-full"
                />
              ) : (
                <div className="flex h-full items-center justify-center">
                  <div className="h-10 w-10 animate-spin rounded-full border-4 border-white/20 border-t-violet-400" />
                </div>
              )}
            </div>
          </div>

          <div className="glass rounded-3xl p-5">
            <h2 className="text-xl font-bold text-slate-900">{current.title}</h2>
            <p className="mt-1 text-sm text-slate-500">
              Lecture {currentIndex + 1} of {flat.length} · {formatDuration(current.duration)}
            </p>

            {actionError && (
              <p className="mt-3 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600">
                {actionError}
              </p>
            )}

            <div className="mt-4 flex flex-wrap gap-3">
              <button
                onClick={() => prev && goToLecture(prev)}
                disabled={!prev}
                className="btn-ghost disabled:opacity-40"
              >
                Previous
              </button>
              <button
                onClick={() => setLectureCompleted(currentId, !isCompleted)}
                className={isCompleted ? "btn-ghost" : "btn-primary !py-2 text-sm"}
              >
                {isCompleted ? "✓ Completed (undo)" : "Mark as complete"}
              </button>
              <button
                onClick={() => next && goToLecture(next)}
                disabled={!next}
                className="btn-ghost disabled:opacity-40"
              >
                Next
              </button>
            </div>

            {video?.notes && (
              <a
                href={video.notes.url}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-block text-sm font-medium text-violet-600 hover:text-violet-700"
              >
                Download notes: {video.notes.name}
              </a>
            )}
          </div>
        </div>

        {/* Right: syllabus */}
        <aside className="glass max-h-[75vh] overflow-y-auto rounded-3xl lg:sticky lg:top-24 lg:self-start">
          {data.sections.map((section) => (
            <div key={section._id}>
              <h3 className="sticky top-0 bg-white/70 px-5 py-3 text-sm font-bold text-slate-900 backdrop-blur">
                {section.title}
              </h3>
              <ul>
                {section.lectures.map((lecture) => {
                  const active = lecture._id === currentId;
                  const done = completedSet.has(lecture._id);
                  return (
                    <li key={lecture._id}>
                      <button
                        onClick={() => goToLecture(lecture)}
                        className={`flex w-full items-center gap-3 px-5 py-3 text-left text-sm transition ${
                          active ? "bg-violet-100/70" : "hover:bg-white/60"
                        }`}
                      >
                        <span
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-xs ${
                            done
                              ? "border-emerald-500 bg-emerald-500 text-white"
                              : "border-slate-300 text-transparent"
                          }`}
                        >
                          ✓
                        </span>
                        <span
                          className={`flex-1 ${
                            active ? "font-semibold text-violet-700" : "text-slate-700"
                          }`}
                        >
                          {lecture.title}
                        </span>
                        <span className="shrink-0 text-xs text-slate-500">
                          {formatDuration(lecture.duration)}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </aside>
      </div>
    </div>
  );
};

export default Player;