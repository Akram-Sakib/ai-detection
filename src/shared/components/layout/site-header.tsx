"use client";

import { site } from "@shared/constants/site";
import { cn } from "cn";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { LogoMark } from "./logo";
import { ThemeToggle } from "./theme-toggle";

const links = [
  { href: "/", label: "Check" },
  { href: "/write/", label: "Write" },
  { href: "/examples/", label: "Examples" },
  { href: "/history/", label: "History" },
  { href: "/guide/", label: "Guide" },
];

const bare = (path: string) => path.replace(/\/$/, "");

export function SiteHeader() {
  const pathname = usePathname();
  return (
    <header className="border-b bg-card print:hidden">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-6 px-4 pt-2 sm:h-16 sm:flex-nowrap sm:px-6 sm:pt-0">
        <Link
          href="/"
          className="flex h-11 items-center gap-2.5 rounded-md font-semibold tracking-tight outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <LogoMark className="size-8" />
          <span className="text-lg">{site.name}</span>
        </Link>
        <nav
          aria-label="Main"
          className="order-last flex w-full py-2 min-[400px]:gap-1 sm:order-none sm:w-auto sm:flex-1 sm:py-0"
        >
          {links.map(({ href, label }) => {
            const current = bare(pathname) === bare(href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={current ? "page" : undefined}
                className={cn(
                  "flex h-11 flex-auto items-center justify-center rounded-md px-1 text-sm font-medium text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 min-[400px]:px-2 sm:flex-none sm:px-3 lg:h-9",
                  current && "bg-muted text-foreground",
                )}
              >
                {label}
              </Link>
            );
          })}
        </nav>
        <ThemeToggle />
      </div>
    </header>
  );
}
