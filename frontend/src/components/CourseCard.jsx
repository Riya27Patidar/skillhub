import { Link } from "react-router-dom";
import { formatPrice } from "../utils/formatters";

const CourseCard = ({ course }) => (
  <Link
    to={`/courses/${course._id}`}
    className="glass glass-hover flex flex-col overflow-hidden rounded-3xl"
  >
    <div className="aspect-video overflow-hidden bg-violet-100">
      {course.thumbnail?.url && (
        <img
          src={course.thumbnail.url}
          alt={course.title}
          loading="lazy"
          className="h-full w-full object-cover"
        />
      )}
    </div>

    <div className="flex flex-1 flex-col p-5">
      <div className="flex flex-wrap gap-2 text-xs">
        <span className="rounded-full bg-violet-100 px-2.5 py-1 font-medium text-violet-700">
          {course.category}
        </span>
        <span className="rounded-full bg-sky-100 px-2.5 py-1 font-medium capitalize text-sky-700">
          {course.level}
        </span>
      </div>

      <h3 className="mt-3 line-clamp-2 text-lg font-bold text-slate-900">
        {course.title}
      </h3>
      <p className="mt-1 text-sm text-slate-500">by {course.instructor?.name}</p>

      <p className="mt-auto pt-4 text-xl font-extrabold text-slate-900">
        {formatPrice(course.price)}
      </p>
    </div>
  </Link>
);

export default CourseCard;