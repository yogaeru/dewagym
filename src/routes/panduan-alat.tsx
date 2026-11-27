import { createFileRoute } from '@tanstack/react-router';
import React, { useState } from 'react'
import { getPublicEquipmentFn } from '~/server/public';
import { BookOpen, Search, Youtube, Dumbbell, ExternalLink, Play} from 'lucide-react';

export const Route = createFileRoute('/panduan-alat')({
  loader: async () => {
    return await getPublicEquipmentFn({ data: {} })
  },
  component: EquipmentPageComponent,
})

const CATEGORIES = ['SEMUA', 'Dada', 'Punggung', 'Kaki', 'Kardio', 'Multi-Otot', 'Dada & Bahu']

function EquipmentPageComponent() {
  const initialGuides = Route.useLoaderData()
  const [selectedCategory, setSelectedCategory] = useState('SEMUA')
  const [searchQuery, setSearchQuery] = useState('')
  const [activeGuideModal, setActiveGuideModal] = useState<any | null>(null)

  const filteredGuides = initialGuides.filter((g) => {
    const matchCat =
      selectedCategory === 'SEMUA' ||
      g.category?.toLowerCase() === selectedCategory.toLowerCase()

    const q = searchQuery.toLowerCase()
    const matchSearch =
      !searchQuery.trim() ||
      g.toolName.toLowerCase().includes(q) ||
      g.instructions.toLowerCase().includes(q) ||
      g.targetMuscles?.toLowerCase().includes(q)

    return matchCat && matchSearch
  })

  return (
    <div className="py-12 md:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto mb-12">
        <span className="text-xs font-extrabold text-primary uppercase tracking-widest font-mono">
          Edukasi & Teknik Latihan
        </span>
        <h1 className="text-4xl sm:text-5xl font-black text-foreground uppercase font-mono mt-2">
          Panduan Penggunaan Alat Gym
        </h1>
        <p className="text-sm sm:text-base text-muted-foreground mt-3 leading-relaxed">
          Ketahui posisi tubuh yang benar, cara mengatur beban, dan target otot untuk menghindari cedera dan memaksimalkan hasil latihan Anda.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-center mb-8">
        {/* Categories */}
        <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-2 sm:pb-0 no-scrollbar">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 text-xs font-bold transition whitespace-nowrap ${
                selectedCategory === cat
                  ? 'bg-primary text-primary-foreground shadow-md shadow-primary'
                  : 'bg-card border border-border text-muted-foreground hover:text-foreground'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Cari alat atau otot target..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-card border border-border text-foreground placeholder-slate-500 text-xs focus:border-primary outline-none transition"
          />
        </div>
      </div>

      {/* Guides Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredGuides.map((guide) => (
          <div
            key={guide.id}
            className="border border-border bg-card/60 overflow-hidden flex flex-col justify-between hover:border-border transition"
          >
            <div>
              <div className="h-48 overflow-hidden relative group">
                <img
                  src={guide.imageUrl || 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=800&q=80'}
                  alt={guide.toolName}
                  className="w-full h-full object-cover group-hover:scale-[1.01] transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />
                {guide.category && (
                  <span className="absolute top-3 left-3 px-2.5 py-1 bg-background/90 border border-border text-primary text-xs font-bold font-mono">
                    {guide.category}
                  </span>
                )}
                {guide.videoUrl && (
                  <button
                    onClick={() => setActiveGuideModal(guide)}
                    className="absolute inset-0 m-auto w-12 h-12 bg-destructive/90 hover:bg-destructive text-foreground flex items-center justify-center shadow-md transition-transform hover:scale-[1.02]"
                    title="Tonton Video Tutorial"
                  >
                    <Play className="w-5 h-5 ml-0.5 fill-current" />
                  </button>
                )}
              </div>

              <div className="p-5">
                <h3 className="text-lg font-bold text-foreground">{guide.toolName}</h3>
                {guide.targetMuscles && (
                  <p className="text-[11px] text-primary font-medium mt-1">
                    🎯 Otot: {guide.targetMuscles}
                  </p>
                )}

                <div className="mt-3 pt-3 border-t border-border">
                  <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">
                    Langkah & Teknik:
                  </h4>
                  <p className="text-xs text-muted-foreground leading-relaxed whitespace-pre-line line-clamp-4">
                    {guide.instructions}
                  </p>
                </div>
              </div>
            </div>

            <div className="p-5 pt-0">
              <button
                onClick={() => setActiveGuideModal(guide)}
                className="w-full py-2.5 bg-muted hover:bg-border text-foreground text-xs font-bold transition flex items-center justify-center gap-2"
              >
                <BookOpen className="w-4 h-4 text-primary" />
                <span>Baca Selengkapnya & Video</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {filteredGuides.length === 0 && (
        <div className="text-center py-16 p-8 bg-card border border-border max-w-md mx-auto">
          <Dumbbell className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
          <h3 className="text-base font-bold text-muted-foreground">Alat Tidak Ditemukan</h3>
          <p className="text-xs text-muted-foreground mt-1">
            Coba gunakan kata kunci pencarian lain atau pilih kategori Semua.
          </p>
        </div>
      )}

      {/* Guide Detail Modal */}
      {activeGuideModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-md">
          <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-card border border-border p-6 sm:p-8 shadow-xl">
            <button
              onClick={() => setActiveGuideModal(null)}
              className="absolute top-4 right-4 p-2 bg-muted hover:bg-border text-muted-foreground hover:text-foreground"
            >
              ✕
            </button>

            <span className="px-2.5 py-1 bg-primary/20 text-primary text-xs font-bold">
              {activeGuideModal.category || 'Panduan Alat'}
            </span>
            <h2 className="text-2xl font-black text-foreground font-mono mt-2">{activeGuideModal.toolName}</h2>
            {activeGuideModal.targetMuscles && (
              <p className="text-xs text-primary font-semibold mt-1">
                Target Otot Utama: {activeGuideModal.targetMuscles}
              </p>
            )}

            {/* Video preview / Link */}
            {activeGuideModal.videoUrl && (
              <div className="mt-4 p-4 bg-background border border-border flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-destructive text-foreground shrink-0">
                    <Youtube className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-foreground">Video Tutorial Penggunaan</p>
                    <p className="text-[10px] text-muted-foreground">Tonton demonstrasi teknik repetisi yang benar</p>
                  </div>
                </div>
                <a
                  href={activeGuideModal.videoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 bg-destructive hover:bg-destructive text-foreground text-xs font-bold flex items-center gap-1.5 shrink-0 transition"
                >
                  <span>Buka Video</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            )}

            <div className="mt-6 pt-4 border-t border-border">
              <h3 className="text-sm font-bold text-foreground uppercase tracking-wider mb-2 font-mono">
                Instruksi & Cara Penggunaan:
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line">
                {activeGuideModal.instructions}
              </p>
            </div>

            <div className="mt-8 pt-4 border-t border-border flex justify-end">
              <button
                onClick={() => setActiveGuideModal(null)}
                className="px-5 py-2.5 bg-muted hover:bg-border text-foreground text-xs font-bold transition"
              >
                Tutup Panduan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
