import { FoodStatus } from "@/types";

const STYLES: Record<FoodStatus, string> = {
  Available: "bg-brand-100 text-brand-700",
  Claimed: "bg-amber-100 text-amber-700",
  "Picked Up": "bg-blue-100 text-blue-700",
  Distributed: "bg-gray-200 text-gray-700",
  Expired: "bg-red-100 text-red-700",
};

export default function StatusBadge({ status }: { status: FoodStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${STYLES[status]}`}
    >
      {status}
    </span>
  );
}
