import { createFileRoute } from '@tanstack/react-router';
import React, { useState } from 'react'
import { getMemberHistoryFn } from '~/server/member';
import { MemberNav } from '~/components/MemberNav';
import { Clock, Receipt, QrCode, UserCheck } from 'lucide-react';
import { format } from 'date-fns';

export const Route = createFileRoute('/member/riwayat')({
  loader: async () => {
    return await getMemberHistoryFn()
  },
  component: MemberHistoryComponent,
})

function MemberHistoryComponent() {
  const { visits, transactions } = Route.useLoaderData()
  const [activeTab, setActiveTab] = useState<'visits' | 'payments'>('visits')

  return (
    <div className="flex-1 flex flex-col w-full">
      <MemberNav activeTab="riwayat" />

      <div className="py-8 md:py-12 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 w-full space-y-6">
        <div>
          <span className="text-xs font-mono font-bold text-primary uppercase tracking-wider">
            Aktivitas Saya
          </span>
          <h1 className="text-3xl font-black text-foreground font-mono uppercase mt-0.5">
            Riwayat Kunjungan & Pembayaran
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            Data tercatat otomatis dari check-in absensi dan transaksi kasir meja depan.
          </p>
        </div>

        {/* Tab switcher */}
        <div className="flex items-center gap-2 border-b border-border pb-3">
          <button
            onClick={() => setActiveTab('visits')}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-bold transition ${
              activeTab === 'visits'
                ? 'bg-primary text-primary-foreground'
                : 'bg-card text-muted-foreground hover:text-foreground'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>Riwayat Kunjungan ({visits.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('payments')}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-bold transition ${
              activeTab === 'payments'
                ? 'bg-primary text-primary-foreground'
                : 'bg-card text-muted-foreground hover:text-foreground'
            }`}
          >
            <Receipt className="w-4 h-4" />
            <span>Riwayat Pembayaran ({transactions.length})</span>
          </button>
        </div>

        {/* Visits Tab */}
        {activeTab === 'visits' && (
          <div className="space-y-3">
            {visits.length > 0 ? (
              <div className="border border-border bg-card overflow-hidden divide-y divide-border">
                {visits.map((v) => (
                  <div key={v.id} className="p-4 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 bg-background border border-border text-primary">
                        {v.method === 'QR' ? <QrCode className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
                      </div>
                      <div>
                        <p className="font-bold text-foreground">
                          Kunjungan Latihan ({v.method === 'QR' ? 'Scan Absensi Mandiri' : 'Check-in Manual Staf'})
                        </p>
                        <p className="text-[11px] text-muted-foreground mt-0.5">
                          {format(new Date(v.checkedInAt), 'dd MMMM yyyy, HH:mm:ss')} WIB
                        </p>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 bg-success/20 text-success font-mono font-bold text-[10px]">
                      HADIR
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 p-6 bg-card border border-border text-muted-foreground text-xs">
                Belum ada riwayat kunjungan yang tercatat.
              </div>
            )}
          </div>
        )}

        {/* Payments Tab */}
        {activeTab === 'payments' && (
          <div className="space-y-3">
            {transactions.length > 0 ? (
              <div className="border border-border bg-card overflow-hidden divide-y divide-border">
                {transactions.map((tx) => (
                  <div key={tx.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-foreground">
                          {tx.category} — {tx.paymentMethod}
                        </span>
                        <span
                          className={`px-2 py-0.5 text-[10px] font-bold ${
                            tx.paymentStatus === 'PAID'
                              ? 'bg-success/20 text-success'
                              : 'bg-destructive/20 text-destructive'
                          }`}
                        >
                          {tx.paymentStatus === 'PAID' ? 'LUNAS' : 'UTANG'}
                        </span>
                      </div>
                      <p className="text-[11px] text-muted-foreground mt-1">{tx.note || 'Transaksi Kasir'}</p>
                      <p className="text-[10px] text-muted-foreground mt-0.5">
                        {format(new Date(tx.createdAt), 'dd MMM yyyy, HH:mm')} WIB
                      </p>
                    </div>

                    <div className="sm:text-right">
                      {tx.discountAmount > 0 && (
                        <p className="text-[10px] text-muted-foreground line-through">
                          Rp {tx.subtotal.toLocaleString('id-ID')}
                        </p>
                      )}
                      <p className="text-base font-black text-primary font-mono">
                        Rp {tx.total.toLocaleString('id-ID')}
                      </p>
                      {tx.discountAmount > 0 && (
                        <span className="text-[10px] text-success font-medium">
                          Hemat Rp {tx.discountAmount.toLocaleString('id-ID')}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 p-6 bg-card border border-border text-muted-foreground text-xs">
                Belum ada transaksi pembayaran.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
