import { createFileRoute } from '@tanstack/react-router';
import React, { useState } from 'react'
import { getMemberDashboardFn, updateMemberPasswordFn } from '~/server/member';
import { MemberNav } from '~/components/MemberNav';
import { CheckCircle, AlertCircle, Shield } from 'lucide-react';

export const Route = createFileRoute('/member/profil')({
  loader: async () => {
    return await getMemberDashboardFn()
  },
  component: MemberProfileComponent,
})

function MemberProfileComponent() {
  const { user } = Route.useLoaderData()
  const [oldPassword, setOldPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault()
    if (newPassword !== confirmPassword) {
      setMsg({ type: 'error', text: 'Konfirmasi password baru tidak cocok!' })
      return
    }

    setLoading(true)
    setMsg(null)

    try {
      const res = await updateMemberPasswordFn({
        data: {
          oldPassword: oldPassword || undefined,
          newPassword,
        },
      })

      if (res.success) {
        setMsg({ type: 'success', text: res.message || 'Password berhasil diperbarui!' })
        setOldPassword('')
        setNewPassword('')
        setConfirmPassword('')
      } else {
        setMsg({ type: 'error', text: res.error || 'Gagal mengubah password.' })
      }
    } catch (err: any) {
      setMsg({ type: 'error', text: err.message || 'Terjadi kesalahan sistem.' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex-1 flex flex-col w-full">
      <MemberNav activeTab="profil" />

      <div className="py-8 md:py-12 max-w-xl mx-auto px-4 sm:px-6 w-full space-y-6">
        <div>
          <span className="text-xs font-mono font-bold text-primary uppercase tracking-wider">
            Pengaturan Akun
          </span>
          <h1 className="text-3xl font-black text-foreground font-mono uppercase mt-0.5">
            Profil Member
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            Informasi profil dan keamanan kata sandi akun Anda.
          </p>
        </div>

        {/* Member Info Card */}
        <div className="p-6 border border-border bg-card space-y-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-primary/20 border border-primary/30 text-primary flex items-center justify-center font-black text-xl font-mono">
              {user.name.charAt(0)}
            </div>
            <div>
              <h3 className="text-lg font-bold text-foreground">{user.name}</h3>
              <p className="text-xs text-muted-foreground font-mono">ID: DGW-{user.id.toString().padStart(4, '0')}</p>
              <span className="inline-block mt-1 px-2.5 py-0.5 bg-success/20 text-success text-[10px] font-bold">
                Member Aktif Dewa Gym
              </span>
            </div>
          </div>

          <div className="pt-4 border-t border-border text-xs space-y-2">
            <div className="flex justify-between py-1 border-b border-border/60">
              <span className="text-muted-foreground">Nomor Handphone</span>
              <span className="text-foreground font-mono font-semibold">{user.phone}</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-muted-foreground">Peran Akun</span>
              <span className="text-foreground font-semibold">{user.role}</span>
            </div>
          </div>
        </div>

        {/* Change Password Form */}
        <div className="p-6 border border-border bg-card space-y-4 shadow-sm">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-primary" />
            <h3 className="text-sm font-bold text-foreground uppercase tracking-wider font-mono">
              Ubah Password Akun
            </h3>
          </div>

          {msg && (
            <div
              className={`p-3 text-xs flex items-center gap-2 ${
                msg.type === 'success'
                  ? 'bg-success/10 border border-success/30 text-success'
                  : 'bg-destructive/10 border border-destructive/30 text-destructive'
              }`}
            >
              {msg.type === 'success' ? <CheckCircle className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
              <span>{msg.text}</span>
            </div>
          )}

          <form onSubmit={handlePasswordChange} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1 font-mono">
                Password Saat Ini (Lama)
              </label>
              <input
                type="password"
                placeholder="••••••••"
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                className="w-full px-4 py-2.5 bg-background border border-border focus:border-primary text-foreground text-sm outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1 font-mono">
                Password Baru (Minimal 6 karakter)
              </label>
              <input
                type="password"
                required
                minLength={6}
                placeholder="••••••••"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-4 py-2.5 bg-background border border-border focus:border-primary text-foreground text-sm outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1 font-mono">
                Ulangi Password Baru
              </label>
              <input
                type="password"
                required
                minLength={6}
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-4 py-2.5 bg-background border border-border focus:border-primary text-foreground text-sm outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-primary hover:bg-primary text-primary-foreground font-bold text-xs transition disabled:opacity-50"
            >
              {loading ? 'Menyimpan...' : 'Simpan Password Baru'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
