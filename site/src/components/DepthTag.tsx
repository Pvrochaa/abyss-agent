export default function DepthTag({
  depth,
  label,
}: {
  depth: number;
  label: string;
}) {
  return (
    <div className="font-mono-tag mb-5 flex items-center gap-3 text-[11px] uppercase text-skylight/80">
      <span className="h-px w-8 bg-steel" />
      <span>
        {depth.toLocaleString("en-US")}m · {label}
      </span>
    </div>
  );
}
