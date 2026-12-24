import { useEffect, useState } from "react";
import api from "../api/axios";
import getErrorMessage from "../utils/getErrorMessage";

const PreviewModal = ({ lecture, onClose }) => {
  const [videoUrl, setVideoUrl] = useState("");
  const [error, setError] = useState("");

  // Video ka signed URL backend se (preview lecture guest ko bhi milta hai)
  useEffect(() => {
    let cancelled = false;
    setVideoUrl("");
    setError("");

    api
      .get(`/lectures/${lecture._id}/video`)
      .then((res) => !cancelled && setVideoUrl(res.data.videoUrl))
      .catch((err) => !cancelled && setError(getErrorMessage(err)));

    return () => {
      cancelled = true;
    };
  }, [lecture._id]);

  // Escape dabane par band
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="glass w-full max-w-3xl overflow-hidden rounded-3xl bg-white/80"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-3">
          <h3 className="font-semibold text-slate-900">{lecture.title}</h3>
          <button onClick={onClose} className="btn-ghost !px-3 !py-1">
            Close
          </button>
        </div>

        <div className="aspect-video bg-slate-900">
          {error ? (
            <p className="flex h-full items-center justify-center p-6 text-center text-sm text-red-300">
              {error}
            </p>
          ) : videoUrl ? (
            <video
              src={videoUrl}
              controls
              autoPlay
              controlsList="nodownload"
              className="h-full w-full"
            />
          ) : (
            <p className="flex h-full items-center justify-center text-sm text-white/60">
              Loading...
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default PreviewModal;