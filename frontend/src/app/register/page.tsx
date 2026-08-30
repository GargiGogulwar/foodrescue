"use client";

import { useState, FormEvent } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import { useAuth } from "@/context/AuthContext";
import { UserRole } from "@/types";
import { Leaf, UtensilsCrossed, HandHeart } from "lucide-react";

export default function RegisterPage() {
  const { register } = useAuth();
  const [role, setRole] = useState<UserRole>("donor");
  const [form, setForm] = useState({ name: "", email: "", password: "", phone: "", area: "" });
  const [submitting, setSubmitting] = useState(false);

  function update<K extends keyof typeof form>(key: K, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await register({ ...form, role });
    } catch {
      // toast already shown
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-brand-50/40">
      <Navbar />
      <div className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <div className="mb-8 text-center">
            <span className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-600 text-white">
              <Leaf size={22} />
            </span>
            <h1 className="text-2xl font-bold text-gray-900">Create your account</h1>
            <p className="mt-1 text-sm text-gray-500">Join FoodRescue as a donor or an NGO</p>
          </div>

          <div className="mb-5 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setRole("donor")}
              className={`flex flex-col items-center gap-2 rounded-2xl border p-4 text-sm font-semibold transition ${
                role === "donor" ? "border-brand-600 bg-brand-50 text-brand-700" : "border-gray-200 bg-white text-gray-500"
              }`}
            >
              <UtensilsCrossed size={20} /> Food Donor
            </button>
            <button
              type="button"
              onClick={() => setRole("ngo")}
              className={`flex flex-col items-center gap-2 rounded-2xl border p-4 text-sm font-semibold transition ${
                role === "ngo" ? "border-brand-600 bg-brand-50 text-brand-700" : "border-gray-200 bg-white text-gray-500"
              }`}
            >
              <HandHeart size={20} /> NGO / Volunteer
            </button>
          </div>

          <form onSubmit={handleSubmit} className="card space-y-4">
            <div>
              <label className="label-field">{role === "donor" ? "Organization Name" : "NGO / Volunteer Name"}</label>
              <input required className="input-field" placeholder="e.g. Spice Route Restaurant" value={form.name} onChange={(e) => update("name", e.target.value)} />
            </div>
            <div>
              <label className="label-field">Email</label>
              <input required type="email" className="input-field" placeholder="you@example.com" value={form.email} onChange={(e) => update("email", e.target.value)} />
            </div>
            <div>
              <label className="label-field">Password</label>
              <input required type="password" minLength={6} className="input-field" placeholder="At least 6 characters" value={form.password} onChange={(e) => update("password", e.target.value)} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label-field">Phone</label>
                <input required className="input-field" placeholder="9876543210" value={form.phone} onChange={(e) => update("phone", e.target.value)} />
              </div>
              <div>
                <label className="label-field">Area</label>
                <input required className="input-field" placeholder="e.g. Baner" value={form.area} onChange={(e) => update("area", e.target.value)} />
              </div>
            </div>
            <button type="submit" disabled={submitting} className="btn-primary w-full">
              {submitting ? "Creating account..." : "Create Account"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-500">
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-brand-700 hover:underline">
              Login here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
