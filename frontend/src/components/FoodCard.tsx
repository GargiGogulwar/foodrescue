import Link from "next/link";
import { FoodListing } from "@/types";
import StatusBadge from "./StatusBadge";
import { MapPin, Clock, Scale, Leaf } from "lucide-react";
import { format } from "date-fns";

export default function FoodCard({
  food,
  onClaim,
  claiming = false,
}: {
  food: FoodListing;
  onClaim?: (id: string) => void;
  claiming?: boolean;
}) {
  return (
    <div className="card flex flex-col gap-4 transition hover:shadow-card">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-gray-900">{food.title}</h3>
          <p className="text-xs text-gray-500">{food.foodType}</p>
        </div>
        <StatusBadge status={food.status} />
      </div>

      <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-gray-600">
        <span className="flex items-center gap-1.5">
          <Scale size={14} className="text-brand-600" /> {food.quantity} {food.unit}
        </span>
        <span className="flex items-center gap-1.5">
          <MapPin size={14} className="text-brand-600" /> {food.area}
        </span>
        <span className="flex items-center gap-1.5">
          <Clock size={14} className="text-brand-600" /> {format(new Date(food.pickupBefore), "d MMM, h:mm a")}
        </span>
      </div>

      <div className="flex items-center justify-between border-t border-gray-100 pt-3">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
            food.foodPreference === "Vegetarian" ? "bg-brand-50 text-brand-700" : "bg-orange-50 text-orange-700"
          }`}
        >
          <Leaf size={12} /> {food.foodPreference}
        </span>
        <span className="text-xs text-gray-400">by {food.donorName || "Donor"}</span>
      </div>

      <div className="flex gap-2">
        <Link href={`/foods/${food.id}`} className="btn-secondary flex-1 text-sm">
          View Details
        </Link>
        {onClaim && food.status === "Available" && (
          <button
            onClick={() => onClaim(food.id)}
            disabled={claiming}
            className="btn-primary flex-1 text-sm"
          >
            {claiming ? "Claiming..." : "Claim"}
          </button>
        )}
      </div>
    </div>
  );
}
