import { Link } from "react-router-dom";

const NotFound = () => (
  <div className="glass mx-auto mt-10 max-w-md rounded-3xl p-10 text-center">
    <h1 className="bg-gradient-to-r from-violet-600 to-sky-500 bg-clip-text text-6xl font-extrabold text-transparent">
      404
    </h1>
    <p className="mt-3 text-slate-600">This page does not exist.</p>
    <Link to="/" className="btn-primary mt-6 inline-block">
      Go home
    </Link>
  </div>
);

export default NotFound;