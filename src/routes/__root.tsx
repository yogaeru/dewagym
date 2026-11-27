import { createRootRoute, HeadContent, Outlet, Scripts } from '@tanstack/react-router'
import * as React from 'react'
import { Navbar } from '~/components/Navbar'
import { Footer } from '~/components/Footer'
import appCss from '~/styles/app.css?url'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'Dewa Gym - Solusi Kebugaran & Keanggotaan Modern' },
      { name: 'description', content: 'Dewa Gym: Gym lengkap, nyaman, dan terjangkau. Pendaftaran digital, absensi QR, panduan alat, dan promo eksklusif.' },
    ],
    links: [
      { rel: 'stylesheet', href: appCss },
      { rel: 'preconnect', href: 'https://images.unsplash.com' },
    ],
  }),
  component: RootComponent,
})

function RootComponent() {
  return (
    <html lang="id">
      <head>
        <HeadContent />
      </head>
      <body className="dark flex min-h-screen flex-col bg-background text-foreground antialiased selection:bg-primary selection:text-background">
        <Navbar />
        <main className="flex-1 flex flex-col">
          <Outlet />
        </main>
        <Footer />
        <Scripts />
      </body>
    </html>
  )
}
