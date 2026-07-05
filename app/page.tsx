"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  TrendingDown,
  MapPin,
  Maximize,
  Euro,
  Plus,
  ArrowUpRight,
  Sparkles,
  AlertTriangle,
  ThumbsUp,
  ThumbsDown,
  Trophy,
  RefreshCw,
  Home,
} from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { useApartmentsStore } from "@/lib/stores/useApartmentsStore";
import type { ApartmentsRow } from "@/lib/supabase/tables";

type RankedApartment = ApartmentsRow & {
  totalMonthly: number;
  pricePerM2: number;
  rank: number;
};

function computeMetrics(a: ApartmentsRow) {
  const rent = a.monthly_rent ?? 0;
  const charges = a.charges ?? 0;
  const surface = a.surface_area ?? 0;
  const totalMonthly = rent + charges;
  const pricePerM2 = surface > 0 ? totalMonthly / surface : 0;
  return { totalMonthly, pricePerM2 };
}

function parseTags(value: unknown): string[] {
  if (!value || typeof value !== "string") return [];
  return value
    .split(/[,\n;]+/)
    .map((s: string) => s.trim())
    .filter((s: string) => s.length > 0);
}

function formatEuro(n: number): string {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(n);
}

function formatPricePerM2(n: number): string {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 1,
  }).format(n);
}

function formatDate(iso: string | null): string {
  if (!iso) return "";
  try {
    const d = new Date(iso);
    return new Intl.DateTimeFormat("fr-FR", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(d);
  } catch {
    return "";
  }
}

function LoadingState() {
  return (
    <div className="space-y-4">
      {[0, 1, 2].map((i: number) => (
        <div
          key={i}
          className="animate-pulse rounded-2xl border border-stone-200/60 bg-white/50 p-6"
        >
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 rounded-full bg-stone-200" />
            <div className="flex-1 space-y-2">
              <div className="h-5 w-2/3 rounded bg-stone-200" />
              <div className="h-4 w-1/3 rounded bg-stone-200/70" />
            </div>
            <div className="h-12 w-24 rounded-xl bg-stone-200" />
          </div>
        </div>
      ))}
    </div>
  );
}

function ErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center rounded-3xl border border-red-200/60 bg-red-50/40 px-8 py-20 text-center"
    >
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
        <AlertTriangle className="h-7 w-7 text-red-500" strokeWidth={1.5} />
      </div>
      <h3 className="font-serif text-2xl font-medium text-stone-800">
        Impossible de charger les appartements
      </h3>
      <p className="mt-2 max-w-sm text-sm leading-relaxed text-stone-500">
        Une erreur est survenue lors de la récupération des données. Vérifiez
        votre connexion puis réessayez.
      </p>
      <button
        onClick={onRetry}
        className="mt-6 inline-flex items-center gap-2 rounded-full bg-stone-900 px-6 py-3 text-sm font-medium text-ivory transition-colors hover:bg-stone-700"
      >
        <RefreshCw className="h-4 w-4" strokeWidth={1.5} />
        Réessayer
      </button>
    </motion.div>
  );
}

function EmptyState() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-stone-300/70 bg-white/40 px-8 py-24 text-center"
    >
      <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-clay/10">
        <Home className="h-9 w-9 text-clay" strokeWidth={1.3} />
      </div>
      <h3 className="font-serif text-3xl font-medium text-stone-800">
        Aucun appartement pour l&apos;instant
      </h3>
      <p className="mt-3 max-w-md text-base leading-relaxed text-stone-500">
        Commencez par ajouter votre première visite d&apos;appartement.
        L&apos;application calculera automatiquement le prix au m² et le
        classement.
      </p>
      <Link
        href="/apartments/new"
        className="group mt-8 inline-flex items-center gap-2.5 rounded-full bg-stone-900 px-7 py-3.5 text-sm font-medium text-ivory transition-all hover:gap-3.5 hover:bg-stone-700"
      >
        <Plus className="h-4 w-4" strokeWidth={2} />
        Ajouter un appartement
      </Link>
    </motion.div>
  );
}

function RankBadge({ rank }: { rank: number }) {
  const isTop = rank === 1;
  return (
    <div
      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full font-serif text-lg font-semibold tabular-nums ${
        isTop
          ? "bg-clay text-ivory shadow-lg shadow-clay/20"
          : "bg-stone-100 text-stone-600"
      }`}
    >
      {isTop ? <Trophy className="h-5 w-5" strokeWidth={1.5} /> : rank}
    </div>
  );
}

function TagPill({
  label,
  variant,
}: {
  label: string;
  variant: "strength" | "weakness";
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${
        variant === "strength"
          ? "bg-sage/12 text-sage-dark"
          : "bg-stone-200/70 text-stone-600"
      }`}
    >
      {variant === "strength" ? (
        <ThumbsUp className="h-3 w-3" strokeWidth={2} />
      ) : (
        <ThumbsDown className="h-3 w-3" strokeWidth={2} />
      )}
      {label}
    </span>
  );
}

