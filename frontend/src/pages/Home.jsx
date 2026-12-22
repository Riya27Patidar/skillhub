import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/axios";
import CourseCard from "../components/CourseCard";
import Spinner from "../components/Spinner";

const Home = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [courses, setCourses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [coursesRes, categoriesRes] = await Promise.all([
          api.get("/courses", { params: { limit: 6, sort: "newest" } }),
          api.get("/courses/categories"),
        ]);
        setCourses(coursesRes.data.courses);
        setCategories(categoriesRes.data.categories);
      } catch {
        // Home par error se page nahi tootna chahiye, khaali dikha do
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/courses?search=${encodeURIComponent(search.trim())}`);
  };

  return (
    <div className="space-y-16">
      {/* Hero */}
      <section className="glass mx-auto mt-6 rounded-3xl px-6 py-16 text-center sm:px-12">
        <span className="rounded-full border border-white/80 bg-white/60 px-4 py-1 text-xs text-slate-600">
          Learn. Build. Grow.
        </span>
        <h1 className="mt-6 text-4xl font-extrabold leading-tight text-slate-900 sm:text-5xl">
          Master new skills with{" "}
          <span className="bg-gradient-to-r from-violet-600 to-sky-500 bg-clip-text text-transparent">
            SkillHub
          </span>
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-slate-600">
          Premium video courses from expert instructors. Learn at your own pace.
        </p>

        <form onSubmit={handleSearch} className="mx-auto mt-8 flex max-w-xl gap-3">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search courses..."
            className="glass-input"
          />
          <button type="submit" className="btn-primary">
            Search
          </button>
        </form>
      </section>

      {/* Categories */}
      {categories.length > 0 && (
        <section>
          <h2 className="mb-4 text-2xl font-bold text-slate-900">Browse by category</h2>
          <div className="flex flex-wrap gap-3">
            {categories.map((cat) => (
              <Link
                key={cat}
                to={`/courses?category=${encodeURIComponent(cat)}`}
                className="glass glass-hover rounded-full px-5 py-2 text-sm font-medium text-slate-700"
              >
                {cat}
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Latest courses */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-slate-900">Latest courses</h2>
          <Link to="/courses" className="text-sm font-medium text-violet-600 hover:text-violet-700">
            View all
          </Link>
        </div>

        {loading ? (
          <Spinner />
        ) : courses.length === 0 ? (
          <p className="glass rounded-3xl p-8 text-center text-slate-500">
            No courses yet. Check back soon.
          </p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((course) => (
              <CourseCard key={course._id} course={course} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default Home;