import { site } from "@shared/constants/site";

export function SiteFooter() {
  return (
    <footer className="border-t print:hidden">
      <div className="mx-auto flex max-w-7xl flex-wrap justify-between gap-x-6 gap-y-2 px-4 py-6 text-sm text-muted-foreground sm:px-6">
        <div className="space-y-1">
          <p className="font-medium text-foreground">
            © 2026 {site.owner.name}, Student ID: {site.owner.studentId}, All
            rights reserved
          </p>
          <p>A score is an estimate. It does not prove who wrote a text.</p>
        </div>
        <a
          href={site.repo}
          className="underline underline-offset-4 hover:text-foreground"
        >
          Source on GitHub
        </a>
      </div>
    </footer>
  );
}
