"use client";

import { AnimatePresence, motion } from "motion/react";
import {
  ExternalLink,
  FolderOpen,
  LayoutDashboard,
  LogOut,
  Menu,
  PenLine,
  ScrollText,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useState } from "react";
import { Logo } from "@/components/ui/logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { logout } from "@/lib/actions/auth";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/stories", label: "Stories", icon: ScrollText, exact: false },
  { href: "/admin/stories/new", label: "Write a story", icon: PenLine, exact: true },
  { href: "/admin/categories", label: "Categories", icon: FolderOpen, exact: true },
];

function isActive(pathname: string, item: (typeof NAV)[number]) {
  if (item.exact) return pathname === item.href;
  // "Stories" owns the list and the editor, but not the "new" page.
  return pathname.startsWith(item.href) && pathname !== "/admin/stories/new";
}

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <Suspense fallback={<NavLinksView pathname="" onNavigate={onNavigate} />}>
      <PathAwareNavLinks onNavigate={onNavigate} />
    </Suspense>
  );
}

function PathAwareNavLinks({ onNavigate }: { onNavigate?: () => void }) {
  return <NavLinksView pathname={usePathname()} onNavigate={onNavigate} />;
}

function NavLinksView({ pathname, onNavigate }: { pathname: string; onNavigate?: () => void }) {
  return (
    <nav className="space-y-1" aria-label="Admin">
      {NAV.map((item) => {
        const active = isActive(pathname, item);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              "relative flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors duration-300",
              active ? "text-ink" : "text-muted hover:text-ink",
            )}
          >
            {active && (
              <motion.span
                layoutId="admin-nav"
                className="absolute inset-0 -z-10 rounded-xl border border-line bg-surface"
                transition={{ type: "spring", stiffness: 480, damping: 38 }}
              />
            )}
            <item.icon className={cn("size-[18px] transition-colors", active && "text-accent")} />
            {item.label}
            {active && (
              <motion.span layoutId="admin-nav-dot" className="ml-auto size-1.5 rounded-full bg-accent" />
            )}
          </Link>
        );
      })}
    </nav>
  );
}

function Footer() {
  return (
    <div className="space-y-1 border-t border-line pt-4">
      <a
        href="/"
        target="_blank"
        rel="noreferrer"
        className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm text-muted transition-colors hover:bg-surface hover:text-ink"
      >
        <ExternalLink className="size-[18px]" /> View site
      </a>
      <div className="flex items-center justify-between gap-2 px-1">
        <form action={logout}>
          <button
            type="submit"
            className="flex items-center gap-3 rounded-xl px-2.5 py-2.5 text-sm text-muted transition-colors hover:text-danger"
          >
            <LogOut className="size-[18px]" /> Sign out
          </button>
        </form>
        <ThemeToggle />
      </div>
    </div>
  );
}

export function AdminSidebar() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <aside className="sticky top-0 hidden h-svh w-[264px] shrink-0 flex-col border-r border-line bg-elevated/50 px-4 py-6 lg:flex">
        <Link href="/admin" className="mb-10 px-2">
          <Logo />
          <span className="mt-2 block pl-[42px] text-[0.65rem] font-semibold tracking-[0.25em] text-muted uppercase">
            Writers’ desk
          </span>
        </Link>
        <div className="flex-1">
          <NavLinks />
        </div>
        <Footer />
      </aside>

      {/* Mobile top bar */}
      <div className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-line bg-bg/80 px-4 backdrop-blur-xl lg:hidden">
        <Link href="/admin">
          <Logo />
        </Link>
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open menu"
          className="grid size-10 place-items-center rounded-xl text-ink hover:bg-surface"
        >
          <Menu className="size-5" />
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
            />
            <motion.aside
              className="fixed inset-y-0 left-0 z-50 flex w-[284px] flex-col bg-elevated px-4 py-6 shadow-2xl lg:hidden"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 380, damping: 38 }}
            >
              <div className="mb-10 flex items-center justify-between px-2">
                <Logo />
                <button type="button" onClick={() => setOpen(false)} aria-label="Close menu" className="grid size-9 place-items-center rounded-xl hover:bg-surface">
                  <X className="size-5" />
                </button>
              </div>
              <div className="flex-1">
                <NavLinks onNavigate={() => setOpen(false)} />
              </div>
              <Footer />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
