import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { memo, useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  MapPin,
  Search,
  TrendingDown,
  TrendingUp,
  Users,
  X,
} from "lucide-react";
import { SEED_COMPANIES } from "@/data/seedCompanies";
import { normalizeCompanySummary, type CompanySummary } from "@/lib/companyData";
import { CompanyLogo } from "@/components/CompanyLogo";
import { useCompany } from "@/context/CompanyContext";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const COLLEGE_NAME = "Sri Venkateswara College of Engineering";
const COLLEGE_SHORT = "SVCE";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      {
        title: "SVCE Companies Research & Placement Analytics Portal",
      },
      {
        name: "description",
        content:
          "Browse recruiting companies, explore 22 intelligence sections and skill roadmaps — your strategic edge for campus placements at SVCE.",
      },
      {
        property: "og:title",
        content: "SVCE Companies Research & Placement Analytics Portal",
      },
      {
        property: "og:description",
        content:
          "Browse recruiting companies, explore 22 intelligence sections and skill roadmaps for SVCE campus placements.",
      },
    ],
  }),
  component: Index,
});

const CATEGORY_STYLES: Record<string, { color: string; bg: string }> = {
  "Super Dream": { color: "#7c3aed", bg: "#7c3aed14" },
  Dream: { color: "#2563eb", bg: "#2563eb14" },
  Standard: { color: "#16a34a", bg: "#16a34a14" },
  Regular: { color: "#d97706", bg: "#d9770614" },
};

const FILTERS = ["All", "Super Dream", "Dream", "Standard", "Regular"] as const;

const NA_VALUES = new Set(["", "na", "n/a", "none", "-", "null", "undefined"]);

function Value({ text }: { text: string }) {
  if (NA_VALUES.has((text ?? "").toLowerCase().trim())) {
    return <span className="italic text-muted-foreground">not publicly available</span>;
  }
  return <span>{text}</span>;
}

const CompanyCard = memo(function CompanyCard({
  company,
  onSelect,
}: {
  company: CompanySummary;
  onSelect: (company: CompanySummary) => void;
}) {
  const style = CATEGORY_STYLES[company.companyType] ?? CATEGORY_STYLES["Regular"]!;
  const negative = company.yoyGrowthRate.trim().startsWith("-");
  const Trend = negative ? TrendingDown : TrendingUp;

  return (
    <button
      type="button"
      onClick={() => onSelect(company)}
      className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card p-5 text-left shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-transparent hover:shadow-card-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <span
        aria-hidden
        className="absolute inset-x-0 top-0 h-1 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{ backgroundColor: style.color }}
      />
      <div className="flex items-start justify-between gap-3">
        <CompanyLogo
          name={company.name}
          websiteUrl={company.websiteUrl}
          logoUrl={company.logoUrl}
          size={48}
          className="rounded-xl shadow-sm transition-transform duration-300 group-hover:scale-105"
        />
        <span
          className="rounded-full px-2.5 py-1 text-[11px] font-semibold tracking-wide"
          style={{ color: style.color, backgroundColor: style.bg }}
        >
          {company.companyType}
        </span>
      </div>

      <h3 className="mt-4 font-heading text-base font-semibold leading-tight text-foreground">
        {company.name}
      </h3>
      <p className="text-xs text-muted-foreground">{company.shortName}</p>

      <div className="mt-4 space-y-2 border-t border-border/70 pt-3 text-xs text-muted-foreground">
        <p className="flex items-center gap-2">
          <MapPin className="h-3.5 w-3.5 shrink-0 opacity-70" />
          <Value text={company.headquarters} />
        </p>
        <p className="flex items-center gap-2">
          <Users className="h-3.5 w-3.5 shrink-0 opacity-70" />
          <Value text={company.employeeSize} />
        </p>
        <p
          className={cn(
            "flex items-center gap-2 font-medium",
            negative ? "text-destructive" : "text-[#16a34a]",
          )}
        >
          <Trend className="h-3.5 w-3.5 shrink-0" />
          <Value text={company.yoyGrowthRate} />
          <span className="font-normal text-muted-foreground">YoY growth</span>
        </p>
      </div>

      <div className="mt-4 flex items-center justify-between text-xs font-semibold text-muted-foreground transition-colors group-hover:text-foreground">
        <span>View intelligence</span>
        <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
      </div>
    </button>
  );
});

function Index() {
  const navigate = useNavigate();
  const { selectCompany } = useCompany();
  const [query, setQuery] = useState("");
  const [debounced, setDebounced] = useState("");
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(query), 200);
    return () => clearTimeout(t);
  }, [query]);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 350);
    return () => clearTimeout(t);
  }, []);

  const companies = useMemo(
    () => SEED_COMPANIES.map((c) => normalizeCompanySummary(c.short_json, c.company_id)),
    [],
  );

  const counts = useMemo(() => {
    const map: Record<string, number> = { All: companies.length };
    for (const f of FILTERS.slice(1)) {
      map[f] = companies.filter((c) => c.companyType === f).length;
    }
    return map;
  }, [companies]);

  const filtered = useMemo(() => {
    const q = debounced.trim().toLowerCase();
    return companies.filter((c) => {
      const matchesFilter = filter === "All" || c.companyType === filter;
      const matchesQuery =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.shortName.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        c.headquarters.toLowerCase().includes(q);
      return matchesFilter && matchesQuery;
    });
  }, [companies, debounced, filter]);

  const handleSelect = (company: CompanySummary) => {
    selectCompany({
      companyId: company.companyId,
      companyName: company.name,
      logoUrl: company.logoUrl,
    });
    navigate({ to: "/company/intelligence" });
  };

  return (
    <main className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
          <span className="inline-flex items-center rounded-full border border-border bg-secondary px-3 py-1 text-[11px] font-semibold tracking-widest text-muted-foreground">
            {COLLEGE_SHORT} · INTELLIGENCE PLATFORM
          </span>
          <h1 className="mt-4 font-heading text-2xl font-bold leading-tight text-foreground sm:text-4xl">
            {COLLEGE_NAME} Companies Research &amp; Placement Analytics Portal
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Your strategic edge for campus placements
          </p>

          <div className="relative mt-6 max-w-xl">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search companies, industries or locations"
              aria-label="Search companies"
              className="h-11 w-full rounded-lg border border-border bg-card pl-9 pr-9 text-sm outline-none transition focus:border-[#2563eb] focus:ring-2 focus:ring-[#2563eb]/20"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground hover:bg-secondary"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((f) => {
            const active = filter === f;
            const style = CATEGORY_STYLES[f];
            return (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={cn(
                  "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition",
                  active ? "border-transparent" : "border-border bg-card text-muted-foreground",
                )}
                style={
                  active
                    ? {
                        color: style ? "#ffffff" : "#ffffff",
                        backgroundColor: style ? style.color : "#0f172a",
                      }
                    : style
                      ? { color: style.color }
                      : undefined
                }
              >
                {f} ({counts[f] ?? 0})
              </button>
            );
          })}
        </div>

        {loading ? (
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className="h-52 w-full rounded-xl" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="mt-10 rounded-xl border border-border bg-card p-10 text-center">
            <h2 className="font-heading text-lg font-semibold">No companies found</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Try a different search term or category.
            </p>
            <Button
              className="mt-4"
              onClick={() => {
                setQuery("");
                setFilter("All");
              }}
            >
              Reset filters
            </Button>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {filtered.map((company) => (
              <CompanyCard
                key={company.companyId}
                company={company}
                onSelect={handleSelect}
              />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
