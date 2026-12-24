import { Link, NavLink, useNavigate } from "react-router-dom";
import useAuth from "../hooks/useAuth";

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

 const linkClass = ({ isActive }) =>
  `text-sm transition ${
    isActive ? "font-semibold text-slate-900" : "text-slate-500 hover:text-slate-900"
  }`;

  return (
    <header className="sticky top-4 z-50 mx-auto mt-4 max-w-6xl px-4">
      <nav className="glass flex items-center justify-between rounded-2xl px-5 py-3">
        <Link to="/" className="text-xl font-extrabold tracking-tight">
          <span className="bg-gradient-to-r from-violet-600 to-sky-500 bg-clip-text text-transparent">
             SkillHub
          </span>
        </Link>

        <div className="flex items-center gap-5">
          <NavLink to="/" className={linkClass} end>
            Home
          </NavLink>
          <NavLink to="/courses" className={linkClass}>
            Courses
          </NavLink>

          {user ? (
            <>
              <NavLink to="/my-learning" className={linkClass}>
                My Learning
              </NavLink>
              <NavLink to="/orders" className={linkClass}>
                 Orders
              </NavLink>
              {user.role === "admin" && (
              <NavLink to="/admin" className={linkClass}>
                Admin
              </NavLink>
             )}
             <span className="hidden text-sm text-slate-500 sm:inline">
                Hi, {user.name}
             </span>
              <button onClick={handleLogout} className="btn-ghost">
                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={linkClass}>
                Login
              </NavLink>
              <Link to="/register" className="btn-primary !py-1.5 text-sm">
                Sign up
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
};

export default Navbar;