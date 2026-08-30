import Link from "next/link";
import { Leaf } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-gray-100 bg-white">
      <div className="section flex flex-col items-center justify-between gap-4 py-10 md:flex-row">
        <div className="flex items-center gap-2 font-bold text-brand-700">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white">
            <Leaf size={16} />
          </span>
          FoodRescue
        </div>
        <p className="text-sm text-gray-500">
          &copy; {new Date().getFullYear()} FoodRescue. Turning surplus food into hope.
        </p>
        <div className="flex gap-6 text-sm text-gray-500">
          <Link href="/about" className="hover:text-brand-700">About</Link>
          <Link href="/login" className="hover:text-brand-700">Login</Link>
          <Link href="/register" className="hover:text-brand-700">Register</Link>
        </div>
      </div>
    </footer>
  );
}
