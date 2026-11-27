import { createFileRoute, Link } from '@tanstack/react-router';
import React, { useState, useEffect, useRef } from 'react'
import { scanQRAttendanceFn } from '~/server/member';
import { MemberNav } from '~/components/MemberNav';
import { Camera, CheckCircle2, AlertTriangle, ArrowLeft} from 'lucide-react';
import confetti from 'canvas-confetti'

export const Route = createFileRoute('/member/absen')({
  component: MemberScanAbsenComponent,
})

function MemberScanAbsenComponent() {
  const [tokenInput, setTokenInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [scanResult, setScanResult] = useState<{
    success: boolean
    message?: string
    error?: string
    isExpired?: boolean
    alreadyCheckedIn?: boolean
  } | null>(null)

  const [cameraActive, setCameraActive] = useState(false)
  const scannerRef = useRef<any>(null)

  useEffect(() => {
    return () => {
      if (scannerRef.current) {
        try {
          scannerRef.current.stop()
        } catch {}
      }
    }
  }, [])

  const startCameraScanner = async () => {
    setCameraActive(true)
    setScanResult(null)

    try {
      const { Html5Qrcode } = await import('html5-qrcode')
      const html5QrCode = new Html5Qrcode('qr-reader')
      scannerRef.current = html5QrCode

      await html5QrCode.start(
        { facingMode: 'environment' },
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
        },
        async (decodedText) => {
          // Found QR
          html5QrCode.stop()
          setCameraActive(false)
          processCheckin(decodedText)
        },
        () => {}
      )
    } catch (err: any) {
      console.error('Camera init error:', err)
      setCameraActive(false)
      // Fallback message
    }
  }

  const stopCameraScanner = () => {
    if (scannerRef.current) {
      try {
        scannerRef.current.stop()
      } catch {}
    }
    setCameraActive(false)
  }

  const processCheckin = async (token: string) => {
    if (!token || !token.trim()) return
    setLoading(true)
    setScanResult(null)

    try {
      const res = await scanQRAttendanceFn({
        data: { qrToken: token.trim() },
      })

      setScanResult(res)

      if (res.success && !res.alreadyCheckedIn) {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
        })
      }
    } catch (err: any) {
      setScanResult({
        success: false,
        error: err.message || 'Gagal memproses absensi.',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex-1 flex flex-col w-full">
      <MemberNav activeTab="absen" />

      <div className="py-8 md:py-12 max-w-xl mx-auto px-4 sm:px-6 w-full space-y-6">
        <div className="flex items-center gap-3">
          <Link
            to="/member"
            className="p-2 bg-card border border-border text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-2xl font-black text-foreground font-mono uppercase">
              Scan Absensi QR
            </h1>
            <p className="text-xs text-muted-foreground">
              Arahkan kamera ke layar QR meja kasir Dewa Gym
            </p>
          </div>
        </div>

        {/* Scan Result Banner */}
        {scanResult && (
          <div
            className={`p-5 border flex items-start gap-3 shadow-sm ${
              scanResult.success
                ? 'bg-success/40 border-success/50 text-success-foreground'
                : 'bg-destructive/40 border-destructive/50 text-destructive'
            }`}
          >
            {scanResult.success ? (
              <CheckCircle2 className="w-6 h-6 text-success shrink-0 mt-0.5" />
            ) : (
              <AlertTriangle className="w-6 h-6 text-destructive shrink-0 mt-0.5" />
            )}
            <div className="space-y-1">
              <h3 className="text-sm font-bold font-mono">
                {scanResult.success ? 'Absensi Berhasil Tercatat!' : 'Absensi Gagal'}
              </h3>
              <p className="text-xs leading-relaxed">
                {scanResult.message || scanResult.error}
              </p>
              {scanResult.isExpired && (
                <div className="pt-2">
                  <Link
                    to="/member"
                    className="inline-block px-3 py-1.5 bg-primary text-primary-foreground text-xs font-bold"
                  >
                    Cara Perpanjang Paket →
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Scanner Viewfinder Box */}
        <div className="border border-border bg-card p-6 flex flex-col items-center text-center">
          <div
            id="qr-reader"
            className={`w-full max-w-[280px] h-[280px] overflow-hidden bg-background border-2 border-dashed border-primary/40 flex items-center justify-center relative mb-4 ${
              cameraActive ? 'border-primary border-solid' : ''
            }`}
          >
            {!cameraActive ? (
              <div className="p-4 space-y-2">
                <Camera className="w-12 h-12 text-muted-foreground mx-auto" />
                <p className="text-xs text-muted-foreground">Kamera Scanner Siap</p>
                <button
                  type="button"
                  onClick={startCameraScanner}
                  className="px-4 py-2 bg-primary hover:bg-primary text-primary-foreground font-bold text-xs shadow-sm transition"
                >
                  Aktifkan Kamera
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={stopCameraScanner}
                className="absolute top-2 right-2 z-10 px-2 py-1 bg-card/80 text-muted-foreground text-[10px] font-bold"
              >
                Hentikan Kamera
              </button>
            )}
          </div>

          <p className="text-xs text-muted-foreground max-w-xs">
            Pastikan kode QR di meja kasir berada di dalam kotak pemindai kamera.
          </p>

          {/* Fallback Manual Token Input (Very helpful for testing or if browser camera permission is blocked) */}
          <div className="w-full mt-6 pt-6 border-t border-border">
            <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider block mb-2 font-mono">
              Atau Masukkan Kode Token Kasir:
            </span>
            <form
              onSubmit={(e) => {
                e.preventDefault()
                processCheckin(tokenInput)
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                placeholder="Contoh: DGW_xxxxxxx"
                value={tokenInput}
                onChange={(e) => setTokenInput(e.target.value)}
                className="flex-1 px-4 py-2 bg-background border border-border focus:border-primary text-foreground text-xs font-mono outline-none"
              />
              <button
                type="submit"
                disabled={loading || !tokenInput.trim()}
                className="px-4 py-2 bg-primary hover:bg-primary text-primary-foreground text-xs font-bold transition disabled:opacity-50"
              >
                {loading ? 'Memeriksa...' : 'Validasi'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
