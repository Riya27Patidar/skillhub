import { Outlet } from "react-router-dom";
import Navbar from "../components/Navbar";

const MainLayout = () => (
  <div className="relative min-h-screen overflow-x-clip">
    {/* Background (fixed, peeche) */}
    <div className="fixed inset-0 -z-10 overflow-hidden bg-gradient-to-br from-[#eef2ff] via-[#f5f3ff] to-[#ecfeff]">
      <div
        className="absolute inset-0 bg-cover bg-center opacity-20"
        style={{ backgroundImage: "url('/bg.jpg')" }}
      />
      <div className="absolute -left-32 -top-32 h-96 w-96 rounded-full bg-violet-400/40 blur-3xl" />
      <div className="absolute -right-24 top-1/3 h-96 w-96 rounded-full bg-sky-300/40 blur-3xl" />
      <div className="absolute -bottom-32 left-1/3 h-96 w-96 rounded-full bg-pink-300/40 blur-3xl" />
    </div>

    <Navbar />
    <main className="mx-auto max-w-6xl px-4 pb-16 pt-10">
      <Outlet />
    </main>
  </div>
);

export default MainLayout;