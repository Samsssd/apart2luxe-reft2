"use client";

import Link from "next/link";
import { Building2, Heart } from "lucide-react";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-24 border-t border-stone-200/70 bg-stone-50/60">
      <div className="mx-auto max-w-6xl px-6 py-12">
        <div className="flex flex-col gap-10 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-stone-900 text-stone-50">
                <Building2 className="h-4.5 w-4.5" strokeWidth={1.75} />
              </span>
              <span className="text-lg font-semibold tracking-tight text-stone-900">
                Apart2Luxe
              </span>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-stone-500">
              L&apos;application pour lister et trier vos visites
              d&apos;appartements en colocation, avec calcul automatique du prix
              au m².
            </p>
          </div>

          <nav className="grid grid-cols-2 gap-x-12 gap-y-3 sm:grid-cols-3">
            <div className="flex flex-col gap-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-400">
                Navigation
              </h3>
              <Link
                href="/"
                className="text-sm text-stone-600 transition-colors hover:text-stone-900"
              >
                Appartements
              </Link>
              <Link
                href="/apartments/new"
                className="text-sm text-stone-600 transition-colors hover:text-stone-900"
              >
                Ajouter une visite
              </Link>
            </div>
            <div className="flex flex-col gap-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-400">
                Ressources
              </h3>
              <span className="text-sm text-stone-600">Prix au m²</span>
              <span className="text-sm text-stone-600">Colocation</span>
            </div>
            <div className="col-span-2 flex flex-col gap-3 sm:col-span-1">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-400">
                À propos
              </h3>
              <span className="text-sm text-stone-600">
                Comparateur de visites
              </span>
              <span className="text-sm text-stone-600">Classement intelligent</span>
            </div>
          </nav>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-stone-200/70 pt-6 sm:flex-row">
          <p className="text-xs text-stone-400">
            © {year} Apart2Luxe. Tous droits réservés.
          </p>
          <p className="flex items-center gap-1.5 text-xs text-stone-400">
            Conçu avec
            <Heart className="h-3.5 w-3.5 fill-rose-500 text-rose-500" />
            pour les colocataires
          </p>
        </div>
      </div>
    </footer>
  );
}
