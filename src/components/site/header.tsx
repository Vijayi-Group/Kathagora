"use client";

import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { Menu, Search, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { Logo } from "@/components/ui/logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import type { CategoryRef } from "@/lib/types";
import { cn } from "@/lib/utils";

type NavItem = { href: string; label: string };

/**
 * The current path is request data, so the path-aware header streams in behind
 * Suspense while an identical, path-agnostic header ships in the static shell.
 */
export function SiteHeader({ categories }: { categories: CategoryRef[] }) {
  return (
    <Suspense fallback={<HeaderView categories={categories} pathname="" />}>
      <PathAwareHeader categories={categories} />
    </Suspense>
  );
}

function PathAwareHeader({ categories }: { categories: CategoryRef[] }) {
  return <HeaderView categories={categories} pathname={usePathname()} />;
}

function HeaderView({ categories, pathname }: { categories: CategoryRef[]; pathname: string }) {
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);

  const nav: NavItem[] = [
    { href: "/stories", label: "All stories" },
    ...categories.slice(0, 4).map((c) => ({ href: `/category/${c.slug}`, label: c.name })),
    { href: "/about", label: "About" },
  ];

  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(y > 24);
    setHidden(y > 320 && y > prev && !open);
  });

  // Close the mobile menu after navigating.
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  const isActive = (href: string) =>
    Boolean(pathname) && (href === "/stories" ? pathname === "/stories" : pathname.startsWith(href));

  return (
    <>
      <motion.header
        initial={{ y: -90, opacity: 0 }}
        animate={{ y: hidden ? -90 : 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="fixed inset-x-0 top-0 z-50"
      >
        <div
          className={cn(
            "transition-all duration-500 ease-out-expo",
            scrolled || open
              ? "border-b border-line bg-bg/75 backdrop-blur-xl backdrop-saturate-150"
              : "border-b border-transparent",
          )}
        >
          <div className="container-page flex h-[72px] items-center justify-between gap-6">
            <Link href="/" aria-label="Kathagora home" className="group">
              <Logo className="transition-transform duration-500 ease-out-expo group-hover:scale-[1.03]" />
            </Link>

            <nav
              className="hidden items-center lg:flex"
              onMouseLeave={() => setHovered(null)}
              aria-label="Main"
            >
              {nav.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onMouseEnter={() => setHovered(item.href)}
                  className={cn(
                    "relative px-4 py-2 text-[0.86rem] font-medium transition-colors duration-300",
                    isActive(item.href) ? "text-ink" : "text-muted hover:text-ink",
                  )}
                >
                  {hovered === item.href && (
                    <motion.span
                      layoutId="nav-hover"
                      className="absolute inset-0 -z-10 rounded-full bg-surface"
                      transition={{ type: "spring", stiffness: 450, damping: 36 }}
                    />
                  )}
                  {item.label}
                  {isActive(item.href) && (
                    <motion.span
                      layoutId="nav-active"
                      className="absolute inset-x-4 -bottom-px h-px bg-accent"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    />
                  )}
                </Link>
              ))}
            </nav>

            <div className="flex items-center gap-1">
              <Link
                href="/stories"
                aria-label="Search stories"
                className="grid size-9 place-items-center rounded-full text-ink-soft transition-colors hover:bg-surface hover:text-ink"
              >
                <Search className="size-[17px]" />
              </Link>
              <ThemeToggle />
              <button
                type="button"
                className="grid size-9 place-items-center rounded-full text-ink lg:hidden"
                aria-label={open ? "Close menu" : "Open menu"}
                aria-expanded={open}
                onClick={() => setOpen((v) => !v)}
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={open ? "x" : "menu"}
                    initial={{ rotate: -90, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={{ rotate: 90, opacity: 0 }}
                    transition={{ duration: 0.25 }}
                  >
                    {open ? <X className="size-5" /> : <Menu className="size-5" />}
                  </motion.span>
                </AnimatePresence>
              </button>
            </div>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-40 bg-bg/95 backdrop-blur-2xl lg:hidden"
            initial={{ clipPath: "circle(0% at calc(100% - 2.5rem) 2.25rem)" }}
            animate={{ clipPath: "circle(150% at calc(100% - 2.5rem) 2.25rem)" }}
            exit={{ clipPath: "circle(0% at calc(100% - 2.5rem) 2.25rem)" }}
            transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
          >
            <nav className="container-page flex h-full flex-col justify-center gap-2 pb-16" aria-label="Mobile">
              {[{ href: "/", label: "Home" }, ...nav].map((item, i) => (
                <motion.div
                  key={item.href}
                  initial={{ y: 40, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: 20, opacity: 0 }}
                  transition={{ delay: 0.15 + i * 0.05, duration: 0.6 }}
                >
                  <Link
                    href={item.href}
                    className={cn(
                      "block py-1 font-display text-[2.6rem] leading-tight tracking-tight transition-colors",
                      (item.href === "/" ? pathname === "/" : isActive(item.href))
                        ? "text-accent italic"
                        : "text-ink hover:text-accent",
                    )}
                  >
                    {item.label}
                  </Link>
                </motion.div>
              ))}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
