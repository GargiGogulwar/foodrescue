import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import {
  ArrowRight,
  UtensilsCrossed,
  Search,
  HandHeart,
  PackageCheck,
  Leaf,
  Clock,
  ShieldCheck,
  Users,
} from "lucide-react";

const STEPS = [
  {
    icon: UtensilsCrossed,
    title: "Donor Lists Surplus Food",
    desc: "Restaurants, hostels, bakeries and caterers post details of surplus, edible food ready for pickup.",
  },
  {
    icon: Search,
    title: "NGOs Discover & Claim",
    desc: "Verified NGOs and volunteers search nearby listings by area, food type and quantity, then claim in one click.",
  },
  {
    icon: HandHeart,
    title: "Pickup & Delivery",
    desc: "The claiming NGO coordinates pickup directly with the donor and updates the status in real time.",
  },
  {
    icon: PackageCheck,
    title: "Food Reaches Those in Need",
    desc: "Once distributed, both dashboards record the completed rescue — reducing waste and feeding communities.",
  },
];

const STATS = [
  { label: "Meals Rescued", value: "12,400+" },
  { label: "Partner NGOs", value: "85+" },
  { label: "Active Donors", value: "150+" },
  { label: "Cities Covered", value: "5" },
];

const BENEFITS = [
  { icon: Leaf, title: "Reduce Food Waste", desc: "Divert surplus food from landfills and put it to good use instead." },
  { icon: Clock, title: "Real-Time Coordination", desc: "Live status updates keep donors and NGOs in sync from listing to delivery." },
  { icon: ShieldCheck, title: "Verified & Accountable", desc: "Role-based accounts and a transparent claim history build trust on both sides." },
  { icon: Users, title: "Community Impact", desc: "Every rescued meal directly supports people facing food insecurity nearby." },
];

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-brand-50 via-white to-white">
        <div className="section grid items-center gap-12 py-20 md:grid-cols-2 md:py-28">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-brand-100 px-4 py-1.5 text-xs font-semibold text-brand-700">
              <Leaf size={14} /> Food rescue, simplified
            </span>
            <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight text-gray-900 sm:text-5xl">
              Turning Surplus Food Into <span className="text-brand-600">Hope.</span>
            </h1>
            <p className="mt-5 max-w-lg text-lg text-gray-600">
              Connect food donors with NGOs and volunteers to reduce food waste and help
              communities.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link href="/register" className="btn-primary text-base">
                Get Started <ArrowRight size={18} />
              </Link>
              <Link href="/about" className="btn-secondary text-base">
                Learn More
              </Link>
            </div>
          </div>
          <div className="relative">
            <div className="absolute -right-6 -top-6 h-40 w-40 rounded-full bg-brand-200/60 blur-3xl" />
            <div className="absolute -bottom-8 -left-8 h-48 w-48 rounded-full bg-brand-300/40 blur-3xl" />
            <div className="card relative space-y-4">
              <div className="flex items-center justify-between">
                <p className="font-semibold text-gray-800">Live Rescue Feed</p>
                <span className="rounded-full bg-brand-100 px-2.5 py-0.5 text-xs font-semibold text-brand-700">
                  Available
                </span>
              </div>
              {[
                { t: "Surplus Veg Biryani", a: "Baner · 12 kg" },
                { t: "Fresh Bread Loaves", a: "Wakad · 30 pcs" },
                { t: "Wedding Feast Leftovers", a: "Hinjewadi · 45 plates" },
              ].map((item) => (
                <div key={item.t} className="flex items-center justify-between rounded-xl border border-gray-100 p-3">
                  <div>
                    <p className="text-sm font-medium text-gray-800">{item.t}</p>
                    <p className="text-xs text-gray-500">{item.a}</p>
                  </div>
                  <span className="text-xs font-semibold text-brand-600">Claim →</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="section py-20">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold text-gray-900">How It Works</h2>
          <p className="mt-3 text-gray-600">
            A simple four-step workflow takes surplus food from a donor&apos;s kitchen to the people who need it most.
          </p>
        </div>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, i) => (
            <div key={step.title} className="card">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-brand-600 text-white">
                <step.icon size={20} />
              </div>
              <p className="mb-1 text-xs font-semibold text-brand-600">Step {i + 1}</p>
              <h3 className="mb-2 font-semibold text-gray-900">{step.title}</h3>
              <p className="text-sm text-gray-500">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Stats */}
      <section className="bg-brand-700 py-16">
        <div className="section grid grid-cols-2 gap-8 md:grid-cols-4">
          {STATS.map((s) => (
            <div key={s.label} className="text-center text-white">
              <p className="text-3xl font-extrabold sm:text-4xl">{s.value}</p>
              <p className="mt-1 text-sm text-brand-100">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Benefits */}
      <section className="section py-20">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold text-gray-900">Why FoodRescue</h2>
          <p className="mt-3 text-gray-600">Built for donors and NGOs who want a faster, more reliable way to rescue food.</p>
        </div>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {BENEFITS.map((b) => (
            <div key={b.title} className="rounded-2xl border border-gray-100 bg-white p-6 text-center shadow-soft">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-brand-100 text-brand-700">
                <b.icon size={22} />
              </div>
              <h3 className="mb-2 font-semibold text-gray-900">{b.title}</h3>
              <p className="text-sm text-gray-500">{b.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="section pb-24">
        <div className="rounded-3xl bg-gradient-to-r from-brand-600 to-brand-700 px-8 py-16 text-center shadow-card">
          <h2 className="text-3xl font-bold text-white sm:text-4xl">Ready to make an impact?</h2>
          <p className="mx-auto mt-3 max-w-xl text-brand-100">
            Join FoodRescue today as a donor or an NGO and start turning surplus food into hope for your community.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link href="/register" className="rounded-xl bg-white px-6 py-3 text-sm font-semibold text-brand-700 shadow-soft transition hover:bg-brand-50">
              Register as Donor
            </Link>
            <Link href="/register" className="rounded-xl border border-white/40 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10">
              Register as NGO
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
