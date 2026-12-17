/** The Pagelight mark: a glass page with violet-to-cyan light, and the wordmark. */
export default function Logo({ onClick }: { onClick?: () => void }) {
  return (
    <button onClick={onClick} className="flex shrink-0 items-center gap-2 text-left" aria-label="Pagelight home">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/emblem.png" alt="" width={28} height={34} className="h-[30px] w-[25px] rounded-[6px] bg-[#050507] object-cover" />
      <span className="text-[1.35rem] font-extrabold leading-none tracking-tight">
        Page
        <span className="bg-gradient-to-r from-violet to-cyan bg-clip-text text-transparent">light</span>
      </span>
    </button>
  );
}
