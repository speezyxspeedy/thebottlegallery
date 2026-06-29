import { AlertCircle, CheckCircle2 } from "lucide-react";

export default function AuthNotice({ type = "error", children }) {
  if (!children) return null;

  const success = type === "success";
  const Icon = success ? CheckCircle2 : AlertCircle;

  return (
    <div
      className={`rounded-[8px] border px-4 py-3 text-sm font-semibold leading-6 ${
        success
          ? "border-emerald-200 bg-emerald-50 text-emerald-800"
          : "border-red-200 bg-red-50 text-red-700"
      }`}
    >
      <div className="flex gap-3">
        <Icon className="mt-0.5 h-4 w-4 shrink-0" />
        <span>{children}</span>
      </div>
    </div>
  );
}
