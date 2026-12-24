import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import api from "../api/axios";
import Spinner from "../components/Spinner";
import useAuth from "../hooks/useAuth";
import getErrorMessage from "../utils/getErrorMessage";
import loadRazorpay from "../utils/loadRazorpay";
import { formatDuration, formatPrice } from "../utils/formatters";
import PreviewModal from "../components/PreviewModal";

const CourseDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [enrolled, setEnrolled] = useState(false);
  const [paying, setPaying] = useState(false);
  const [payError, setPayError] = useState("");
  const [previewLecture, setPreviewLecture] = useState(null);

  // Course ka data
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

  // Logged-in user already enrolled hai ya nahi
  useEffect(() => {
    if (!user) {
      setEnrolled(false);
      return;
    }
    api
      .get(`/payment/status/${id}`)
      .then((res) => setEnrolled(res.data.enrolled))
      .catch(() => {});
  }, [user, id]);

  const goToResult = (path, state) => navigate(path, { replace: true, state });

  const handleBuy = async () => {
    if (!user) {
      navigate("/login", { state: { from: location } });
      return;
    }

    setPayError("");
    setPaying(true);

    try {
      // 1. Backend par order banao (price backend DB se leta hai)
      const { data } = await api.post("/payment/create-order", { courseId: course._id });

      // Free course: seedha enroll ho gaya
      if (data.free) {
        goToResult("/payment/success", { courseTitle: course.title });
        return;
      }

      // 2. Razorpay script load
      const loaded = await loadRazorpay();
      if (!loaded) {
        setPayError("Could not load the payment window. Check your internet or disable ad blockers.");
        setPaying(false);
        return;
      }

      // 3. Popup options
      const options = {
        key: data.keyId,
        amount: data.amount,
        currency: data.currency,
        order_id: data.orderId,
        name: "SkillHub",
        description: data.courseTitle,
        prefill: { name: data.user.name, email: data.user.email },
        theme: { color: "#7c3aed" },

        // Payment ho gayi: backend se verify karwao
        handler: async (response) => {
          try {
            await api.post("/payment/verify", {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            goToResult("/payment/success", { courseTitle: course.title });
          } catch (err) {
            goToResult("/payment/failed", {
              courseId: course._id,
              message:
                "We could not verify your payment. If money was deducted, you will be enrolled automatically shortly.",
            });
          }
        },

        // User ne popup band kar diya
        modal: { ondismiss: () => setPaying(false) },
      };

      const rzp = new window.Razorpay(options);

      // Payment fail hui (card decline, etc.)
      rzp.on("payment.failed", (response) => {
        goToResult("/payment/failed", {
          courseId: course._id,
          message: response.error?.description || "Payment failed. Please try again.",
        });
      });

      rzp.open();
    } catch (err) {
      setPayError(getErrorMessage(err));
      setPaying(false);
    }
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
            Instructor:{" "}
            <span className="font-medium text-slate-700">{course.instructor?.name}</span>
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
                        {lecture.isPreview ? (
                          <button
                            onClick={() => setPreviewLecture(lecture)}
                            className="text-left text-violet-700 hover:underline"
                          >
                            ▶ {lecture.title}
                          </button>
                        ) : (
                          <span className="text-slate-700">{lecture.title}</span>
                        )}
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

            {enrolled ? (
              <>
                <p className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
                  You are enrolled in this course.
                </p>
                <Link to={`/learn/${course._id}`} className="btn-primary mt-4 block text-center">
                  Continue learning
                </Link>
              </>
            ) : (
              <button
                onClick={handleBuy}
                disabled={paying}
                className="btn-primary mt-5 w-full"
              >
                {paying ? "Processing..." : course.price === 0 ? "Enroll for free" : "Buy Now"}
              </button>
            )}

            {payError && (
              <p className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600">
                {payError}
              </p>
            )}
          </div>
        </div>
      </aside>

      {/* Free preview modal */}
      {previewLecture && (
        <PreviewModal lecture={previewLecture} onClose={() => setPreviewLecture(null)} />
      )}
    </div>
  );
};

export default CourseDetail;