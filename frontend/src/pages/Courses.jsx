import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import api from "../api/axios";
import CourseCard from "../components/CourseCard";
import Pagination from "../components/Pagination";
import Spinner from "../components/Spinner";
import useDebounce from "../hooks/useDebounce";
import getErrorMessage from "../utils/getErrorMessage";

const PRICE_OPTIONS = [
  { id: "", label: "Any price" },
  { id: "free", label: "Free", min: 0, max: 0 },
  { id: "under500", label: "Under ₹500", max: 500 },
  { id: "500to1000", label: "₹500 - ₹1000", min: 500, max: 1000 },
  { id: "above1000", label: "Above ₹1000", min: 1000 },
];

const SORT_OPTIONS = [
  { id: "newest", label: "Newest" },
  { id: "oldest", label: "Oldest" },
  { id: "price_asc", label: "Price: low to high" },
  { id: "price_desc", label: "Price: high to low" },
];

const selectClass = "glass-input !w-auto min-w-[10rem]";

const Courses = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  // URL hi "single source of truth" hai
  const search = searchParams.get("search") || "";
  const category = searchParams.get("category") || "";
  const level = searchParams.get("level") || "";
  const price = searchParams.get("price") || "";
  const sort = searchParams.get("sort") || "newest";
  const page = Number(searchParams.get("page")) || 1;

  const [searchText, setSearchText] = useState(search);
  const debouncedSearch = useDebounce(searchText);

  const [courses, setCourses] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const updateParams = (changes) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(changes).forEach(([key, value]) => {
      if (value) next.set(key, value);
      else next.delete(key);
    });
    // Filter badla to page 1 par wapas
    if (!("page" in changes)) next.delete("page");
    setSearchParams(next);
  };

  // Typing rukne ke baad hi URL update
  useEffect(() => {
    if (debouncedSearch !== search) updateParams({ search: debouncedSearch });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  // Categories ek baar
  useEffect(() => {
    api
      .get("/courses/categories")
      .then((res) => setCategories(res.data.categories))
      .catch(() => {});
  }, []);

  // URL badle to courses dobara laao
  const query = searchParams.toString();
  useEffect(() => {
    const controller = new AbortController();

    const load = async () => {
      setLoading(true);
      setError("");

      const params = { page, limit: 9, sort };
      if (search) params.search = search;
      if (category) params.category = category;
      if (level) params.level = level;

      const priceOption = PRICE_OPTIONS.find((o) => o.id === price);
      if (priceOption?.min !== undefined) params.minPrice = priceOption.min;
      if (priceOption?.max !== undefined) params.maxPrice = priceOption.max;

      try {
        const { data } = await api.get("/courses", {
          params,
          signal: controller.signal,
        });
        setCourses(data.courses);
        setPagination(data.pagination);
      } catch (err) {
        if (err.code === "ERR_CANCELED") return;
        setError(getErrorMessage(err));
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    load();
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  const handlePageChange = (newPage) => {
    updateParams({ page: newPage > 1 ? String(newPage) : "" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const clearFilters = () => {
    setSearchText("");
    setSearchParams({});
  };

  const hasFilters = search || category || level || price || sort !== "newest";

  return (
    <div>
      <h1 className="text-3xl font-extrabold text-slate-900">All courses</h1>

      {/* Filters */}
      <div className="glass mt-6 space-y-4 rounded-3xl p-5">
        <input
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          placeholder="Search by title or description..."
          className="glass-input"
        />

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={category}
            onChange={(e) => updateParams({ category: e.target.value })}
            className={selectClass}
          >
            <option value="">All categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <select
            value={level}
            onChange={(e) => updateParams({ level: e.target.value })}
            className={selectClass}
          >
            <option value="">All levels</option>
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>

          <select
            value={price}
            onChange={(e) => updateParams({ price: e.target.value })}
            className={selectClass}
          >
            {PRICE_OPTIONS.map((o) => (
              <option key={o.id} value={o.id}>
                {o.label}
              </option>
            ))}
          </select>

          <select
            value={sort}
            onChange={(e) => updateParams({ sort: e.target.value })}
            className={selectClass}
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.id} value={o.id}>
                {o.label}
              </option>
            ))}
          </select>

          {hasFilters && (
            <button onClick={clearFilters} className="btn-ghost">
              Clear all
            </button>
          )}
        </div>
      </div>

      {/* Results */}
      <div className="mt-8">
        {error && (
          <p className="mb-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600">
            {error}
          </p>
        )}

        {loading ? (
          <Spinner />
        ) : courses.length === 0 ? (
          <p className="glass rounded-3xl p-10 text-center text-slate-500">
            No courses found. Try changing your filters.
          </p>
        ) : (
          <>
            <p className="mb-4 text-sm text-slate-500">
              {pagination?.total} course{pagination?.total === 1 ? "" : "s"} found
            </p>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {courses.map((course) => (
                <CourseCard key={course._id} course={course} />
              ))}
            </div>
            <Pagination
              page={pagination.page}
              totalPages={pagination.totalPages}
              onChange={handlePageChange}
            />
          </>
        )}
      </div>
    </div>
  );
};

export default Courses;