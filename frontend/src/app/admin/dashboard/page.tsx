"use client";

import { useEffect, useState, useCallback } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import RequireRole from "@/components/RequireRole";
import { StatCard, EmptyState, Spinner } from "@/components/Common";
import StatusBadge from "@/components/StatusBadge";
import { api, getErrorMessage } from "@/lib/api";
import { AdminStats, User, FoodListing } from "@/types";
import { Users, Package, CheckCircle2, Clock3, AlertTriangle, Scale } from "lucide-react";
import { format } from "date-fns";
import toast from "react-hot-toast";

type Tab = "overview" | "users" | "foods";

function AdminDashboardContent() {
  const [tab, setTab] = useState<Tab>("overview");
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [foods, setFoods] = useState<FoodListing[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [statsRes, usersRes, foodsRes] = await Promise.all([
        api.get<AdminStats>("/admin/stats"),
        api.get<User[]>("/admin/users"),
        api.get<FoodListing[]>("/admin/foods"),
      ]);
      setStats(statsRes.data);
      setUsers(usersRes.data);
      setFoods(foodsRes.data);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const pendingListings = foods.filter((f) => f.status === "Available" || f.status === "Claimed");
  const expiredListings = foods.filter((f) => f.status === "Expired");

  return (
    <div className="flex min-h-screen flex-col bg-gray-50">
      <Navbar />
      <main className="section flex-1 py-10">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-sm text-gray-500">Platform-wide overview of users, listings and claims.</p>
        </div>

        <div className="mb-6 flex gap-2 rounded-xl bg-gray-100 p-1">
          {(["overview", "users", "foods"] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`flex-1 rounded-lg py-2 text-sm font-semibold capitalize transition ${
                tab === t ? "bg-white text-brand-700 shadow-soft" : "text-gray-500 hover:text-gray-700"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {loading || !stats ? (
          <Spinner label="Loading admin data..." />
        ) : (
          <>
            {tab === "overview" && (
              <div className="space-y-8">
                <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                  <StatCard label="Total Users" value={stats.totalUsers} icon={Users} accent="brand" />
                  <StatCard label="Donors" value={stats.totalDonors} icon={Package} accent="blue" />
                  <StatCard label="NGOs" value={stats.totalNgos} icon={Users} accent="amber" />
                  <StatCard label="Total Listings" value={stats.totalListings} icon={Package} accent="gray" />
                </div>
                <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
                  <StatCard label="Available" value={stats.available} icon={Clock3} accent="brand" />
                  <StatCard label="Claimed" value={stats.claimed} icon={Clock3} accent="amber" />
                  <StatCard label="Picked Up" value={stats.pickedUp} icon={Clock3} accent="blue" />
                  <StatCard label="Distributed" value={stats.distributed} icon={CheckCircle2} accent="gray" />
                  <StatCard label="Expired" value={stats.expired} icon={AlertTriangle} accent="amber" />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <StatCard label="Total Claims" value={stats.totalClaims} icon={Package} accent="brand" />
                  <StatCard label="Quantity Distributed" value={stats.totalQuantityDistributed.toFixed(1)} icon={Scale} accent="brand" />
                </div>
              </div>
            )}

            {tab === "users" && (
              <div className="card overflow-x-auto">
                {users.length === 0 ? (
                  <EmptyState title="No users yet" icon={Users} />
                ) : (
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-gray-100 text-xs uppercase text-gray-400">
                        <th className="py-3 pr-4">Name</th>
                        <th className="py-3 pr-4">Email</th>
                        <th className="py-3 pr-4">Role</th>
                        <th className="py-3 pr-4">Area</th>
                        <th className="py-3 pr-4">Joined</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((u) => (
                        <tr key={u.id} className="border-b border-gray-50 last:border-0">
                          <td className="py-3 pr-4 font-medium text-gray-800">{u.name}</td>
                          <td className="py-3 pr-4 text-gray-500">{u.email}</td>
                          <td className="py-3 pr-4 capitalize text-gray-500">{u.role}</td>
                          <td className="py-3 pr-4 text-gray-500">{u.area}</td>
                          <td className="py-3 pr-4 text-gray-500">{format(new Date(u.createdAt), "d MMM yyyy")}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            )}

            {tab === "foods" && (
              <div className="space-y-6">
                <div className="card overflow-x-auto">
                  <h2 className="mb-4 text-base font-semibold text-gray-900">All Listings ({foods.length})</h2>
                  {foods.length === 0 ? (
                    <EmptyState title="No listings yet" icon={Package} />
                  ) : (
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="border-b border-gray-100 text-xs uppercase text-gray-400">
                          <th className="py-3 pr-4">Title</th>
                          <th className="py-3 pr-4">Donor</th>
                          <th className="py-3 pr-4">Area</th>
                          <th className="py-3 pr-4">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {foods.map((f) => (
                          <tr key={f.id} className="border-b border-gray-50 last:border-0">
                            <td className="py-3 pr-4 font-medium text-gray-800">{f.title}</td>
                            <td className="py-3 pr-4 text-gray-500">{f.donorName}</td>
                            <td className="py-3 pr-4 text-gray-500">{f.area}</td>
                            <td className="py-3 pr-4"><StatusBadge status={f.status} /></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
                <div className="grid gap-6 sm:grid-cols-2">
                  <div className="card">
                    <h3 className="mb-2 text-sm font-semibold text-gray-900">Pending Listings ({pendingListings.length})</h3>
                    <p className="text-xs text-gray-400">Listings still Available or Claimed, awaiting completion.</p>
                  </div>
                  <div className="card">
                    <h3 className="mb-2 text-sm font-semibold text-gray-900">Expired Listings ({expiredListings.length})</h3>
                    <p className="text-xs text-gray-400">Listings whose pickup deadline passed without being claimed.</p>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <RequireRole role="admin">
      <AdminDashboardContent />
    </RequireRole>
  );
}
