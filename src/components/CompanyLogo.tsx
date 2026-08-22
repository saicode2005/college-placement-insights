import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

interface CompanyLogoProps {
  name: string;
  websiteUrl?: string | undefined;
  logoUrl?: string | undefined;
  size?: number;
  className?: string;
}


function domainFrom(url?: string) {
  if (!url) return "";
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

export function CompanyLogo({
  name,
  websiteUrl,
  logoUrl,
  size = 44,
  className,
}: CompanyLogoProps) {
  const key = import.meta.env["VITE_LOGO_DEV_PUBLISHABLE_KEY"] as string | undefined;
  const domain = domainFrom(websiteUrl);
  const sources = [
    key && domain ? `https://img.logo.dev/${domain}?token=${key}&size=128` : "",
    logoUrl ?? "",
  ].filter(Boolean);

  const [idx, setIdx] = useState(0);
  useEffect(() => setIdx(0), [websiteUrl, logoUrl]);

  const src = sources[idx];

  return (
    <div
      className={cn(
        "flex shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-card",
        className,
      )}
      style={{ width: size, height: size }}
    >
      {src ? (
        <img
          src={src}
          alt={`${name} logo`}
          loading="lazy"
          className="h-full w-full object-contain p-1.5"
          onError={() => setIdx((i) => i + 1)}
        />
      ) : (
        <span className="font-heading text-base font-semibold text-muted-foreground">
          {name.charAt(0).toUpperCase()}
        </span>
      )}
    </div>
  );
}
