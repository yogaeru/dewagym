import { createFileRoute } from "@tanstack/react-router";
import React from "react";
import { getPublicHomeDataFn } from "~/server/public";
import { ShieldCheck, Dumbbell, Sparkles, CheckCircle2 } from "lucide-react";

export const Route = createFileRoute("/fasilitas")({
  loader: async () => {
    return await getPublicHomeDataFn();
  },
  component: FasilitasComponent,
});

function FasilitasComponent() {
  const { facilities } = Route.useLoaderData();

  return (
    <div className="py-12 md:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
      <div className="text-center max-w-2xl mx-auto mb-16">
        <span className="text-xs font-extrabold text-primary uppercase tracking-widest font-mono">
          Kenyamanan & Standar Tinggi
        </span>
        <h1 className="text-4xl sm:text-5xl font-black text-foreground uppercase font-mono mt-2">
          Fasilitas & Galeri Dewa Gym
        </h1>
        <p className="text-sm sm:text-base text-muted-foreground mt-3 leading-relaxed">
          Dirancang untuk memberikan pengalaman latihan terbaik dengan tata
          ruang luas, sirkulasi udara optimal, dan peralatan terawat.
        </p>
      </div>

      {/* Highlights List */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
        <div className="p-4 bg-card border border-border text-center">
          <Dumbbell className="w-6 h-6 text-primary mx-auto mb-2" />
          <h4 className="text-xs font-bold text-foreground">
            Free Weights Area
          </h4>
          <p className="text-[10px] text-muted-foreground mt-0.5">
            Dumbbell 2kg - 40kg lengkap & barbell rack
          </p>
        </div>
        <div className="p-4 bg-card border border-border text-center">
          <Sparkles className="w-6 h-6 text-primary mx-auto mb-2" />
          <h4 className="text-xs font-bold text-foreground">Kardio Machine</h4>
          <p className="text-[10px] text-muted-foreground mt-0.5">
            Treadmill, sepeda statis, & elliptical
          </p>
        </div>
        <div className="p-4 bg-card border border-border text-center">
          <ShieldCheck className="w-6 h-6 text-primary mx-auto mb-2" />
          <h4 className="text-xs font-bold text-foreground">Loker Pribadi</h4>
          <p className="text-[10px] text-muted-foreground mt-0.5">
            Kunci pengaman aman untuk barang berharga
          </p>
        </div>
        <div className="p-4 bg-card border border-border text-center">
          <CheckCircle2 className="w-6 h-6 text-primary mx-auto mb-2" />
          <h4 className="text-xs font-bold text-foreground">
            Air Dingin & Suplemen
          </h4>
          <p className="text-[10px] text-muted-foreground mt-0.5">
            Whey protein shake & minuman segar di kasir
          </p>
        </div>
      </div>

      {/* Gallery Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {facilities.map((item) => (
          <div
            key={item.id}
            className="group overflow-hidden border border-border bg-card shadow-xl"
          >
            <div className="h-64 overflow-hidden relative">
              <img
                src={item.url}
                alt={item.title}
                className="w-full h-full object-cover group-hover:scale-[1.01] transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-80" />
            </div>
            <div className="p-4">
              <h3 className="text-sm font-bold text-foreground font-mono">
                {item.title}
              </h3>
              <span className="text-[10px] text-primary font-semibold uppercase tracking-wider">
                {item.category}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
