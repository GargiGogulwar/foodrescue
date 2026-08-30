import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Target, Heart, Globe2 } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <section className="section py-16">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="text-4xl font-extrabold text-gray-900">About FoodRescue</h1>
          <p className="mt-4 text-lg text-gray-600">
            FoodRescue exists to close the gap between food that would otherwise go to waste and the
            people in our communities who need it most. We connect restaurants, hostels, bakeries,
            caterers and event organizers who have surplus edible food with NGOs and volunteers who
            can collect and distribute it quickly and safely.
          </p>
        </div>

        <div className="mx-auto mt-14 grid max-w-4xl gap-6 sm:grid-cols-3">
          <div className="card text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-brand-100 text-brand-700">
              <Target size={22} />
            </div>
            <h3 className="mb-2 font-semibold text-gray-900">Our Mission</h3>
            <p className="text-sm text-gray-500">Eliminate avoidable food waste by making surplus food visible and easy to claim.</p>
          </div>
          <div className="card text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-brand-100 text-brand-700">
              <Heart size={22} />
            </div>
            <h3 className="mb-2 font-semibold text-gray-900">Our Values</h3>
            <p className="text-sm text-gray-500">Transparency, speed and dignity — every rescue is tracked from listing to delivery.</p>
          </div>
          <div className="card text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-brand-100 text-brand-700">
              <Globe2 size={22} />
            </div>
            <h3 className="mb-2 font-semibold text-gray-900">Our Reach</h3>
            <p className="text-sm text-gray-500">Starting locally across neighborhoods like Wakad, Baner and Kothrud, and growing city by city.</p>
          </div>
        </div>

        <div className="mx-auto mt-16 max-w-3xl rounded-2xl border border-gray-100 bg-white p-8 shadow-soft">
          <h2 className="mb-3 text-xl font-bold text-gray-900">The Problem We&apos;re Solving</h2>
          <p className="text-gray-600">
            Every day, tonnes of perfectly edible food are discarded by restaurants, hostels, and event
            caterers simply because there is no fast, reliable way to connect that surplus with the
            organizations already working to feed people in need. FoodRescue provides that missing
            link — a simple platform where a donor can list surplus food in minutes, and a nearby NGO
            can claim, collect, and distribute it before it goes to waste.
          </p>
        </div>
      </section>
      <Footer />
    </div>
  );
}
