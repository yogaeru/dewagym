import { createFileRoute } from "@tanstack/react-router";
import React, { useState, useEffect } from "react";
import {
  getLiveAttendanceSessionFn} from "~/server/attendance";
import { StaffNav } from "~/components/StaffNav";
import {
  Clock,
  UserCheck,
  Users,} from "lucide-react";

export const Route = createFileRoute("/absensi-qr")({
  loader: async () => {
    return await getLiveAttendanceSessionFn();
  },
  component: LiveAttendanceScreenComponent,
});

function LiveAttendanceScreenComponent() {
  const initialData = Route.useLoaderData();
  const [sessionData, setSessionData] = useState(initialData);
  const [countdown, setCountdown] = useState(initialData.remainingSeconds);

  // Polling to rotate QR and update attendee list in real time
  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          // Fetch fresh session token
          getLiveAttendanceSessionFn().then((data) => {
            setSessionData(data);
            setCountdown(data.remainingSeconds);
          });
          return 45;
        }
        return prev - 1;
      });
    }, 1000);

    // Secondary poll every 5s for new check-in attendee feed
    const pollInterval = setInterval(() => {
      getLiveAttendanceSessionFn().then((data) => {
        setSessionData((prev) => ({
          ...prev,
          totalToday: data.totalToday,
          attendees: data.attendees,
        }));
      });
    }, 5000);

    return () => {
      clearInterval(timer);
      clearInterval(pollInterval);
    };
  }, []);

  return (
    <div className="flex-1 flex flex-col w-full bg-background">
      <StaffNav activeTab="absensi-qr" />

      <div className="py-6 md:py-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-[var(--radius-lg)] bg-success animate-ping" />
              <span className="text-xs font-mono font-bold text-success uppercase tracking-wider">
                Sesi Absensi Langsung (Kiosk Meja Depan)
              </span>
            </div>
            <h1 className="text-3xl font-black text-foreground font-mono uppercase mt-0.5">
              Layar QR Absensi Mandiri
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <div className="px-4 py-2 rounded-[var(--radius-lg)] bg-card border border-border flex items-center gap-2 text-xs">
              <Users className="w-4 h-4 text-primary" />
              <span className="text-muted-foreground font-medium">
                Hadir Hari Ini:
              </span>
              <strong className="text-base text-primary font-mono font-black">
                {sessionData.totalToday}
              </strong>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* GIANT QR CODE MONITOR DISPLAY */}
          <div className="lg:col-span-5 rounded-[var(--radius-lg)] border-2 border-primary/40 bg-card p-6 sm:p-8 flex flex-col items-center text-center shadow-sm relative overflow-hidden">
            <div className="absolute top-0 inset-x-0 h-1 bg-primary" />

            <div className="mb-4">
              <span className="px-3 py-1 rounded-[var(--radius-lg)] bg-primary/20 text-primary text-xs font-black uppercase font-mono tracking-wider">
                DEWAGYM CHECK-IN
              </span>
              <h2 className="text-xl font-black text-foreground uppercase font-mono mt-2">
                Arahkan Kamera HP Anda
              </h2>
              <p className="text-xs text-muted-foreground mt-1">
                Buka menu <strong className="text-primary">Scan Absen</strong>{" "}
                di portal member
              </p>
            </div>

            {/* Giant QR Frame */}
            <div className="p-4 rounded-[var(--radius-lg)] bg-foreground shadow-sm shadow-primary my-2">
              <img
                src={sessionData.qrDataUrl }
                alt="Live Rotating Attendance QR"
                className="w-64 h-64 sm:w-72 sm:h-72 object-contain"
              />
            </div>

            {/* Countdown timer */}
            <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground font-mono">
              <Clock className="w-4 h-4 text-primary animate-spin" />
              <span>
                Token berganti otomatis dalam:{" "}
                <strong className="text-primary text-sm">{countdown}s</strong>
              </span>
            </div>

            <p className="text-[10px] text-muted-foreground max-w-xs mt-3 leading-relaxed">
              Token QR acak berganti secara berkala untuk mencegah kecurangan
              dan pembagian foto QR ke luar gym.
            </p>
          </div>

          {/* ATTENDEE REAL-TIME FEED */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <UserCheck className="w-5 h-5 text-success" />
                <h3 className="text-sm font-bold text-foreground font-mono uppercase tracking-wider">
                  Daftar Kunjungan Member Hari Ini
                </h3>
              </div>
              <span className="text-[11px] text-muted-foreground font-mono">
                Sinkron Otomatis (Live)
              </span>
            </div>

            <div className="rounded-[var(--radius-lg)] border border-border bg-card overflow-hidden divide-y divide-border/80 shadow-sm max-h-[560px] overflow-y-auto">
              {sessionData.attendees.map((attendee) => (
                <div
                  key={attendee.id}
                  className="p-4 flex items-center justify-between text-xs hover:bg-muted/30 transition"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-[var(--radius-lg)] bg-background border border-border flex items-center justify-center font-bold text-primary font-mono">
                      {attendee.userName.charAt(0)}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-foreground text-sm font-mono">
                          {attendee.userName}
                        </span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-muted text-muted-foreground">
                          {attendee.packageName}
                        </span>
                      </div>
                      <p className="text-[11px] text-muted-foreground font-mono mt-0.5">
                        Metode:{" "}
                        {attendee.method === "QR"
                          ? "Scan QR Mandiri"
                          : "Manual Kasir"}
                        {attendee.overrideReason && (
                          <span className="text-primary block mt-0.5">
                            ⚠️ Izin Admin: {attendee.overrideReason}
                          </span>
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="text-right font-mono shrink-0">
                    <span className="text-success font-bold block text-sm">
                      {attendee.timeFormatted}
                    </span>
                    <span className="text-[10px] text-muted-foreground">
                      WIB
                    </span>
                  </div>
                </div>
              ))}

              {sessionData.attendees.length === 0 && (
                <div className="text-center py-16 text-muted-foreground text-xs">
                  Belum ada member yang melakukan absensi hari ini.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
