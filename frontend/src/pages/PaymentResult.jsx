import { Link, useLocation } from "react-router-dom";

const PaymentResult = ({ success }) => {
  const { state } = useLocation();

  return (
    <div className="glass mx-auto mt-10 max-w-md rounded-3xl p-10 text-center">
      <div
        className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full text-3xl ${
          success ? "bg-emerald-100 text-emerald-600" : "bg-red-100 text-red-600"
        }`}
      >
        {success ? "✓" : "✕"}
      </div>

      <h1 className="mt-5 text-2xl font-extrabold text-slate-900">
        {success ? "Payment successful" : "Payment failed"}
      </h1>

      <p className="mt-2 text-slate-600">
        {success
          ? state?.courseTitle
            ? `You are now enrolled in "${state.courseTitle}".`
            : "You are now enrolled."
          : state?.message || "Something went wrong with your payment."}
      </p>

      <div className="mt-8 flex flex-col gap-3">
        {success ? (
          <Link to="/my-learning" className="btn-primary">
            Go to My Learning
          </Link>
        ) : (
          <>
            {state?.courseId && (
              <Link to={`/courses/${state.courseId}`} className="btn-primary">
                Try again
              </Link>
            )}
            <Link to="/courses" className="btn-ghost">
              Browse courses
            </Link>
          </>
        )}
      </div>
    </div>
  );
};

export default PaymentResult;