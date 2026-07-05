"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Building2, Plus, LayoutGrid } from "lucide-react";

type NavItem = {
  href: string;
  label: string;
  icon: typeof Building2;
  match: (pathname: string) => boolean;
};

const NAV_ITEMS: NavItem[] = [
  {
    href: "/",
    label: "Appartements",
    icon: LayoutGrid,
    match: (pathname: string) =>
      pathname === "/" || pathname.startsWith("/apartments/"),
  },
  {
    href: "/apartments/new",
    label: "Nouvelle visite",
    icon: Plus,
    match: (pathname: string) => pathname === "/apartments/new",
  },
];

export function Header() {
  const pathname = usePathname() ?? "/";

  return (
    <header className="sticky top-0 z-50 border-b border-stone-200/70 bg-stone-50/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
        {/* Brand */}
        <Link
          href="/"
          className="group flex items-center gap-2.5 transition-opacity hover:opacity-80"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500 to-amber-700 shadow-sm ring-1 ring-amber-800/20">
            <Building2 className="h-5 w-5 text-stone-50" strokeWidth={2.2} />
          </span>
          <span className="flex flex-col leading-none">
            <span className="text-[15px] font-semibold tracking-tight text-stone-900">
              Apart2Luxe
            </span>
            <span className="mt-0.5 text-[11px] font-medium text-stone-500">
              Colocation &middot; prix/m²
            </span>
          </span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-1 sm:flex">
          {NAV_ITEMS.map((item: NavItem) => {
            const isActive = item.match(pathname);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-stone-900 text-stone-50 shadow-sm"
                    : "text-stone-600 hover:bg-stone-200/60 hover:text-stone-900"
                }`}
              >
                <Icon className="h-4 w-4" strokeWidth={2.1} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Mobile CTA — compact add button */}
        <Link
          href="/apartments/new"
          className="flex items-center gap-1.5 rounded-lg bg-stone-900 px-3 py-2 text-sm font-medium text-stone-50 shadow-sm transition-colors hover:bg-stone-700 sm:hidden"
        >
          <Plus className="h-4 w-4" strokeWidth={2.4} />
          Ajouter
        </Link>

        {/* Desktop CTA */}
        <Link
          href="/apartments/new"
          className="hidden items-center gap-1.5 rounded-lg bg-amber-600 px-3.5 py-2 text-sm font-semibold text-stone-50 shadow-sm ring-1 ring-amber-700/30 transition-all hover:bg-amber-700 hover:shadow sm:flex"
        >
          <Plus className="h-4 w-4" strokeWidth={2.4} />
          Ajouter un appartement
        </Link>
      </div>

      {/* Mobile nav row */}
      <nav className="flex items-center gap-1 border-t border-stone-200/70 px-5 py-2 sm:hidden">
        {NAV_ITEMS.map((item: NavItem) => {
          const isActive = item.match(pathname);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-1 items-center justify-center gap-2 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                isActive
                  ? "bg-stone-900 text-stone-50"
                  : "text-stone-600 hover:bg-stone-200/60"
              }`}
            >
              <Icon className="h-3.5 w-3.5" strokeWidth={2.1} />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
