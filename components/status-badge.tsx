const STATUS_STYLES: Record<string, string> = {
  pending: "bg-[#f3e6c8] text-[#6d5420]",
  approved: "bg-[#dce8e1] text-[#1e4337]",
  declined: "bg-[#f0ddd6] text-[#7a3d2c]",
  returned: "bg-[#e4e7ea] text-[#3d474f]",
  cancelled: "bg-[#ece7e1] text-[#5c564e]",
  available: "bg-[#dce8e1] text-[#1e4337]",
  loaned: "bg-[#f3e6c8] text-[#6d5420]",
};

export function StatusBadge({ status }: { status: string }) {
  const style = STATUS_STYLES[status] ?? "bg-[#ece7e1] text-[#5c564e]";
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold tracking-wide uppercase transition-colors duration-200 ${style}`}
    >
      {status}
    </span>
  );
}
