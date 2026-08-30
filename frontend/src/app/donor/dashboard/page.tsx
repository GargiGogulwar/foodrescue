"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import RequireRole from "@/components/RequireRole";
import { StatCard, EmptyState, Spinner } from "@/components/Common";
import StatusBadge from "@/components/StatusBadge";
import FoodFormModal from "@/components/FoodFormModal";
import { api, getErrorMessage } from "@/lib/api";
import { FoodListing } from "@/types";
import { Package, CheckCircle2, Clock3, Plus, Pencil, Trash2, Eye } from "lucide-react";
import { format } from "date-fns";
import toast from "react-hot-toast";

function DonorDashboardContent() {
  const [foods, setFoods] = useState<FoodListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<FoodListing | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get<FoodListing[]>("/foods", { params: { mine: true } });
      setFoods(res.data);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function handleDelete(id: string) {
    if (!confirm("Delete this listing? This cannot be undone.")) return;
    try {
      await api.delete(`/foods/${id}`);
      toast.success("Listing deleted");
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  }

  const stats = {
    total: foods.length,
    available: foods.filter((f) => f.status === "Available").length,
    claimed: foods.filter((f) => f.status === "Claimed" || f.status === "Picked Up").length,
    distributed: foods.filter((f) => f.status === "Distributed").length,
  };

  return (
    <div className="flex min-h-screen flex-col bg-gray-50">
      <Navbar />
      <main className="section flex-1 py-10">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Donor Dashboard</h1>
            <p className="text-sm text-gray-500">Manage your surplus food listings and track their journey.</p>
          </div>
          <button onClick={() => { setEditing(null); setShowForm(true); }} className="btn-primary">
            <Plus size={16} /> Create Listing
          </button>
        </div>

        <div className="mb-8 grid grid-cols-2 gap-4 md:grid-cols-4">
          <StatCard label="Total Listings" value={stats.total} icon={Package} accent="brand" />
          <StatCard label="Available" value={stats.available} icon={Clock3} accent="blue" />
          <StatCard label="Claimed / In Progress" value={stats.claimed} icon={Clock3} accent="amber" />
          <StatCard label="Distributed" value={stats.distributed} icon={CheckCircle2} accent="gray" />
        </div>

        <div className="card overflow-x-auto">
          <h2 className="mb-4 text-base font-semibold text-gray-900">My Listings</h2>
          {loading ? (
            <Spinner label="Loading your listings..." />
          ) : foods.length === 0 ? (
            <EmptyState
              title="No listings yet"
              description="Create your first food listing to start rescuing surplus food."
              icon={Package}
              action={
                <button onClick={() => setShowForm(true)} className="btn-primary text-sm">
                  <Plus size={14} /> Create Listing
                </button>
              }
            />
          ) : (
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-gray-100 text-xs uppercase text-gray-400">
                  <th className="py-3 pr-4">Title</th>
                  <th className="py-3 pr-4">Type</th>
                  <th className="py-3 pr-4">Qty</th>
                  <th className="py-3 pr-4">Area</th>
                  <th className="py-3 pr-4">Pickup Before</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3 pr-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {foods.map((f) => (
                  <tr key={f.id} className="border-b border-gray-50 last:border-0">
                    <td className="py-3 pr-4 font-medium text-gray-800">{f.title}</td>
                    <td className="py-3 pr-4 text-gray-500">{f.foodType}</td>
                    <td className="py-3 pr-4 text-gray-500">{f.quantity} {f.unit}</td>
                    <td className="py-3 pr-4 text-gray-500">{f.area}</td>
                    <td className="py-3 pr-4 text-gray-500">{format(new Date(f.pickupBefore), "d MMM, h:mm a")}</td>
                    <td className="py-3 pr-4"><StatusBadge status={f.status} /></td>
                    <td className="py-3 pr-4">
                      <div className="flex items-center justify-end gap-2">
                        <Link href={`/foods/${f.id}`} className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700" title="View">
                          <Eye size={16} />
                        </Link>
                        {f.status === "Available" && (
                          <>
                            <button onClick={() => { setEditing(f); setShowForm(true); }} className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-brand-700" title="Edit">
                              <Pencil size={16} />
                            </button>
                            <button onClick={() => handleDelete(f.id)} className="rounded-lg p-2 text-gray-400 hover:bg-red-50 hover:text-red-600" title="Delete">
                              <Trash2 size={16} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </main>
      <Footer />

      {showForm && (
        <FoodFormModal
          existing={editing}
          onClose={() => setShowForm(false)}
          onSaved={() => { setShowForm(false); load(); }}
        />
      )}
    </div>
  );
}

export default function DonorDashboardPage() {
  return (
    <RequireRole role="donor">
      <DonorDashboardContent />
    </RequireRole>
  );
}
