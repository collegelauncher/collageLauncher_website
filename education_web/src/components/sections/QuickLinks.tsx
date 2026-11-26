export function QuickLinks() {
  const links = [
    "Top Engineering Colleges",
    "Top Medical Colleges",
    "Top MBA Colleges",
    "Top Law Colleges",
    "Colleges by Location",
    "Top Ranked Colleges",
  ];

  return (
    <div className="flex-shrink-0 bg-primary rounded-xl p-3" style={{ width: "190px" }}>
      <div className="flex flex-col gap-1">
        {links.map((link, index) => (
          <div
            key={index}
            className="flex items-center gap-2 py-1.5 border-b border-white border-opacity-10 last:border-0"
          >
            <span className="w-2 h-2 bg-accent rounded-sm inline-block flex-shrink-0"></span>
            <span className="text-white text-xs">{link}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
