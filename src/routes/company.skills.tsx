import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { ChevronDown, Lock } from "lucide-react";
import { useCompany } from "@/context/CompanyContext";
import { CompanyLogo } from "@/components/CompanyLogo";
import { SKILL_TOPICS } from "@/data/skillTopics";
import { proficiencyToBloom, scoreToCriticality, type BloomLevel } from "@/lib/companyData";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/company/skills")({
  head: () => ({
    meta: [
      { title: "Skill Intelligence | SVCE Placement Intelligence Hub" },
      {
        name: "description",
        content:
          "Skill-by-skill readiness targets with Bloom levels and 10-level learning roadmaps for campus placements.",
      },
      { property: "og:title", content: "Skill Intelligence | SVCE" },
      {
        property: "og:description",
        content: "Bloom-mapped skill targets and 10-level roadmaps for placement readiness.",
      },
    ],
  }),
  component: SkillIntelligence,
});

const BLOOM: Record<BloomLevel, { label: string; color: string }> = {
  CU: { label: "Understand", color: "#8AB4F8" },
  AP: { label: "Apply", color: "#4ADE80" },
  AS: { label: "Analyse", color: "#E9C46A" },
  EV: { label: "Evaluate", color: "#F87171" },
  CR: { label: "Create", color: "#C084FC" },
};

const CRITICALITY: Record<string, { color: string; note: string }> = {
  Critical: { color: "#F87171", note: "Must-clear skill — heavily assessed" },
  Important: { color: "#F0A93B", note: "Frequently assessed, strong differentiator" },
  Baseline: { color: "#4ADE80", note: "Foundational awareness expected" },
};

function SkillIntelligence() {
  const { profile, summary, selected, hydrated, skills } = useCompany();
  const [open, setOpen] = useState<number | null>(null);

  if (!hydrated) return <div className="p-6 text-sm text-muted-foreground">Loading…</div>;
  if (!selected || !profile) return null;

  return (
    <div className="bg-background p-4 sm:p-6">
      <header className="flex items-center gap-3 border-b border-border bg-card -mx-4 -mt-4 px-4 py-4 sm:-mx-6 sm:-mt-6 sm:px-6">
        <CompanyLogo
          name={profile.name}
          websiteUrl={summary?.websiteUrl}
          logoUrl={summary?.logoUrl}
          size={36}
        />
        <h1 className="font-heading text-base font-semibold sm:text-lg">
          {profile["short_name"] || profile.name} Skill Intelligence
        </h1>
      </header>

      <section className="mt-6">
        <h2 className="font-heading text-sm font-semibold">Bloom levels</h2>
        <div className="mt-2 grid grid-cols-5 gap-2">
          {(Object.keys(BLOOM) as BloomLevel[]).map((code) => (
            <div
              key={code}
              className="rounded-lg border border-border p-2 text-center"
              style={{ backgroundColor: `${BLOOM[code].color}14` }}
            >
              <div
                className="font-heading text-sm font-bold"
                style={{ color: BLOOM[code].color }}
              >
                {code}
              </div>
              <div className="text-[10px] text-muted-foreground">{BLOOM[code].label}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-5">
        <h2 className="font-heading text-sm font-semibold">Criticality</h2>
        <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
          {Object.entries(CRITICALITY).map(([name, meta]) => (
            <div key={name} className="rounded-lg border border-border bg-card p-3">
              <span
                className="text-xs font-semibold"
                style={{ color: meta.color }}
              >
                {name}
              </span>
              <p className="mt-1 text-xs text-muted-foreground">{meta.note}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-6 space-y-3">
        {skills.map((skill) => {
          const bloom = proficiencyToBloom(skill.score);
          const criticality = scoreToCriticality(skill.score);
          const topics = SKILL_TOPICS[skill.id] ?? [];
          const expanded = open === skill.id;

          return (
            <article key={skill.id} className="rounded-xl border border-border bg-card">
              <button
                type="button"
                onClick={() => setOpen(expanded ? null : skill.id)}
                className="flex w-full items-center gap-3 p-4 text-left"
                aria-expanded={expanded}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-heading text-sm font-semibold">{skill.name}</h3>
                    <span
                      className="rounded-full px-2 py-0.5 text-[10px] font-bold"
                      style={{
                        color: BLOOM[bloom].color,
                        backgroundColor: `${BLOOM[bloom].color}1a`,
                      }}
                    >
                      {bloom}
                    </span>
                    <span className="text-xs text-muted-foreground">{skill.score}/10</span>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${skill.score * 10}%`,
                        backgroundColor: BLOOM[bloom].color,
                      }}
                    />
                  </div>
                  <p
                    className="mt-1.5 text-[11px] font-semibold"
                    style={{ color: CRITICALITY[criticality]!.color }}
                  >
                    {criticality}
                  </p>
                </div>
                <ChevronDown
                  className={cn(
                    "h-4 w-4 shrink-0 text-muted-foreground transition-transform",
                    expanded && "rotate-180",
                  )}
                />
              </button>

              {expanded && (
                <ol className="border-t border-border">
                  {topics.map((topic, i) => {
                    const level = i + 1;
                    const locked = level > skill.score;
                    return (
                      <li
                        key={topic}
                        className={cn(
                          "flex items-center gap-3 border-b border-border px-4 py-2.5 text-xs last:border-b-0",
                          locked && "text-muted-foreground",
                        )}
                      >
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-secondary text-[11px] font-semibold">
                          {level}
                        </span>
                        <span className="flex-1">{topic}</span>
                        {locked && (
                          <span className="flex shrink-0 items-center gap-1 text-[10px]">
                            <Lock className="h-3 w-3" /> Beyond scope
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ol>
              )}
            </article>
          );
        })}
      </section>
    </div>
  );
}
