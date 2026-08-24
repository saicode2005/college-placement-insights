import { createFileRoute } from "@tanstack/react-router";
import { memo, useEffect, useMemo, useRef, useState } from "react";
import { ExternalLink, Linkedin } from "lucide-react";
import { useCompany } from "@/context/CompanyContext";
import { CompanyLogo } from "@/components/CompanyLogo";
import {
  buildIntelligenceSections,
  type IntelligenceField,
  type IntelligenceSection,
} from "@/data/intelligenceData";
import { isNullish, splitItems } from "@/lib/companyData";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/company/intelligence")({
  head: () => ({
    meta: [
      { title: "Company Intelligence | SVCE Placement Intelligence Hub" },
      {
        name: "description",
        content:
          "22 sections of deep company intelligence: financials, culture, technology, risk and more.",
      },
      { property: "og:title", content: "Company Intelligence | SVCE" },
      {
        property: "og:description",
        content: "Deep company research across 22 intelligence sections.",
      },
    ],
  }),
  component: CompanyIntelligence,
});

function NotAvailable() {
  return (
    <span className="inline-flex rounded-full bg-secondary px-2 py-0.5 text-xs text-muted-foreground">
      Not Available
    </span>
  );
}

function renderValue(field: IntelligenceField) {
  const value = field.value;
  if (isNullish(value)) return <NotAvailable />;

  const key = field.key;
  if (key === "marketing_video_url") {
    return (
      <a
        href={value}
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-1 text-gold underline-offset-2 hover:underline"
      >
        Watch video <ExternalLink className="h-3.5 w-3.5" />
      </a>
    );
  }
  if (/^https?:\/\//i.test(value)) {
    return (
      <a
        href={value}
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-1 break-all text-gold underline-offset-2 hover:underline"
      >
        {value.replace(/^https?:\/\//, "")}
        <ExternalLink className="h-3.5 w-3.5 shrink-0" />
      </a>
    );
  }
  if (/rating$/.test(key) && /\d/.test(value)) {
    return (
      <span className="inline-flex rounded-full bg-gold/15 px-2 py-0.5 text-xs font-semibold text-gold">
        ★ {value}
      </span>
    );
  }

  const items = value.includes(";") || value.includes(",") ? splitItemsSmart(value) : [];
  if (items.length > 1 && value.length < 400) {
    return (
      <div className="flex flex-wrap gap-1.5">
        {items.map((item) => (
          <span
            key={item}
            className="rounded-full border border-border bg-secondary px-2.5 py-0.5 text-xs text-foreground"
          >
            {item}
          </span>
        ))}
      </div>
    );
  }

  const lines = splitItems(value);
  if (lines.length > 1 && value.length >= 400) {
    return (
      <ul className="list-disc space-y-1 pl-4">
        {lines.map((l) => (
          <li key={l}>{l}</li>
        ))}
      </ul>
    );
  }

  return <p className="leading-relaxed">{value}</p>;
}

function splitItemsSmart(value: string): string[] {
  const parts = value.includes(";") ? value.split(";") : value.split(",");
  return parts.map((p) => p.trim()).filter(Boolean);
}

const FieldRow = memo(function FieldRow({ field }: { field: IntelligenceField }) {
  return (
    <div className="flex flex-col gap-1 border-b border-border py-3 last:border-b-0 sm:flex-row sm:gap-4">
      <div className="text-xs font-medium uppercase tracking-wide text-muted-foreground sm:w-1/3">
        {field.label}
      </div>
      <div className="text-sm text-foreground sm:w-2/3">{renderValue(field)}</div>
    </div>
  );
});

const SectionCard = memo(function SectionCard({
  section,
  innerRef,
}: {
  section: IntelligenceSection;
  innerRef: (el: HTMLElement | null) => void;
}) {
  const Icon = section.icon;
  return (
    <section
      ref={innerRef}
      id={section.id}
      className="scroll-mt-32 rounded-xl border border-border bg-card p-4 shadow-card transition-colors duration-300 hover:border-gold/30 sm:p-5"
    >
      <div className="flex items-center gap-2.5 border-b border-border pb-3">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gold/10 text-gold">
          <Icon className="h-4 w-4" />
        </span>
        <h2 className="font-heading text-base font-semibold">{section.title}</h2>
        <span className="ml-auto rounded-full bg-secondary px-2 py-0.5 text-xs text-muted-foreground">
          {section.fields.length}
        </span>
      </div>
      <div className="mt-1">
        {section.fields.map((field) => (
          <FieldRow key={field.key} field={field} />
        ))}
      </div>
    </section>
  );
});

function CompanyIntelligence() {
  const { profile, summary, selected, hydrated } = useCompany();
  const sections = useMemo(() => buildIntelligenceSections(profile), [profile]);
  const sectionRefs = useRef<(HTMLElement | null)[]>([]);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const isScrollingRef = useRef(false);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      if (isScrollingRef.current) return;
      let current = 0;
      sectionRefs.current.forEach((el, idx) => {
        if (el && el.getBoundingClientRect().top <= 160) current = idx;
      });
      setActive(current);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    tabRefs.current[active]?.scrollIntoView({
      behavior: "smooth",
      inline: "center",
      block: "nearest",
    });
  }, [active]);

  const scrollToSection = (idx: number) => {
    const el = sectionRefs.current[idx];
    if (!el) return;
    isScrollingRef.current = true;
    setActive(idx);
    window.scrollTo({ top: el.offsetTop - 130, behavior: "smooth" });
    window.setTimeout(() => {
      isScrollingRef.current = false;
    }, 700);
  };

  if (!hydrated) return <div className="p-6 text-sm text-muted-foreground">Loading…</div>;
  if (!selected || !profile) return null;

  return (
    <div className="bg-background">
      <div className="sticky top-0 z-20 border-b border-border bg-card">
        <div className="flex items-center gap-3 px-4 py-3">
          <CompanyLogo
            name={profile.name}
            websiteUrl={summary?.websiteUrl}
            logoUrl={summary?.logoUrl}
            size={36}
          />
          <div className="min-w-0">
            <h1 className="truncate font-heading text-sm font-semibold sm:text-base">
              {profile.name}
            </h1>
            <span className="inline-flex rounded-full bg-gold/10 px-2 py-0.5 text-[11px] font-medium text-gold">
              {profile["category"] || "Industry"}
            </span>
          </div>
          <div className="ml-auto flex shrink-0 items-center gap-2">
            {profile["website_url"] && (
              <a
                href={profile["website_url"]}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 glow-btn rounded-lg border border-border px-2.5 py-1.5 text-xs font-medium hover:border-gold/50 hover:text-gold"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Website</span>
              </a>
            )}
            {profile["linkedin_url"] && (
              <a
                href={profile["linkedin_url"]}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 glow-btn rounded-lg border border-border px-2.5 py-1.5 text-xs font-medium hover:border-gold/50 hover:text-gold"
              >
                <Linkedin className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">LinkedIn</span>
              </a>
            )}
          </div>
        </div>

        <div className="flex gap-1 overflow-x-auto border-t border-border px-2 py-2">
          {sections.map((section, idx) => (
            <button
              key={section.id}
              ref={(el) => {
                tabRefs.current[idx] = el;
              }}
              type="button"
              onClick={() => scrollToSection(idx)}
              className={cn(
                "shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition-all duration-200",
                idx === active
                  ? "bg-gold/15 text-gold shadow-glow"
                  : "text-muted-foreground hover:bg-secondary",
              )}
            >
              {section.title}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4 p-4 sm:p-6">
        {sections.map((section, idx) => (
          <SectionCard
            key={section.id}
            section={section}
            innerRef={(el) => {
              sectionRefs.current[idx] = el;
            }}
          />
        ))}
      </div>
    </div>
  );
}