function ApartmentCard({ apt }: { apt: RankedApartment }) {
  const strengths = parseTags(apt.strengths).slice(0, 4);
  const weaknesses = parseTags(apt.weaknesses).slice(0, 3);
  const isTop = apt.rank === 1;

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: apt.rank * 0.06, ease: "easeOut" }}
      whileHover={{ y: -3 }}
      className={`group relative overflow-hidden rounded-3xl border bg-white/70 backdrop-blur-sm transition-shadow hover:shadow-xl hover:shadow-stone-300/30 ${
        isTop ? "border-clay/30" : "border-stone-200/60"
      }`}
    >
      {isTop && (
        <div className="absolute right-0 top-0 h-28 w-28 translate-x-10 -translate-y-10 rounded-full bg-clay/8 blur-2xl" />
      )}

      <div className="relative flex flex-col gap-5 p-6 sm:p-7 lg:flex-row lg:items-center lg:gap-8">
        {/* Left: rank + address */}
        <div className="flex items-center gap-4 lg:w-2/5">
          <RankBadge rank={apt.rank} />
          <div className="min-w-0">
            <h3 className="font-serif text-xl font-medium leading-snug text-stone-800">
              {apt.address}
            </h3>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-stone-400">
              <MapPin className="h-3.5 w-3.5" strokeWidth={1.5} />
              {formatDate(apt.created_at)}
            </p>
          </div>
        </div>

        {/* Middle: specs */}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 lg:w-1/4">
          <div className="flex items-center gap-2">
            <Maximize className="h-4 w-4 text-stone-400" strokeWidth={1.5} />
            <span className="text-sm font-medium text-stone-700">
              {apt.surface_area} m²
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Euro className="h-4 w-4 text-stone-400" strokeWidth={1.5} />
            <span className="text-sm font-medium text-stone-700">
              {formatEuro(apt.totalMonthly)}
              <span className="text-stone-400"> /mois</span>
            </span>
          </div>
        </div>

        {/* Right: price/m² + tags */}
        <div className="flex flex-1 flex-col items-start gap-3 lg:items-end">
          <div
            className={`rounded-2xl px-5 py-2.5 ${
              isTop
                ? "bg-clay/10 ring-1 ring-clay/20"
                : "bg-stone-100/80"
            }`}
          >
            <span className="block text-[10px] font-medium uppercase tracking-widest text-stone-400">
              Prix / m²
            </span>
            <span
              className={`font-serif text-2xl font-semibold tabular-nums ${
                isTop ? "text-clay" : "text-stone-800"
              }`}
            >
              {formatPricePerM2(apt.pricePerM2)}
            </span>
          </div>

          {(strengths.length > 0 || weaknesses.length > 0) && (
            <div className="flex max-w-xs flex-wrap gap-1.5 lg:justify-end">
              {strengths.map((s: string, i: number) => (
                <TagPill key={`s-${i}`} label={s} variant="strength" />
              ))}
              {weaknesses.map((w: string, i: number) => (
                <TagPill key={`w-${i}`} label={w} variant="weakness" />
              ))}
            </div>
          )}
        </div>

        {/* Edit link */}
        <Link
          href={`/apartments/${apt.id}/edit`}
          className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full bg-stone-100 text-stone-500 opacity-0 transition-all group-hover:opacity-100 hover:bg-stone-900 hover:text-ivory"
          aria-label="Modifier"
        >
          <ArrowUpRight className="h-4 w-4" strokeWidth={2} />
        </Link>
      </div>
    </motion.article>
  );
}

