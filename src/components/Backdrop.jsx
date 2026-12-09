/**
 * "Twilight Aurora" wallpaper behind the liquid glass.
 * Light: soft lavender daylight with violet / pink / sky glows.
 * Dark: aurora lights over a midnight-indigo sky.
 */
export default function Backdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-canvas">
      <div className="absolute -left-[12%] -top-[18%] size-[46rem] rounded-full bg-[#8b74ff]/30 blur-[100px] animate-blob dark:bg-[#6a3ff5]/35" />
      <div className="absolute -right-[10%] top-[2%] size-[38rem] rounded-full bg-[#f472b6]/22 blur-[100px] animate-blob [animation-delay:-7s] dark:bg-[#db2777]/25" />
      <div className="absolute bottom-[-22%] left-[28%] size-[44rem] rounded-full bg-[#7dd3fc]/30 blur-[110px] animate-blob [animation-delay:-14s] dark:bg-[#0ea5e9]/20" />
      <div className="absolute bottom-[8%] right-[10%] size-[26rem] rounded-full bg-[#c4b5fd]/40 blur-[90px] animate-blob [animation-delay:-4s] dark:bg-[#8b5cf6]/25" />
      <div className="absolute left-[38%] top-[22%] size-[22rem] rounded-full bg-white/80 blur-[90px] animate-blob [animation-delay:-10s] dark:bg-[#22d3ee]/10" />
      {/* fine grid so the glass has texture to blur */}
      <div className="grid-bg absolute inset-0 opacity-50 [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />
    </div>
  );
}
