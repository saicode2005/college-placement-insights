// Pure normalizers. Inputs are the raw JSON shapes (short_json / full_json /
// skill_levels) so Phase 2 can pipe database rows in untouched.

export interface CompanySummary {
  companyId: number;
  name: string;
  shortName: string;
  logoUrl: string;
  category: string;
  companyType: string;
  incorporationYear: string;
  employeeSize: string;
  headquarters: string;
  operatingCountries: string;
  officeLocations: string;
  yoyGrowthRate: string;
  websiteUrl: string;
}

export type CompanyProfile = Record<string, string> & {
  name: string;
  short_name: string;
};

export interface DashboardSkill {
  id: number;
  name: string;
  score: number;
  proficiency: string;
  difficulty: "EXPERT" | "ADVANCED" | "PRO" | "BEGINNER";
}

const NULLISH = new Set(["", "na", "n/a", "none", "-", "null", "undefined"]);

export function asString(value: unknown): string {
  if (value === null || value === undefined) return "";
  if (typeof value === "number") return String(value);
  if (typeof value === "string") return value.trim();
  return String(value);
}

export function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

export function isNullish(value: unknown): boolean {
  return NULLISH.has(asString(value).toLowerCase());
}

export function splitItems(value: unknown): string[] {
  const raw = asString(value);
  if (!raw) return [];
  return raw
    .split(/\r?\n|;|•|·|(?<=[a-z0-9)])\.\s+/gi)
    .map((s) => s.trim().replace(/^[-–—]\s*/, ""))
    .filter((s) => s.length > 0);
}

export function titleCaseFromCode(code: string): string {
  return asString(code)
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export function scoreToDifficulty(score: number): DashboardSkill["difficulty"] {
  if (score >= 8) return "EXPERT";
  if (score >= 6) return "ADVANCED";
  if (score >= 4) return "PRO";
  return "BEGINNER";
}

export function normalizeCompanySummary(
  short_json: unknown,
  companyId = 0,
): CompanySummary {
  const s = asRecord(short_json);
  return {
    companyId: Number(s["company_id"] ?? companyId) || companyId,
    name: asString(s["name"]),
    shortName: asString(s["short_name"]),
    logoUrl: asString(s["logo_url"]),
    category: asString(s["category"]),
    companyType: asString(s["company_type"]),
    incorporationYear: asString(s["incorporation_year"]),
    employeeSize: asString(s["employee_size"]),
    headquarters: asString(s["headquarters_address"]),
    operatingCountries: asString(s["operating_countries"]),
    officeLocations: asString(s["office_locations"]),
    yoyGrowthRate: asString(s["yoy_growth_rate"]),
    websiteUrl: asString(s["website_url"]),
  };
}

export function normalizeCompanyProfile(
  full_json: unknown,
  short_json?: unknown,
): CompanyProfile {
  const merged = { ...asRecord(short_json), ...asRecord(full_json) };
  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(merged)) {
    out[key] = asString(value);
  }
  return out as CompanyProfile;
}

export function normalizeDashboardSkills(skillLevels: unknown): DashboardSkill[] {
  const rows = Array.isArray(skillLevels) ? skillLevels : [];
  return rows
    .map((row, idx) => {
      const r = asRecord(row);
      const score = Number(r["required_level"] ?? 0) || 0;
      return {
        id: Number(r["skill_set_id"] ?? idx + 1),
        name: asString(r["skill_set_name"]),
        score,
        proficiency:
          asString(r["required_proficiency"]) ||
          titleCaseFromCode(scoreToDifficulty(score)),
        difficulty: scoreToDifficulty(score),
      };
    })
    .filter((s) => s.name.length > 0)
    .sort((a, b) => b.score - a.score);
}

export type BloomLevel = "CU" | "AP" | "AS" | "EV" | "CR";

export function proficiencyToBloom(level: number): BloomLevel {
  if (level <= 2) return "CU";
  if (level <= 4) return "AP";
  if (level <= 6) return "AS";
  if (level <= 8) return "EV";
  return "CR";
}

export function scoreToCriticality(score: number): "Critical" | "Important" | "Baseline" {
  if (score >= 7) return "Critical";
  if (score >= 5) return "Important";
  return "Baseline";
}
