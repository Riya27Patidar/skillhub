import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../../api/axios";
import LectureForm from "../../components/LectureForm";
import Spinner from "../../components/Spinner";
import getErrorMessage from "../../utils/getErrorMessage";
import { formatDuration } from "../../utils/formatters";

const CourseContent = () => {
  const { id } = useParams();

  const [course, setCourse] = useState(null);
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [newSection, setNewSection] = useState("");
  const [busy, setBusy] = useState(false);
  const [lectureModal, setLectureModal] = useState(null); // { sectionId, lecture? }

  const load = useCallback(async () => {
    try {
      const [coursesRes, contentRes] = await Promise.all([
        api.get("/courses/admin/all"),
        api.get(`/courses/${id}/content`),
      ]);
      setCourse(coursesRes.data.courses.find((c) => c._id === id) || null);
      setSections(contentRes.data.sections);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  // Har action ka common wrapper: busy, error, reload
  const run = async (action) => {
    setBusy(true);
    setError("");
    try {
      await action();
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const addSection = (e) => {
    e.preventDefault();
    const title = newSection.trim();
    if (!title) return;
    run(async () => {
      await api.post(`/courses/${id}/sections`, { title });
      setNewSection("");
    });
  };

  const renameSection = (section) => {
    const title = window.prompt("Section title", section.title)?.trim();
    if (!title || title === section.title) return;
    run(() => api.put(`/sections/${section._id}`, { title }));
  };

  const deleteSection = (section) => {
    const ok = window.confirm(
      `Delete section "${section.title}"?\n\nAll ${section.lectures.length} lectures inside it, with their videos and notes, will be deleted.`
    );
    if (ok) run(() => api.delete(`/sections/${section._id}`));
  };

  const deleteLecture = (lecture) => {
    if (window.confirm(`Delete lecture "${lecture.title}"?`)) {
      run(() => api.delete(`/lectures/${lecture._id}`));
    }
  };

  // Do neighbours ke order values aapas me badal do
  const swapSections = (a, b) =>
    run(async () => {
      await Promise.all([
        api.put(`/sections/${a._id}`, { order: b.order }),
        api.put(`/sections/${b._id}`, { order: a.order }),
      ]);
    });

  const swapLectures = (a, b) =>
    run(async () => {
      const send = (lecture, order) => {
        const body = new FormData();
        body.append("order", String(order));
        return api.put(`/lectures/${lecture._id}`, body);
      };
      await Promise.all([send(a, b.order), send(b, a.order)]);
    });

  if (loading) return <Spinner />;

  if (!course) {
    return (
      <div className="glass rounded-3xl p-10 text-center">
        <p className="text-slate-600">{error || "Course not found"}</p>
        <Link to="/admin/courses" className="btn-primary mt-5 inline-block">
          Back to courses
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <Link to="/admin/courses" className="text-sm text-violet-600 hover:text-violet-700">
          ← Courses
        </Link>
        <h1 className="text-3xl font-extrabold text-slate-900">{course.title}</h1>
        <p className="text-sm text-slate-500">Manage sections and lectures</p>
      </div>

      {error && (
        <p className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600">
          {error}
        </p>
      )}

      <form onSubmit={addSection} className="glass flex gap-3 rounded-3xl p-4">
        <input
          value={newSection}
          onChange={(e) => setNewSection(e.target.value)}
          placeholder="New section title (e.g. Introduction)"
          maxLength={100}
          className="glass-input"
        />
        <button type="submit" disabled={busy} className="btn-primary shrink-0">
          Add section
        </button>
      </form>

      {sections.length === 0 ? (
        <p className="glass rounded-3xl p-10 text-center text-slate-500">
          No sections yet. Add your first section above.
        </p>
      ) : (
        sections.map((section, sIndex) => (
          <div key={section._id} className="glass overflow-hidden rounded-3xl">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/60 px-5 py-4">
              <h2 className="font-bold text-slate-900">
                {sIndex + 1}. {section.title}
              </h2>
              <div className="flex flex-wrap gap-2">
                <button
                  disabled={busy || sIndex === 0}
                  onClick={() => swapSections(section, sections[sIndex - 1])}
                  className="btn-ghost !px-3 !py-1 disabled:opacity-40"
                  title="Move up"
                >
                  ↑
                </button>
                <button
                  disabled={busy || sIndex === sections.length - 1}
                  onClick={() => swapSections(section, sections[sIndex + 1])}
                  className="btn-ghost !px-3 !py-1 disabled:opacity-40"
                  title="Move down"
                >
                  ↓
                </button>
                <button onClick={() => renameSection(section)} disabled={busy} className="btn-ghost !py-1">
                  Rename
                </button>
                <button
                  onClick={() => deleteSection(section)}
                  disabled={busy}
                  className="btn-ghost !py-1 !text-red-600"
                >
                  Delete
                </button>
              </div>
            </div>

            <ul className="divide-y divide-white/60">
              {section.lectures.length === 0 && (
                <li className="px-5 py-4 text-sm text-slate-400">No lectures in this section.</li>
              )}

              {section.lectures.map((lecture, lIndex) => (
                <li key={lecture._id} className="flex flex-wrap items-center gap-3 px-5 py-3 text-sm">
                  <span className="min-w-0 flex-1">
                    <span className="font-medium text-slate-800">{lecture.title}</span>
                    <span className="ml-2 text-xs text-slate-500">
                      {formatDuration(lecture.duration)}
                    </span>
                    <span className="ml-2 inline-flex gap-1.5">
                      {lecture.isPreview && (
                        <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs text-emerald-700">
                          Free preview
                        </span>
                      )}
                      {lecture.notes?.originalName && (
                        <span className="rounded-full bg-sky-100 px-2 py-0.5 text-xs text-sky-700">
                          Notes
                        </span>
                      )}
                    </span>
                  </span>

                  <div className="flex gap-2">
                    <button
                      disabled={busy || lIndex === 0}
                      onClick={() => swapLectures(lecture, section.lectures[lIndex - 1])}
                      className="btn-ghost !px-3 !py-1 disabled:opacity-40"
                    >
                      ↑
                    </button>
                    <button
                      disabled={busy || lIndex === section.lectures.length - 1}
                      onClick={() => swapLectures(lecture, section.lectures[lIndex + 1])}
                      className="btn-ghost !px-3 !py-1 disabled:opacity-40"
                    >
                      ↓
                    </button>
                    <button
                      onClick={() => setLectureModal({ sectionId: section._id, lecture })}
                      disabled={busy}
                      className="btn-ghost !py-1"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => deleteLecture(lecture)}
                      disabled={busy}
                      className="btn-ghost !py-1 !text-red-600"
                    >
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>

            <div className="border-t border-white/60 px-5 py-3">
              <button
                onClick={() => setLectureModal({ sectionId: section._id })}
                disabled={busy}
                className="text-sm font-medium text-violet-600 hover:text-violet-700"
              >
                + Add lecture
              </button>
            </div>
          </div>
        ))
      )}

      {lectureModal && (
        <LectureForm
          sectionId={lectureModal.sectionId}
          lecture={lectureModal.lecture}
          onClose={() => setLectureModal(null)}
          onSaved={() => {
            setLectureModal(null);
            load();
          }}
        />
      )}
    </div>
  );
};

export default CourseContent;