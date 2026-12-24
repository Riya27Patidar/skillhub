import { NavLink, Outlet } from "react-router-dom";

const links = [
  { to: "/admin", label: "Dashboard", end: true },
  { to: "/admin/courses", label: "Courses" },
  { to: "/admin/students", label: "Students" },
  { to: "/admin/orders", label: "Orders" },
  
];

const AdminLayout = () => (
  <div className="grid gap-6 lg:grid-cols-[220px_minmax(0,1fr)]">
    <aside className="glass h-fit rounded-3xl p-3 lg:sticky lg:top-24">
      <p className="px-3 pb-2 pt-1 text-xs font-semibold uppercase tracking-wider text-slate-400">
        Admin
      </p>
      <nav className="flex gap-2 overflow-x-auto lg:flex-col">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.end}
            className={({ isActive }) =>
              `whitespace-nowrap rounded-xl px-4 py-2.5 text-sm font-medium transition ${
                isActive
                  ? "bg-gradient-to-r from-violet-500 to-sky-500 text-white shadow"
                  : "text-slate-600 hover:bg-white/70"
              }`
            }
          >
            {link.label}
          </NavLink>
        ))}
      </nav>
    </aside>

    <section className="min-w-0">
      <Outlet />
    </section>
  </div>
);

export default AdminLayout;