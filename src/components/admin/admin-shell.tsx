"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";

const nav = [
  { href: "/admin/dashboard", label: "Ringkasan", icon: "M3 12h7V3H3zm11 9h7v-7h-7zm0-18v7h7V3zM3 21h7v-7H3z" },
  { href: "/admin/posts", label: "Tulisan", icon: "M4 5h16M4 10h16M4 15h10M4 20h7" },
  { href: "/admin/media", label: "Media", icon: "M3 5h18v14H3zm3 9l3-3 3 3 3-4 4 5" },
  { href: "/admin/categories", label: "Kategori", icon: "M4 6h16M4 12h16M4 18h10" },
];

export default function AdminShell({
  children,
  userName,
  userEmail,
}: {
  children: React.ReactNode;
  userName: string;
  userEmail: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/admin/login");
    router.refresh();
  }

  const NavLinks = (
    <nav className="flex flex-col gap-1">
      {nav.map((item) => {
        const active = pathname === item.href || pathname.startsWith(item.href + "/");
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setOpen(false)}
            className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
              active
                ? "bg-brand-600 text-white"
                : "text-slate-300 hover:bg-slate-800 hover:text-white"
            }`}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d={item.icon} strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {item.label}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-slate-100 lg:flex">
      {/* Mobile top bar */}
      <div className="flex items-center justify-between border-b border-slate-200 bg-slate-900 px-4 py-3 lg:hidden">
        <Link href="/admin/dashboard" className="flex items-center gap-2 font-bold text-white">
          <span className="grid h-7 w-7 place-items-center rounded bg-brand-600 text-xs">W</span>
          CMS
        </Link>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label="Buka menu admin"
          aria-expanded={open}
          className="grid h-9 w-9 place-items-center rounded-lg border border-slate-700 text-slate-200"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            {open ? (
              <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
            ) : (
              <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
            )}
          </svg>
        </button>
      </div>

      {open && (
        <div className="border-b border-slate-800 bg-slate-900 px-3 py-3 lg:hidden">{NavLinks}</div>
      )}

      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col justify-between bg-slate-900 p-4 lg:flex">
        <div>
          <Link
            href="/admin/dashboard"
            className="mb-6 flex items-center gap-2 px-2 text-lg font-bold text-white"
          >
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-600 text-sm">
              W
            </span>
            Web22cen CMS
          </Link>
          {NavLinks}
        </div>

        <div className="space-y-3 border-t border-slate-800 pt-4">
          <div className="px-2">
            <p className="truncate text-sm font-semibold text-white">{userName}</p>
            <p className="truncate text-xs text-slate-400">{userEmail}</p>
          </div>
          <Link
            href="/"
            target="_blank"
            className="block rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-slate-800 hover:text-white"
          >
            Lihat situs ↗
          </Link>
          <button
            type="button"
            onClick={logout}
            className="w-full rounded-lg border border-slate-700 px-3 py-2 text-left text-sm text-slate-300 hover:bg-slate-800 hover:text-white"
          >
            Keluar
          </button>
        </div>
      </aside>

      <main className="flex-1 p-4 sm:p-6 lg:p-8">
        <div className="mx-auto max-w-6xl">{children}</div>
        <div className="mx-auto mt-10 flex max-w-6xl items-center justify-between gap-3 border-t border-slate-200 pt-4 text-sm text-slate-500 lg:hidden">
          <span className="truncate">{userEmail}</span>
          <button type="button" onClick={logout} className="btn-ghost">
            Keluar
          </button>
        </div>
      </main>
    </div>
  );
}
