import { createFileRoute, Link } from '@tanstack/react-router';
import React from 'react'
import { getMemberDashboardFn } from '~/server/member';
import { MemberNav } from '~/components/MemberNav';
import {
  CreditCard,
  QrCode,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Dumbbell,
  Tag} from 'lucide-react';

export const Route = createFileRoute('/member/')({
  loader: async () => {
    return await getMemberDashboardFn()
  },
  component: MemberDashboardComponent,
})

function MemberDashboardComponent() {
  const data = Route.useLoaderData()
  const { user, membership, statusInfo, qrCodeDataUrl, whatsappNumber } = data

  return (
    <div className="flex-1 flex flex-col w-full">
      <MemberNav activeTab="card" />

      <div className="py-8 md:py-12 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 w-full space-y-8">
        {/* Welcome Greeting */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-mono font-bold text-primary uppercase tracking-wider">
              Area Keanggotaan Member
            </span>
            <h1 className="text-3xl font-black text-foreground font-mono uppercase mt-0.5">
              Halo, {user.name}
            </h1>
            <p className="text-xs text-muted-foreground mt-1">
              ID Anggota: <strong className="text-foreground font-mono">DGW-{user.id.toString().padStart(4, '0')}</strong> • Telp: {user.phone}
            </p>
          </div>

          <Link
            to="/member/absen"
            className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-primary hover:bg-primary text-primary-foreground font-bold text-sm shadow-sm shadow-primary transition hover:scale-105"
          >
            <QrCode className="w-4 h-4" />
            <span>Scan QR Absensi Masuk</span>
          </Link>
        </div>

        {/* Status Alert Banner */}
        <div
          className={`p-4 sm:p-5 border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
            statusInfo.status === 'ACTIVE'
              ? 'bg-success/30 border-success/40 text-success-foreground'
              : statusInfo.status === 'EXPIRING'
              ? 'bg-warning/30 border-primary/40 text-primary'
              : 'bg-destructive/30 border-destructive/40 text-destructive'
          }`}
        >
          <div className="flex items-center gap-3">
            {statusInfo.status === 'ACTIVE' ? (
              <CheckCircle2 className="w-7 h-7 text-success shrink-0" />
            ) : statusInfo.status === 'EXPIRING' ? (
              <AlertTriangle className="w-7 h-7 text-primary shrink-0" />
            ) : (
              <AlertTriangle className="w-7 h-7 text-destructive shrink-0" />
            )}
            <div>
              <span className="text-xs uppercase font-extrabold tracking-wider font-mono">
                Status Keanggotaan: {statusInfo.label}
              </span>
              <p className="text-xs text-muted-foreground mt-0.5">
                {membership
                  ? `Paket: ${membership.packageName} (Berlaku s/d ${membership.endDate})`
                  : 'Anda belum memiliki paket aktif. Hubungi kasir untuk mengaktifkan keanggotaan.'}
              </p>
            </div>
          </div>

          {statusInfo.status !== 'ACTIVE' && (
            <a
              href={`https://wa.me/62${whatsappNumber?.replace(/^0/, '')}?text=Halo%20Dewa%20Gym,%20saya%20${encodeURIComponent(user.name)}%20mau%20perpanjang%20paket.`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 bg-primary text-primary-foreground font-bold text-xs shrink-0 hover:bg-primary transition"
            >
              Perpanjang Sekarang →
            </a>
          )}
        </div>

        {/* Digital Card & QR */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          {/* Card Presentation */}
          <div className="md:col-span-7">
            <div className="relative overflow-hidden p-6 sm:p-8 bg-primary text-primary-foreground shadow-sm shadow-primary border border-primary/40 flex flex-col justify-between min-h-[260px]">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 bg-background flex items-center justify-center">
                    <Dumbbell className="w-5 h-5 text-primary stroke-[2.5]" />
                  </div>
                  <span className="text-xl font-black font-mono tracking-wider text-primary-foreground">
                    DEWAGYM
                  </span>
                </div>
                <span className="px-3 py-1 bg-background/20 border border-background/30 text-primary-foreground text-[10px] font-black uppercase font-mono tracking-wider">
                  KARTU ANGGOTA DIGITAL
                </span>
              </div>

              <div className="my-6">
                <p className="text-[10px] font-bold uppercase tracking-widest text-primary-foreground/80 font-mono">Nama Member</p>
                <h3 className="text-2xl font-black text-primary-foreground tracking-tight font-mono">{user.name}</h3>
                <p className="text-xs font-mono font-bold text-primary-foreground mt-1">ID: DGW-{user.id.toString().padStart(4, '0')}</p>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-background/20 text-xs font-mono font-bold">
                <div>
                  <span className="text-[10px] text-primary-foreground/70 block">Masa Berlaku Paket</span>
                  <span>{membership?.endDate || '-'}</span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-primary-foreground/70 block">Status</span>
                  <span className="uppercase">{statusInfo.label}</span>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-3 gap-3 mt-4">
              <Link
                to="/member/absen"
                className="p-4 bg-card border border-border hover:border-primary/50 text-center transition flex flex-col items-center gap-2"
              >
                <QrCode className="w-5 h-5 text-primary" />
                <span className="text-xs font-bold text-foreground">Scan Absen</span>
              </Link>
              <Link
                to="/member/promo"
                className="p-4 bg-card border border-border hover:border-primary/50 text-center transition flex flex-col items-center gap-2"
              >
                <Tag className="w-5 h-5 text-primary" />
                <span className="text-xs font-bold text-foreground">Promo Saya</span>
              </Link>
              <Link
                to="/member/riwayat"
                className="p-4 bg-card border border-border hover:border-primary/50 text-center transition flex flex-col items-center gap-2"
              >
                <Clock className="w-5 h-5 text-primary" />
                <span className="text-xs font-bold text-foreground">Riwayat</span>
              </Link>
            </div>
          </div>

          {/* QR Code Identification Card */}
          <div className="md:col-span-5 border border-border bg-card p-6 flex flex-col items-center text-center">
            <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-wider font-mono">
              Barcode / QR Identitas Member
            </h4>
            <p className="text-[11px] text-muted-foreground mt-1 mb-4">
              Dapat dipindai oleh staf kasir saat check-in manual di gym
            </p>

            <div className="p-3 bg-background border border-border shadow-inner">
              <img
                src={qrCodeDataUrl}
                alt="Member QR Code"
                className="w-48 h-48 object-contain"
              />
            </div>

            <p className="text-xs font-mono text-primary font-bold mt-3">
              {user.phone}
            </p>
          </div>
        </div>

        {/* Info Cara Perpanjangan */}
        <div className="p-6 border border-border bg-card/60 space-y-4">
          <h3 className="text-sm font-bold text-foreground uppercase tracking-wider font-mono flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-primary" />
            <span>Cara Perpanjangan Keanggotaan</span>
          </h3>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Perpanjangan paket dapat dilakukan langsung di meja kasir Dewa Gym atau melalui transfer bank / QRIS:
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-4 bg-background border border-border space-y-1">
              <span className="text-muted-foreground">Transfer Bank BCA:</span>
              <p className="text-primary font-mono font-bold text-sm">882-019-4821</p>
              <p className="text-muted-foreground">a.n. Dewa Gym Management</p>
            </div>

            <div className="p-4 bg-background border border-border space-y-1">
              <span className="text-muted-foreground">Konfirmasi Bukti Transfer:</span>
              <p className="text-success font-mono font-bold text-sm">WhatsApp: {whatsappNumber}</p>
              <p className="text-muted-foreground">Staf akan segera mengupdate masa aktif Anda</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
