"use client";

import { site } from "@shared/constants/site";
import { cn } from "cn";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { LogoMark } from "./logo";
import { ThemeToggle } from "./theme-toggle";

const links = [
  { href: "/", label: "Check" },
  { href: "/examples/", label: "Examples" },
  { href: "/history/", label: "History" },
  { href: "/guide/", label: "Guide" },
];

const bare = (path: string) => path.replace(/\/$/, "");

export function SiteHeader() {
  const pathname = usePathname();
  return (
    <header className="border-b bg-card print:hidden">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-2 px-4 sm:gap-6 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2.5 rounded-md font-semibold tracking-tight outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <LogoMark className="size-8" />
          <span className="hidden text-lg sm:inline">{site.name}</span>
          <span className="sr-only sm:hidden">{site.name}</span>
        </Link>
        <nav aria-label="Main" className="flex flex-1 sm:gap-1">
          {links.map(({ href, label }) => {
            const current = bare(pathname) === bare(href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={current ? "page" : undefined}
                className={cn(
                  "rounded-md px-2 py-2 text-sm font-medium text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 sm:px-3",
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