export default function HomePage() {
  const { apartments, loading, error, fetchApartments } = useApartmentsStore();
  const [sortBy, setSortBy] = useState<"price" | "surface" | "rent">("price");

  useEffect(() => {
    void fetchApartments();
  }, [fetchApartments]);

  const ranked = useMemo(() => {
    const withMetrics = apartments.map((a: ApartmentsRow) => ({
      ...a,
      ...computeMetrics(a),
    }));
    const sorted = [...withMetrics].sort((a, b) => {
      if (sortBy === "price") return a.pricePerM2 - b.pricePerM2;
      if (sortBy === "surface") return (b.surface_area ?? 0) - (a.surface_area ?? 0);
      return (a.totalMonthly) - (b.totalMonthly);
    });
    return sorted.map((a, i) => ({ ...a, rank: i + 1 }));
  }, [apartments, sortBy]);

  const stats = useMemo(() => {
    if (ranked.length === 0) {
      return { count: 0, avgPricePerM2: 0, bestAddress: "", bestPrice: 0 };
    }
    const validPrices = ranked.filter((r) => r.pricePerM2 > 0);
    const avg =
      validPrices.length > 0
        ? validPrices.reduce((s, r) => s + r.pricePerM2, 0) / validPrices.length
        : 0;
    const best = ranked[0];
    return {
      count: ranked.length,
      avgPricePerM2: avg,
      bestAddress: best.address,
      bestPrice: best.pricePerM2,
    };
  }, [ranked]);

  return (
    <div className="min-h-screen bg-ivory text-stone-900">
      <Header />

      <main className="mx-auto max-w-6xl px-5 pb-24 pt-12 sm:px-8 lg:pt-20">
        {/* Hero */}
        <section className="mb-16">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="flex flex-col gap-6"
          >
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-sage/12 px-3.5 py-1.5 text-xs font-medium text-sage-dark">
                <Sparkles className="h-3.5 w-3.5" strokeWidth={1.5} />
                Classement intelligent
              </span>
            </div>

            <h1 className="font-serif text-5xl font-medium leading-[1.05] tracking-tight text-stone-900 sm:text-6xl lg:text-7xl">
              Trouvez le meilleur
              <br />
              <span className="text-clay">rapport qualité-prix</span>
            </h1>

            <p className="max-w-xl text-lg leading-relaxed text-stone-500">
              Comparez vos visites d&apos;appartements en colocation, triées
              automatiquement par prix au m². Points forts et faibles en un coup
              d&apos;œil.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/apartments/new"
                className="group inline-flex items-center gap-2.5 rounded-full bg-stone-900 px-6 py-3.5 text-sm font-medium text-ivory transition-all hover:gap-3.5 hover:bg-stone-700"
              >
                <Plus className="h-4 w-4" strokeWidth={2} />
                Nouvelle visite
              </Link>

              {ranked.length > 0 && (
                <div className="inline-flex items-center gap-3 rounded-full border border-stone-200/70 bg-white/50 px-5 py-2.5">
                  <span className="text-sm text-stone-400">Trier par</span>
                  {(
                    [
                      { key: "price", label: "Prix/m²" },
                      { key: "surface", label: "Surface" },
                      { key: "rent", label: "Loyer" },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.key}
                      onClick={() => setSortBy(opt.key)}
                      className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                        sortBy === opt.key
                          ? "bg-stone-900 text-ivory"
                          : "text-stone-500 hover:text-stone-800"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </section>

        {/* Stats bar */}
        {ranked.length > 0 && (
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.15 }}
            className="mb-10 grid grid-cols-1 gap-4 rounded-3xl border border-stone-200/50 bg-white/40 p-6 sm:grid-cols-3 lg:p-8"
          >
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-stone-100">
                <Home className="h-5 w-5 text-stone-600" strokeWidth={1.5} />
              </div>
              <div>
                <p className="font-serif text-3xl font-semibold tabular-nums text-stone-900">
                  {stats.count}
                </p>
                <p className="text-xs uppercase tracking-wider text-stone-400">
                  Appartements
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 sm:border-l sm:border-stone-200/60 sm:pl-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sage/12">
                <TrendingDown className="h-5 w-5 text-sage-dark" strokeWidth={1.5} />
              </div>
              <div>
                <p className="font-serif text-3xl font-semibold tabular-nums text-stone-900">
                  {formatPricePerM2(stats.avgPricePerM2)}
                </p>
                <p className="text-xs uppercase tracking-wider text-stone-400">
                  Moyen / m²
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 sm:border-l sm:border-stone-200/60 sm:pl-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-clay/12">
                <Trophy className="h-5 w-5 text-clay" strokeWidth={1.5} />
              </div>
              <div className="min-w-0">
                <p className="font-serif text-3xl font-semibold tabular-nums text-clay">
                  {formatPricePerM2(stats.bestPrice)}
                </p>
                <p className="truncate text-xs uppercase tracking-wider text-stone-400">
                  Meilleur · {stats.bestAddress}
                </p>
              </div>
            </div>
          </motion.section>
        )}

        {/* List */}
        <section>
          <AnimatePresence mode="wait">
            {loading ? (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <LoadingState />
              </motion.div>
            ) : error ? (
              <motion.div
                key="error"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <ErrorState onRetry={() => void fetchApartments()} />
              </motion.div>
            ) : ranked.length === 0 ? (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <EmptyState />
              </motion.div>
            ) : (
              <motion.div
                key="list"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-4"
              >
                {ranked.map((apt: RankedApartment) => (
                  <ApartmentCard key={apt.id} apt={apt} />
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </section>
      </main>

      <Footer />
    </div>
  );
}
