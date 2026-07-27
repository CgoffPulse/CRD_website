import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { verifyAuth } from "@/app/admin/actions/residentialListings";
import { loadCmsChangelog } from "@/lib/cms-changelog";

export const metadata: Metadata = {
  title: "CMS Changelog | CRD Admin",
  description: "Private operator history for the CRD property CMS",
  robots: {
    follow: false,
    index: false,
  },
};

export default function AdminChangelogPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#f2f0eb] px-5 text-[#181816]">
          <p className="text-xs uppercase tracking-[0.28em]">
            Loading operator archive
          </p>
        </main>
      }
    >
      <AuthenticatedChangelog />
    </Suspense>
  );
}

async function AuthenticatedChangelog() {
  if (!(await verifyAuth())) {
    redirect("/admin/residential");
  }

  const changelog = await loadCmsChangelog();

  return (
    <main className="min-h-screen bg-[#f2f0eb] text-[#181816]">
      <div className="mx-auto max-w-7xl px-5 py-8 md:px-10 md:py-14">
        <header className="grid gap-8 border-[#181816] border-y py-8 md:grid-cols-[1fr_auto] md:items-end">
          <div>
            <p className="text-[#786c57] text-[0.7rem] uppercase tracking-[0.34em]">
              CRD operator archive
            </p>
            <h1 className="mt-4 font-light text-5xl tracking-[-0.045em] md:text-7xl">
              {changelog.title}
            </h1>
            <p className="mt-5 max-w-2xl text-[#5f5b53] leading-7">
              A private record of the listing controls, publishing workflows,
              and operational changes behind the CRD property experience.
            </p>
          </div>
          <nav
            aria-label="Property CMS sections"
            className="flex flex-wrap gap-x-5 gap-y-2 text-sm"
          >
            <AdminLink href="/admin/residential">Residential</AdminLink>
            <AdminLink href="/admin/commercial">Commercial</AdminLink>
          </nav>
        </header>

        <ol className="mt-10 grid gap-px overflow-hidden border border-[#cbc5ba] bg-[#cbc5ba]">
          {changelog.entries.map((entry, index) => (
            <li
              className="grid bg-[#f8f7f3] md:grid-cols-[11rem_1fr]"
              key={entry.id}
            >
              <div className="flex items-center justify-between border-[#d8d3c9] border-b px-6 py-5 md:block md:border-r md:border-b-0 md:py-8">
                <span className="font-light text-3xl text-[#a49b8d] tabular-nums">
                  {(index + 1).toString().padStart(2, "0")}
                </span>
                <div className="text-right md:mt-8 md:text-left">
                  <time
                    className="block font-medium text-xs uppercase tracking-[0.16em]"
                    dateTime={entry.date}
                  >
                    {formatDate(entry.date)}
                  </time>
                  {entry.version ? (
                    <span className="mt-2 block text-[#786c57] text-xs">
                      v{entry.version}
                    </span>
                  ) : null}
                </div>
              </div>
              <article className="px-6 py-7 md:px-10 md:py-8">
                <h2 className="font-medium text-2xl tracking-tight md:text-3xl">
                  {entry.title}
                </h2>
                <p className="mt-3 max-w-3xl text-[#625e57] leading-7">
                  {entry.summary}
                </p>
                <ul className="mt-6 grid gap-3 text-sm leading-6 md:grid-cols-2 md:gap-x-10">
                  {entry.changes.map((change) => (
                    <li className="flex gap-3" key={change}>
                      <span
                        aria-hidden="true"
                        className="mt-2.5 h-px w-4 shrink-0 bg-[#9a7d4f]"
                      />
                      <span>{change}</span>
                    </li>
                  ))}
                </ul>
              </article>
            </li>
          ))}
        </ol>
      </div>
    </main>
  );
}

function AdminLink({ children, href }: { children: string; href: string }) {
  return (
    <Link
      className="border-[#181816] border-b pb-1 transition-colors hover:border-[#9a7d4f] hover:text-[#786c57] focus-visible:outline-2 focus-visible:outline-[#9a7d4f] focus-visible:outline-offset-4"
      href={href}
    >
      {children}
    </Link>
  );
}

function formatDate(date: string): string {
  return new Intl.DateTimeFormat("en-US", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
    year: "numeric",
  }).format(new Date(`${date}T00:00:00Z`));
}
