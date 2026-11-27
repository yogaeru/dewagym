import { createFileRoute, useRouter } from '@tanstack/react-router';
import React, { useState } from 'react'
import { loginFn } from '~/server/auth';
import { Dumbbell, Phone, Lock, ArrowRight, AlertCircle } from 'lucide-react';
import { Button } from '~/components/ui/button';
import { Card, CardContent } from '~/components/ui/card';
import { Input } from '~/components/ui/input';

export const Route = createFileRoute('/masuk')({
  component: LoginComponent,
})

function LoginComponent() {
  const router = useRouter()
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setErrorMsg(null)

    try {
      const res = await loginFn({
        data: {
          phone: phone.trim(),
          password: password.trim(),
        },
      })

      if (res.success && res.user) {
        window.dispatchEvent(new Event('dewagym:auth-changed'))

        if (res.user.role === 'ADMIN') {
          router.navigate({ to: '/admin' })
        } else if (res.user.role === 'STAFF') {
          router.navigate({ to: '/checkin' })
        } else {
          router.navigate({ to: '/member' })
        }
      } else {
        setErrorMsg(res.error || 'Nomor HP atau password tidak valid')
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Gagal melakukan login')
    } finally {
      setLoading(false)
    }
  }

  // Quick Demo Autofill Helper
  const handleQuickLogin = (demoPhone: string, demoPass: string) => {
    setPhone(demoPhone)
    setPassword(demoPass)
    setErrorMsg(null)
  }

  return (
    <div className="py-12 md:py-20 flex-1 flex items-center justify-center max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <div className="w-14 h-14 bg-primary flex items-center justify-center mx-auto shadow-xl shadow-primary">
            <Dumbbell className="w-8 h-8 text-primary-foreground stroke-[2.5]" />
          </div>
          <h1 className="text-3xl font-black text-foreground uppercase font-mono tracking-tight">
            Portal Masuk Dewa Gym
          </h1>
          <p className="text-xs text-muted-foreground">
            Satu portal untuk Member (kartu digital & absensi), Staf Kasir, dan Administrator.
          </p>
        </div>

        {errorMsg && (
          <div className="p-3.5 bg-destructive/10 border border-destructive/30 text-destructive text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <Card className="border-border bg-card shadow-sm">
          <CardContent className="space-y-5 p-6 sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 font-mono">
                Nomor Handphone (WhatsApp)
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
                <Input
                  type="tel"
                  required
                  placeholder="081234567890"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="h-11 w-full bg-background pl-10 font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 font-mono">
                Kata Sandi (Password)
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
                <Input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-11 w-full bg-background pl-10"
                />
              </div>
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="h-12 w-full border border-primary bg-primary text-primary-foreground hover:bg-primary"
            >
              <span>{loading ? 'Memeriksa Kredensial...' : 'Masuk ke Portal'}</span>
              <ArrowRight className="w-4 h-4" />
            </Button>
          </form>

          {/* Demo Quick Logins */}
          <div className="pt-4 border-t border-border space-y-2">
            <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider block font-mono">
              ⚡ Akun Uji Coba Cepat (1-Klik):
            </span>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => handleQuickLogin('081234567890', 'admin123')}
                className="p-2 bg-background hover:bg-muted border border-border text-[11px] text-primary font-semibold transition text-center"
              >
                👑 Admin
              </button>
              <button
                type="button"
                onClick={() => handleQuickLogin('081234567891', 'staff123')}
                className="p-2 bg-background hover:bg-muted border border-border text-[11px] text-success font-semibold transition text-center"
              >
                🏢 Kasir Staf
              </button>
              <button
                type="button"
                onClick={() => handleQuickLogin('081234567892', 'member123')}
                className="p-2 bg-background hover:bg-muted border border-border text-[11px] text-sky-400 font-semibold transition text-center"
              >
                🏋️ Member
              </button>
            </div>
          </div>
          </CardContent>
        </Card>

        <p className="text-[11px] text-muted-foreground text-center">
          Belum punya akun? Akun member dibuatkan oleh staf kasir saat pendaftaran paket di Dewa Gym.
        </p>
      </div>
    </div>
  )
}
