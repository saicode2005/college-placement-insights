import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { SEED_COMPANIES } from "@/data/seedCompanies";
import {
  normalizeCompanyProfile,
  normalizeCompanySummary,
  normalizeDashboardSkills,
  type CompanyProfile,
  type CompanySummary,
  type DashboardSkill,
} from "@/lib/companyData";

export const STORAGE_KEY = "selected-company";

export interface SelectedCompany {
  companyId: number;
  companyName: string;
  logoUrl: string;
}

interface CompanyContextValue {
  selected: SelectedCompany | null;
  summary: CompanySummary | null;
  profile: CompanyProfile | null;
  skills: DashboardSkill[];
  hydrated: boolean;
  selectCompany: (value: SelectedCompany) => void;
  clearCompany: () => void;
}

const CompanyContext = createContext<CompanyContextValue | null>(null);

function findSeed(companyId: number) {
  return SEED_COMPANIES.find((c) => c.company_id === companyId) ?? null;
}

export function CompanyProvider({ children }: { children: ReactNode }) {
  const [selected, setSelected] = useState<SelectedCompany | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as SelectedCompany;
        if (findSeed(parsed.companyId)) setSelected(parsed);
      }
    } catch {
      /* ignore malformed storage */
    }
    setHydrated(true);
  }, []);

  const selectCompany = useCallback((value: SelectedCompany) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
    } catch {
      /* storage unavailable */
    }
    setSelected(value);
  }, []);

  const clearCompany = useCallback(() => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* storage unavailable */
    }
    setSelected(null);
  }, []);

  const value = useMemo<CompanyContextValue>(() => {
    const seed = selected ? findSeed(selected.companyId) : null;
    return {
      selected,
      hydrated,
      summary: seed ? normalizeCompanySummary(seed.short_json, seed.company_id) : null,
      profile: seed ? normalizeCompanyProfile(seed.full_json, seed.short_json) : null,
      skills: seed ? normalizeDashboardSkills(seed.skill_levels) : [],
      selectCompany,
      clearCompany,
    };
  }, [selected, hydrated, selectCompany, clearCompany]);

  return <CompanyContext.Provider value={value}>{children}</CompanyContext.Provider>;
}

export function useCompany() {
  const ctx = useContext(CompanyContext);
  if (!ctx) throw new Error("useCompany must be used within CompanyProvider");
  return ctx;
}
