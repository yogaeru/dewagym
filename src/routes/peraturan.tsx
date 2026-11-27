import { createFileRoute } from "@tanstack/react-router";
import React from "react";
import { getPublicHomeDataFn } from "~/server/public";
import { ShieldAlert, CheckCircle, AlertTriangle } from "lucide-react";

export const Route = createFileRoute("/peraturan")({
  loader: async () => {
    return await getPublicHomeDataFn();
  },
  component: PeraturanComponent,
});

function PeraturanComponent() {
  const { settings } = Route.useLoaderData();

  return (
    <div className="py-12 md:py-20 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
      <div className="text-center mb-12">
        <span className="text-xs font-extrabold text-primary uppercase tracking-widest font-mono">
          Kenyamanan & Keselamatan Bersama
        </span>
        <h1 className="text-4xl sm:text-5xl font-black text-foreground uppercase font-mono mt-2">
          Tata Tertib & Peraturan Gym
        </h1>
        <p className="text-sm text-muted-foreground mt-3 leading-relaxed">
          Seluruh member dan pengunjung wajib membaca serta mematuhi peraturan
          di bawah demi menjaga keselamatan, kebersihan, dan suasana latihan
          yang saling menghargai.
        </p>
      </div>

      <div className="border border-border bg-card/80 p-6 sm:p-10 space-y-8 shadow-xl">
        {/* Important Alert Notice */}
        <div className="p-4 bg-primary/10 border border-primary/30 text-primary text-xs flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-primary shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            Peraturan ini berlaku untuk seluruh anggota (Member) dan pengunjung
            harian (Non-Member) tanpa terkecuali. Pelanggaran berat dapat
            berakibat pada pembatalan keanggotaan.
          </p>
        </div>

        {/* Dynamic Rules Content from Database */}
        <div className="space-y-4">
          <h3 className="text-base font-bold text-foreground uppercase tracking-wider font-mono flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-primary" />
            <span>Aturan Masuk & Penggunaan Fasilitas</span>
          </h3>

          <div className="p-6 bg-background border border-border text-sm text-muted-foreground leading-loose whitespace-pre-line font-sans">
            {settings.rulesText ||
              `1. Seluruh member wajib melakukan absensi (scan QR atau lapor kasir) sebelum berolahraga.
2. Wajib memakai pakaian olahraga bersih dan alas kaki yang sesuai (sepatu gym atau sendal gym khusus).
3. Kembalikan dumbbell dan beban ke rak semula (Re-rack weights) setelah selesai dipakai.
4. Selalu gunakan handuk pribadi untuk mengelap keringat pada bantalan alat.
5. Dilarang membanting barbel dan beban secara sengaja demi keselamatan bersama.
6. Jaga etika, rasa saling menghormati, dan ketertiban di seluruh area Dewa Gym.`}
          </div>
        </div>

        {/* Visual Etiquette Guidelines */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-border">
          <div className="p-4 bg-background border border-border space-y-2">
            <h4 className="text-xs font-bold text-success uppercase tracking-wider flex items-center gap-1.5 font-mono">
              <CheckCircle className="w-4 h-4" />
              <span>Sangat Dianjurkan (Do's)</span>
            </h4>
            <ul className="text-xs text-muted-foreground space-y-1.5 list-disc list-inside">
              <li>Membawa handuk pribadi & botol minum</li>
              <li>Menyeka keringat pada bantalan alat setelah dipakai</li>
              <li>Mengembalikan plate & dumbbell ke rak (re-rack)</li>
              <li>Bergantian set alat secara sopan saat gym ramai</li>
            </ul>
          </div>

          <div className="p-4 bg-background border border-border space-y-2">
            <h4 className="text-xs font-bold text-destructive uppercase tracking-wider flex items-center gap-1.5 font-mono">
              <AlertTriangle className="w-4 h-4" />
              <span>Dilarang Keras (Don'ts)</span>
            </h4>
            <ul className="text-xs text-muted-foreground space-y-1.5 list-disc list-inside">
              <li>Membanting dumbbell / barbel tanpa alasan darurat</li>
              <li>Masuk area gym dengan sepatu kotor / berlumpur</li>
              <li>
                Menggunakan alat sambil bermain HP terlalu lama saat orang lain
                antri
              </li>
              <li>
                Meninggalkan barang berharga tanpa pengawasan di luar loker
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
