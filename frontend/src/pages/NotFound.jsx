import { Link } from "react-router-dom";

const NotFound = () => (
  <div className="py-20 text-center">
    <h1 className="text-5xl font-bold">404</h1>
    <p className="mt-3 text-gray-600">This page does not exist.</p>
    <Link to="/" className="mt-4 inline-block text-blue-600 hover:underline">
      Go home
    </Link>
  </div>
);

export default NotFound;