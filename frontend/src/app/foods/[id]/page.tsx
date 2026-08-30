"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Spinner } from "@/components/Common";
import StatusBadge from "@/components/StatusBadge";
import { useAuth } from "@/context/AuthContext";
import { api, getErrorMessage } from "@/lib/api";
import { FoodListing, Claim } from "@/types";
import { MapPin, Clock, Scale, Leaf, User as UserIcon, ArrowLeft } from "lucide-react";
import { format } from "date-fns";
import toast from "react-hot-toast";

export default function FoodDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const [food, setFood] = useState<FoodListing | null>(null);
  const [claim, setClaim] = useState<Claim | null>(null);
  const [loading, setLoading] = useState(true);
  const [acting, setActing] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get<FoodListing>(`/foods/${id}`);
      setFood(res.data);

      if (res.data.status !== "Available" && user) {
        try {
          const claimRes = await api.get<Claim>(`/claims/food/${id}`);
          setClaim(claimRes.data);
        } catch {
          // no claim visible to this user, ignore
        }
      }
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [id, user]);

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function handleClaim() {
    if (!user) { router.push("/login"); return; }
    setActing(true);
    try {
      await api.post(`/claims/${id}`);
      toast.success("Food claimed successfully!");
      await load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setActing(false);
    }
  }

  async function handleStatusUpdate(action: "pickup" | "distribute") {
    if (!claim) return;
    setActing(true);
    try {
      await api.put(`/claims/${claim.id}/${action}`);
      toast.success(action === "pickup" ? "Marked as Picked Up" : "Marked as Distributed");
      await load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setActing(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-gray-50">
      <Navbar />
      <main className="section flex-1 py-10">
        <button onClick={() => router.back()} className="mb-6 flex items-center gap-1.5 text-sm font-medium text-gray-500 hover:text-brand-700">
          <ArrowLeft size={15} /> Back
        </button>

        {loading ? (
          <Spinner label="Loading listing..." />
        ) : !food ? (
          <div className="card text-center text-gray-500">Listing not found.</div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-3">
            <div className="card lg:col-span-2">
              <div className="mb-4 flex items-start justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">{food.title}</h1>
                  <p className="mt-1 text-sm text-gray-500">{food.foodType}</p>
                </div>
                <StatusBadge status={food.status} />
              </div>

              <p className="mb-6 leading-relaxed text-gray-600">{food.description}</p>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex items-start gap-3 rounded-xl border border-gray-100 p-4">
                  <Scale size={18} className="mt-0.5 text-brand-600" />
                  <div>
                    <p className="text-xs text-gray-400">Quantity</p>
                    <p className="font-semibold text-gray-800">{food.quantity} {food.unit}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 rounded-xl border border-gray-100 p-4">
                  <Leaf size={18} className="mt-0.5 text-brand-600" />
                  <div>
                    <p className="text-xs text-gray-400">Preference</p>
                    <p className="font-semibold text-gray-800">{food.foodPreference}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 rounded-xl border border-gray-100 p-4">
                  <MapPin size={18} className="mt-0.5 text-brand-600" />
                  <div>
                    <p className="text-xs text-gray-400">Pickup Address</p>
                    <p className="font-semibold text-gray-800">{food.pickupAddress}</p>
                    <p className="text-xs text-gray-400">{food.area}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 rounded-xl border border-gray-100 p-4">
                  <Clock size={18} className="mt-0.5 text-brand-600" />
                  <div>
                    <p className="text-xs text-gray-400">Pickup Before</p>
                    <p className="font-semibold text-gray-800">{format(new Date(food.pickupBefore), "d MMM yyyy, h:mm a")}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="card">
                <p className="mb-3 text-xs font-semibold uppercase text-gray-400">Donor Information</p>
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-100 text-brand-700">
                    <UserIcon size={18} />
                  </span>
                  <div>
                    <p className="font-semibold text-gray-800">{food.donorName}</p>
                    <p className="text-xs text-gray-400">Verified donor</p>
                  </div>
                </div>
              </div>

              <div className="card">
                <p className="mb-3 text-xs font-semibold uppercase text-gray-400">Actions</p>

                {food.status === "Available" && user?.role === "ngo" && (
                  <button onClick={handleClaim} disabled={acting} className="btn-primary w-full">
                    {acting ? "Claiming..." : "Claim This Food"}
                  </button>
                )}

                {food.status === "Available" && !user && (
                  <button onClick={() => router.push("/login")} className="btn-primary w-full">
                    Login to Claim
                  </button>
                )}

                {food.status === "Available" && user?.role === "donor" && (
                  <p className="text-sm text-gray-400">Donors cannot claim food listings.</p>
                )}

                {claim && user?.role === "ngo" && claim.ngoId === user.id && claim.status !== "Distributed" && (
                  <div className="space-y-3">
                    <p className="text-sm text-gray-500">
                      You claimed this on {format(new Date(claim.claimedAt), "d MMM, h:mm a")}.
                    </p>
                    {claim.status === "Claimed" && (
                      <button onClick={() => handleStatusUpdate("pickup")} disabled={acting} className="btn-secondary w-full">
                        Mark as Picked Up
                      </button>
                    )}
                    {claim.status === "Picked Up" && (
                      <button onClick={() => handleStatusUpdate("distribute")} disabled={acting} className="btn-primary w-full">
                        Mark as Distributed
                      </button>
                    )}
                  </div>
                )}

                {claim && claim.status === "Distributed" && (
                  <p className="text-sm text-brand-700">
                    ✓ Successfully distributed by {claim.ngoName} on{" "}
                    {claim.distributedAt && format(new Date(claim.distributedAt), "d MMM, h:mm a")}.
                  </p>
                )}

                {food.status !== "Available" && !claim && (
                  <p className="text-sm text-gray-400">This listing has already been claimed by another NGO.</p>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
