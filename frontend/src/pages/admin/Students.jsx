import { useEffect, useState } from "react";
import api from "../../api/axios";
import Pagination from "../../components/Pagination";
import Spinner from "../../components/Spinner";
import useDebounce from "../../hooks/useDebounce";
import getErrorMessage from "../../utils/getErrorMessage";
import { formatDate } from "../../utils/formatters";

const Students = () => {
  const [students, setStudents] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [searchText, setSearchText] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);

  const search = useDebounce(searchText);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");

    api
      .get("/admin/students", { params: { page, limit: 10, ...(search && { search }) } })
      .then((res) => {
        if (cancelled) return;
        setStudents(res.data.students);
        setPagination(res.data.pagination);
      })
      .catch((err) => !cancelled && setError(getErrorMessage(err)))
      .finally(() => !cancelled && setLoading(false));

    return () => {
      cancelled = true;
    };
  }, [search, page]);

  const handleSearchChange = (e) => {
    setSearchText(e.target.value);
    setPage(1); // naya search to page 1 se
  };

  const toggleBlock = async (student) => {
    const willBlock = !student.isBlocked;
    const ok = window.confirm(
      `${willBlock ? "Block" : "Unblock"} ${student.name}?`
    );
    if (!ok) return;

    setBusyId(student._id);
    setError("");
    try {
      await api.patch(`/admin/students/${student._id}/block`, { isBlocked: willBlock });
      setStudents((prev) =>
        prev.map((s) => (s._id === student._id ? { ...s, isBlocked: willBlock } : s))
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-extrabold text-slate-900">Students</h1>

      <input
        value={searchText}
        onChange={handleSearchChange}
        placeholder="Search by name or email..."
        className="glass-input max-w-md"
      />

      {error && (
        <p className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600">
          {error}
        </p>
      )}

      {loading ? (
        <Spinner />
      ) : students.length === 0 ? (
        <p className="glass rounded-3xl p-10 text-center text-slate-500">No students found.</p>
      ) : (
        <>
          <div className="glass overflow-x-auto rounded-3xl">
            <table className="w-full text-left text-sm">
              <thead className="text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-4">Student</th>
                  <th className="px-6 py-4">Courses bought</th>
                  <th className="px-6 py-4">Joined</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/60">
                {students.map((student) => (
                  <tr key={student._id}>
                    <td className="px-6 py-4">
                      <p className="font-medium text-slate-900">{student.name}</p>
                      <p className="text-xs text-slate-500">{student.email}</p>
                    </td>
                    <td className="px-6 py-4">
                      {student.courses.length === 0 ? (
                        <span className="text-slate-400">None</span>
                      ) : (
                        <div className="flex flex-wrap gap-1.5">
                          {student.courses.map((course) => (
                            <span
                              key={course._id}
                              className="rounded-full bg-violet-100 px-2.5 py-0.5 text-xs text-violet-700"
                            >
                              {course.title}
                            </span>
                          ))}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 text-slate-500">{formatDate(student.createdAt)}</td>
                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                          student.isBlocked
                            ? "bg-red-100 text-red-700"
                            : "bg-emerald-100 text-emerald-700"
                        }`}
                      >
                        {student.isBlocked ? "Blocked" : "Active"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => toggleBlock(student)}
                        disabled={busyId === student._id}
                        className="btn-ghost disabled:opacity-50"
                      >
                        {student.isBlocked ? "Unblock" : "Block"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            onChange={setPage}
          />
        </>
      )}
    </div>
  );
};

export default Students;