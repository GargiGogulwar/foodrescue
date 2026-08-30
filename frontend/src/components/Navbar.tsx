"use client";

import Link from "next/link";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { Leaf, Menu, X, LogOut } from "lucide-react";

export default function Navbar() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);

  const dashboardHref =
    user?.role === "donor" ? "/donor/dashboard" : user?.role === "ngo" ? "/ngo/dashboard" : "/admin/dashboard";

  return (
    <header className="sticky top-0 z-40 border-b border-gray-100 bg-white/90 backdrop-blur">
      <div className="section flex h-16 items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-bold text-brand-700">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white">
            <Leaf size={18} />
          </span>
          <span className="text-lg">FoodRescue</span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          <Link href="/" className="text-sm font-medium text-gray-600 hover:text-brand-700">
            Home
          </Link>
          <Link href="/about" className="text-sm font-medium text-gray-600 hover:text-brand-700">
            About
          </Link>
          {user ? (
            <>
              <Link href={dashboardHref} className="text-sm font-medium text-gray-600 hover:text-brand-700">
                Dashboard
              </Link>
              <div className="flex items-center gap-3 border-l border-gray-200 pl-6">
                <span className="text-sm text-gray-500">
                  Hi, <span className="font-semibold text-gray-800">{user.name}</span>
                </span>
                <button onClick={logout} className="btn-secondary !px-3 !py-1.5 text-xs">
                  <LogOut size={14} /> Logout
                </button>
              </div>
            </>
          ) : (
            <div className="flex items-center gap-3">
              <Link href="/login" className="text-sm font-medium text-gray-600 hover:text-brand-700">
                Login
              </Link>
              <Link href="/register" className="btn-primary !py-2 text-sm">
                Get Started
              </Link>
            </div>
          )}
        </nav>

        <button className="md:hidden" onClick={() => setOpen(!open)} aria-label="Toggle menu">
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {open && (
        <div className="border-t border-gray-100 bg-white px-4 pb-4 md:hidden">
          <div className="flex flex-col gap-3 pt-3">
            <Link href="/" onClick={() => setOpen(false)} className="text-sm font-medium text-gray-700">
              Home
            </Link>
            <Link href="/about" onClick={() => setOpen(false)} className="text-sm font-medium text-gray-700">
              About
            </Link>
            {user ? (
              <>
                <Link href={dashboardHref} onClick={() => setOpen(false)} className="text-sm font-medium text-gray-700">
                  Dashboard
                </Link>
                <button onClick={logout} className="btn-secondary w-full justify-center text-sm">
                  <LogOut size={14} /> Logout
                </button>
              </>
            ) : (
              <>
                <Link href="/login" onClick={() => setOpen(false)} className="text-sm font-medium text-gray-700">
                  Login
                </Link>
                <Link href="/register" onClick={() => setOpen(false)} className="btn-primary w-full justify-center text-sm">
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
