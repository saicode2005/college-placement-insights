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
  "Super Dream": { color: "#E9C46A", bg: "#E9C46A1f" },
  Dream: { color: "#8AB4F8", bg: "#8AB4F81f" },
  Standard: { color: "#4ADE80", bg: "#4ADE801f" },
  Regular: { color: "#F0A93B", bg: "#F0A93B1f" },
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
  index = 0,
}: {
  company: CompanySummary;
  onSelect: (company: CompanySummary) => void;
  index?: number;
}) {
  const style = CATEGORY_STYLES[company.companyType] ?? CATEGORY_STYLES["Regular"]!;
  const negative = company.yoyGrowthRate.trim().startsWith("-");
  const Trend = negative ? TrendingDown : TrendingUp;

  return (
    <button
      type="button"
      onClick={() => onSelect(company)}
      style={{ animationDelay: `${Math.min(index, 11) * 55}ms` }}
      className="animate-rise group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card p-5 text-left shadow-card card-sheen transition-all duration-300 hover:-translate-y-1.5 hover:border-gold/40 hover:shadow-card-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
            negative ? "text-destructive" : "text-[#4ADE80]",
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
      <header className="relative isolate overflow-hidden border-b border-border bg-hero">
        <div aria-hidden className="pointer-events-none absolute inset-0 grid-fade" />
        <div className="relative mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-20">
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card/80 px-3 py-1 text-[11px] font-semibold tracking-widest text-muted-foreground backdrop-blur">
            <span className="h-1.5 w-1.5 rounded-full bg-gold animate-glow" />
            {COLLEGE_SHORT} · INTELLIGENCE PLATFORM
          </span>
          <h1 className="mt-5 max-w-3xl font-heading text-3xl font-bold leading-[1.1] tracking-tight text-foreground sm:text-5xl">
            {COLLEGE_NAME}{" "}
            <span className="text-gradient-gold">
              Companies Research &amp; Placement Analytics
            </span>{" "}
            Portal
          </h1>
          <p className="mt-3 max-w-xl text-sm text-muted-foreground sm:text-base">
            Your strategic edge for campus placements — deep company intelligence and
            level-by-level skill roadmaps in one place.
          </p>

          <div className="group relative mt-8 max-w-xl">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search companies, industries or locations"
              aria-label="Search companies"
              className="h-12 w-full rounded-xl border border-border bg-card/90 pl-11 pr-10 text-sm shadow-card outline-none backdrop-blur transition focus:border-gold/70 focus:ring-4 focus:ring-gold/20"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground transition hover:bg-secondary"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <dl className="mt-8 flex flex-wrap gap-3">
            {[
              { label: "Companies tracked", value: String(companies.length) },
              { label: "Intelligence sections", value: "22" },
              { label: "Skill levels per topic", value: "10" },
            ].map((s) => (
              <div
                key={s.label}
                className="rounded-xl border border-border bg-card/80 px-4 py-2.5 backdrop-blur"
              >
                <dt className="text-[11px] uppercase tracking-wider text-muted-foreground">
                  {s.label}
                </dt>
                <dd className="font-heading text-lg font-bold text-foreground">{s.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="sticky top-0 z-10 -mx-4 flex flex-wrap items-center gap-2 border-b border-border/60 bg-background/85 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6">
          {FILTERS.map((f) => {
            const active = filter === f;
            const style = CATEGORY_STYLES[f];
            return (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={cn(
                  "glow-btn rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all duration-200",
                  active
                    ? "border-transparent shadow-glow"
                    : "border-border bg-card text-muted-foreground hover:-translate-y-0.5 hover:border-gold/40",
                )}
                style={
                  active
                    ? {
                        color: "#0b1020",
                        backgroundColor: style ? style.color : "#E9C46A",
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
          <span className="ml-auto hidden text-xs text-muted-foreground sm:block">
            {filtered.length} result{filtered.length === 1 ? "" : "s"}
          </span>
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
              className="mt-4 glow-btn bg-gradient-gold text-[#0b1020] hover:opacity-95"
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
            {filtered.map((company, i) => (
              <CompanyCard
                key={company.companyId}
                company={company}
                index={i}
                onSelect={handleSelect}
              />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
