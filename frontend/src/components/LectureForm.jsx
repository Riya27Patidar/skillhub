import { useState } from "react";
import api from "../api/axios";
import ProgressBar from "./ProgressBar";
import getErrorMessage from "../utils/getErrorMessage";

const MAX_VIDEO_MB = 100;

const LectureForm = ({ sectionId, lecture, onClose, onSaved }) => {
  const isEdit = Boolean(lecture);

  const [title, setTitle] = useState(lecture?.title || "");
  const [isPreview, setIsPreview] = useState(lecture?.isPreview || false);
  const [video, setVideo] = useState(null);
  const [notes, setNotes] = useState(null);
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const pickVideo = (e) => {
    const file = e.target.files[0];
    setError("");
    if (!file) return setVideo(null);
    if (!file.type.startsWith("video/")) {
      setError("Please choose a video file");
      e.target.value = "";
      return;
    }
    if (file.size > MAX_VIDEO_MB * 1024 * 1024) {
      setError(`Video must be smaller than ${MAX_VIDEO_MB} MB`);
      e.target.value = "";
      return;
    }
    setVideo(file);
  };

  const pickNotes = (e) => {
    const file = e.target.files[0];
    setError("");
    if (!file) return setNotes(null);
    if (file.type !== "application/pdf") {
      setError("Notes must be a PDF file");
      e.target.value = "";
      return;
    }
    setNotes(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!isEdit && !video) {
      setError("Please choose a video file");
      return;
    }

    const body = new FormData();
    body.append("title", title);
    body.append("isPreview", String(isPreview));
    if (video) body.append("video", video);
    if (notes) body.append("notes", notes);

    setUploading(true);
    setProgress(0);

    try {
      const config = {
        onUploadProgress: (event) => {
          if (event.total) setProgress(Math.round((event.loaded * 100) / event.total));
        },
      };

      if (isEdit) await api.put(`/lectures/${lecture._id}`, body, config);
      else await api.post(`/sections/${sectionId}/lectures`, body, config);

      onSaved();
    } catch (err) {
      setError(getErrorMessage(err));
      setUploading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
      onClick={uploading ? undefined : onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="glass w-full max-w-lg space-y-5 rounded-3xl bg-white/85 p-6"
      >
        <h3 className="text-xl font-bold text-slate-900">
          {isEdit ? "Edit lecture" : "Add lecture"}
        </h3>

        {error && (
          <p className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600">
            {error}
          </p>
        )}

        <div>
          <label className="mb-1.5 block text-sm text-slate-700" htmlFor="lecture-title">
            Title
          </label>
          <input
            id="lecture-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            minLength={2}
            maxLength={150}
            disabled={uploading}
            className="glass-input"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm text-slate-700">
            Video {isEdit && <span className="text-slate-400">(leave empty to keep current)</span>}
          </label>
          <input
            type="file"
            accept="video/*"
            onChange={pickVideo}
            disabled={uploading}
            className="glass-input !p-2 text-sm"
          />
          <p className="mt-1 text-xs text-slate-500">Max {MAX_VIDEO_MB} MB</p>
        </div>

        <div>
          <label className="mb-1.5 block text-sm text-slate-700">
            Notes PDF <span className="text-slate-400">(optional)</span>
            {isEdit && lecture.notes?.originalName && (
              <span className="text-slate-400"> · current: {lecture.notes.originalName}</span>
            )}
          </label>
          <input
            type="file"
            accept="application/pdf"
            onChange={pickNotes}
            disabled={uploading}
            className="glass-input !p-2 text-sm"
          />
        </div>

        <label className="flex items-center gap-3 text-sm text-slate-700">
          <input
            type="checkbox"
            checked={isPreview}
            onChange={(e) => setIsPreview(e.target.checked)}
            disabled={uploading}
            className="h-4 w-4 accent-violet-600"
          />
          Free preview (visitors can watch this without buying)
        </label>

        {uploading && (
          <div>
            <ProgressBar percent={progress} />
            <p className="mt-2 text-xs text-slate-500">
              {progress < 100
                ? `Uploading to server... ${progress}%`
                : "Processing on Cloudinary, please wait..."}
            </p>
          </div>
        )}

        <div className="flex justify-end gap-3">
          <button type="button" onClick={onClose} disabled={uploading} className="btn-ghost disabled:opacity-50">
            Cancel
          </button>
          <button type="submit" disabled={uploading} className="btn-primary !py-2">
            {uploading ? "Please wait..." : isEdit ? "Save" : "Upload lecture"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default LectureForm;