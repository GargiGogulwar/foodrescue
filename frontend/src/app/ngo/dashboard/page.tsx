"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import RequireRole from "@/components/RequireRole";
import { EmptyState, Spinner } from "@/components/Common";
import FoodCard from "@/components/FoodCard";
import StatusBadge from "@/components/StatusBadge";
import { api, getErrorMessage } from "@/lib/api";
import { FoodListing, Claim, FoodType } from "@/types";
import { Search, PackageSearch, ClipboardList, Truck } from "lucide-react";
import { format } from "date-fns";
import toast from "react-hot-toast";

const FOOD_TYPES: FoodType[] = ["Cooked Meals", "Bakery", "Fruits", "Vegetables", "Packaged Food", "Beverages", "Other"];

type Tab = "browse" | "claimed" | "history";

function NgoDashboardContent() {
  const [tab, setTab] = useState<Tab>("browse");
  const [foods, setFoods] = useState<FoodListing[]>([]);
  const [claims, setClaims] = useState<Claim[]>([]);
  const [loading, setLoading] = useState(true);
  const [claimingId, setClaimingId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [area, setArea] = useState("");
  const [foodType, setFoodType] = useState("");

  const loadFoods = useCallback(async () => {
    const res = await api.get<FoodListing[]>("/foods", {
      params: { status: "Available", search: search || undefined, area: area || undefined, foodType: foodType || undefined },
    });
    setFoods(res.data);
  }, [search, area, foodType]);

  const loadClaims = useCallback(async () => {
    const res = await api.get<Claim[]>("/claims/my");
    setClaims(res.data);
  }, []);

  useEffect(() => {
    setLoading(true);
    Promise.all([loadFoods(), loadClaims()])
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [loadFoods, loadClaims]);

  async function handleClaim(id: string) {
    setClaimingId(id);
    try {
      await api.post(`/claims/${id}`);
      toast.success("Food claimed! Coordinate pickup with the donor.");
      await Promise.all([loadFoods(), loadClaims()]);
      setTab("claimed");
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setClaimingId(null);
    }
  }

  async function updateStatus(claim: Claim, action: "pickup" | "distribute") {
    try {
      await api.put(`/claims/${claim.id}/${action}`);
      toast.success(action === "pickup" ? "Marked as Picked Up" : "Marked as Distributed");
      await loadClaims();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  }

  const activeClaims = useMemo(() => claims.filter((c) => c.status !== "Distributed"), [claims]);
  const historyClaims = useMemo(() => claims.filter((c) => c.status === "Distributed"), [claims]);

  return (
    <div className="flex min-h-screen flex-col bg-gray-50">
      <Navbar />
      <main className="section flex-1 py-10">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">NGO Dashboard</h1>
          <p className="text-sm text-gray-500">Browse nearby surplus food, claim it, and track pickups through delivery.</p>
        </div>

        <div className="mb-6 flex gap-2 rounded-xl bg-gray-100 p-1">
          {[
            { key: "browse", label: "Available Food", icon: PackageSearch },
            { key: "claimed", label: `Claimed Pickups (${activeClaims.length})`, icon: ClipboardList },
            { key: "history", label: "Distributed History", icon: Truck },
          ].map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key as Tab)}
              className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-2 text-sm font-semibold transition ${
                tab === t.key ? "bg-white text-brand-700 shadow-soft" : "text-gray-500 hover:text-gray-700"
              }`}
            >
              <t.icon size={15} /> {t.label}
            </button>
          ))}
        </div>

        {tab === "browse" && (
          <>
            <div className="card mb-6 flex flex-wrap items-end gap-4">
              <div className="min-w-[200px] flex-1">
                <label className="label-field">Search</label>
                <div className="relative">
                  <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input className="input-field pl-9" placeholder="Search food title..." value={search} onChange={(e) => setSearch(e.target.value)} />
                </div>
              </div>
              <div className="min-w-[160px]">
                <label className="label-field">Area</label>
                <input className="input-field" placeholder="e.g. Wakad" value={area} onChange={(e) => setArea(e.target.value)} />
              </div>
              <div className="min-w-[180px]">
                <label className="label-field">Food Type</label>
                <select className="input-field" value={foodType} onChange={(e) => setFoodType(e.target.value)}>
                  <option value="">All Types</option>
                  {FOOD_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <button onClick={loadFoods} className="btn-primary">Apply Filters</button>
            </div>

            {loading ? (
              <Spinner label="Loading available food..." />
            ) : foods.length === 0 ? (
              <EmptyState title="No food available right now" description="Try adjusting your filters or check back soon." icon={PackageSearch} />
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {foods.map((f) => (
                  <FoodCard key={f.id} food={f} onClaim={handleClaim} claiming={claimingId === f.id} />
                ))}
              </div>
            )}
          </>
        )}

        {tab === "claimed" && (
          <div className="card overflow-x-auto">
            {loading ? (
              <Spinner label="Loading your claims..." />
            ) : activeClaims.length === 0 ? (
              <EmptyState title="No active pickups" description="Claim available food to see it here." icon={ClipboardList} />
            ) : (
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-gray-100 text-xs uppercase text-gray-400">
                    <th className="py-3 pr-4">Food</th>
                    <th className="py-3 pr-4">Donor</th>
                    <th className="py-3 pr-4">Claimed At</th>
                    <th className="py-3 pr-4">Status</th>
                    <th className="py-3 pr-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {activeClaims.map((c) => (
                    <tr key={c.id} className="border-b border-gray-50 last:border-0">
                      <td className="py-3 pr-4 font-medium text-gray-800">{c.foodTitle}</td>
                      <td className="py-3 pr-4 text-gray-500">{c.donorName}</td>
                      <td className="py-3 pr-4 text-gray-500">{format(new Date(c.claimedAt), "d MMM, h:mm a")}</td>
                      <td className="py-3 pr-4"><StatusBadge status={c.status} /></td>
                      <td className="py-3 pr-4 text-right">
                        {c.status === "Claimed" && (
                          <button onClick={() => updateStatus(c, "pickup")} className="btn-secondary text-xs">Mark Picked Up</button>
                        )}
                        {c.status === "Picked Up" && (
                          <button onClick={() => updateStatus(c, "distribute")} className="btn-primary text-xs">Mark Distributed</button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {tab === "history" && (
          <div className="card overflow-x-auto">
            {loading ? (
              <Spinner label="Loading history..." />
            ) : historyClaims.length === 0 ? (
              <EmptyState title="No completed distributions yet" description="Completed pickups will appear here." icon={Truck} />
            ) : (
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-gray-100 text-xs uppercase text-gray-400">
                    <th className="py-3 pr-4">Food</th>
                    <th className="py-3 pr-4">Donor</th>
                    <th className="py-3 pr-4">Claimed At</th>
                    <th className="py-3 pr-4">Distributed At</th>
                  </tr>
                </thead>
                <tbody>
                  {historyClaims.map((c) => (
                    <tr key={c.id} className="border-b border-gray-50 last:border-0">
                      <td className="py-3 pr-4 font-medium text-gray-800">{c.foodTitle}</td>
                      <td className="py-3 pr-4 text-gray-500">{c.donorName}</td>
                      <td className="py-3 pr-4 text-gray-500">{format(new Date(c.claimedAt), "d MMM, h:mm a")}</td>
                      <td className="py-3 pr-4 text-gray-500">{c.distributedAt ? format(new Date(c.distributedAt), "d MMM, h:mm a") : "-"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}

export default function NgoDashboardPage() {
  return (
    <RequireRole role="ngo">
      <NgoDashboardContent />
    </RequireRole>
  );
}
