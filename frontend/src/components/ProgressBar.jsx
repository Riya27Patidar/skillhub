const ProgressBar = ({ percent = 0 }) => (
  <div className="h-2 w-full overflow-hidden rounded-full bg-white/70">
    <div
      className="h-full rounded-full bg-gradient-to-r from-violet-500 to-sky-500 transition-all duration-500"
      style={{ width: `${Math.min(100, Math.max(0, percent))}%` }}
    />
  </div>
);

export default ProgressBar;