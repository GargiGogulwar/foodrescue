"use client";

import { useState, FormEvent } from "react";
import { X } from "lucide-react";
import { FoodListing, FoodType, FoodPreference } from "@/types";
import { api, getErrorMessage } from "@/lib/api";
import toast from "react-hot-toast";

const FOOD_TYPES: FoodType[] = [
  "Cooked Meals",
  "Bakery",
  "Fruits",
  "Vegetables",
  "Packaged Food",
  "Beverages",
  "Other",
];

function toLocalDatetimeInput(iso?: string) {
  if (!iso) return "";
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function FoodFormModal({
  existing,
  onClose,
  onSaved,
}: {
  existing?: FoodListing | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [form, setForm] = useState({
    title: existing?.title || "",
    foodType: existing?.foodType || "Cooked Meals",
    quantity: existing?.quantity?.toString() || "",
    unit: existing?.unit || "kg",
    area: existing?.area || "",
    pickupAddress: existing?.pickupAddress || "",
    pickupBefore: toLocalDatetimeInput(existing?.pickupBefore),
    description: existing?.description || "",
    foodPreference: (existing?.foodPreference || "Vegetarian") as FoodPreference,
  });
  const [submitting, setSubmitting] = useState(false);

  function update<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        title: form.title,
        foodType: form.foodType,
        quantity: Number(form.quantity),
        unit: form.unit,
        area: form.area,
        pickupAddress: form.pickupAddress,
        pickupBefore: new Date(form.pickupBefore).toISOString(),
        description: form.description,
        foodPreference: form.foodPreference,
      };

      if (existing) {
        await api.put(`/foods/${existing.id}`, payload);
        toast.success("Listing updated");
      } else {
        await api.post("/foods", payload);
        toast.success("Listing created");
      }
      onSaved();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-card">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-900">
            {existing ? "Edit Listing" : "Create Food Listing"}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-700">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label-field">Food Title</label>
            <input
              required
              className="input-field"
              placeholder="e.g. Surplus Veg Biryani"
              value={form.title}
              onChange={(e) => update("title", e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label-field">Food Type</label>
              <select
                className="input-field"
                value={form.foodType}
                onChange={(e) => update("foodType", e.target.value as FoodType)}
              >
                {FOOD_TYPES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label-field">Preference</label>
              <select
                className="input-field"
                value={form.foodPreference}
                onChange={(e) => update("foodPreference", e.target.value as FoodPreference)}
              >
                <option value="Vegetarian">Vegetarian</option>
                <option value="Non Vegetarian">Non Vegetarian</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label-field">Quantity</label>
              <input
                required
                type="number"
                min="0.1"
                step="0.1"
                className="input-field"
                placeholder="10"
                value={form.quantity}
                onChange={(e) => update("quantity", e.target.value)}
              />
            </div>
            <div>
              <label className="label-field">Unit</label>
              <input
                required
                className="input-field"
                placeholder="kg / plates / boxes"
                value={form.unit}
                onChange={(e) => update("unit", e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="label-field">Area</label>
            <input
              required
              className="input-field"
              placeholder="e.g. Wakad"
              value={form.area}
              onChange={(e) => update("area", e.target.value)}
            />
          </div>

          <div>
            <label className="label-field">Full Pickup Address</label>
            <input
              required
              className="input-field"
              placeholder="Building, street, landmark"
              value={form.pickupAddress}
              onChange={(e) => update("pickupAddress", e.target.value)}
            />
          </div>

          <div>
            <label className="label-field">Pickup Before</label>
            <input
              required
              type="datetime-local"
              className="input-field"
              value={form.pickupBefore}
              onChange={(e) => update("pickupBefore", e.target.value)}
            />
          </div>

          <div>
            <label className="label-field">Description</label>
            <textarea
              required
              rows={3}
              className="input-field resize-none"
              placeholder="Describe the food, packaging, condition, etc."
              value={form.description}
              onChange={(e) => update("description", e.target.value)}
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="btn-primary flex-1">
              {submitting ? "Saving..." : existing ? "Save Changes" : "Create Listing"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
