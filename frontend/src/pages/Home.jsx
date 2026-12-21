import { Link } from "react-router-dom";

const Home = () => (
  <section className="glass mx-auto mt-6 max-w-3xl rounded-3xl px-6 py-16 text-center sm:px-12">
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
      Premium video courses from expert instructors. Courses will appear here soon.
    </p>
    <Link to="/register" className="btn-primary mt-8 inline-block">
      Get started
    </Link>
  </section>
);

export default Home;