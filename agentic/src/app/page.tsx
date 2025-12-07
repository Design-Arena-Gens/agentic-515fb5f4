"use client";

import { useMemo, useState } from "react";

import type { AdsInsights, GeneratedAdVariant } from "@/lib/adSynthesis";
import { buildInsights, craftVariant } from "@/lib/adSynthesis";
import type { FacebookAd } from "@/lib/facebook";

const COUNTRY_OPTIONS = [
  { code: "US", label: "United States" },
  { code: "CA", label: "Canada" },
  { code: "GB", label: "United Kingdom" },
  { code: "AU", label: "Australia" },
  { code: "DE", label: "Germany" },
  { code: "FR", label: "France" },
  { code: "IT", label: "Italy" },
  { code: "ES", label: "Spain" },
  { code: "SG", label: "Singapore" },
  { code: "IN", label: "India" },
];

interface ApiResponse {
  ads: FacebookAd[];
  insights: AdsInsights;
  error?: string;
}

export default function HomePage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [country, setCountry] = useState("US");
  const [ads, setAds] = useState<FacebookAd[]>([]);
  const [insights, setInsights] = useState<AdsInsights | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [limit, setLimit] = useState(15);
  const [generatedVariants, setGeneratedVariants] = useState<
    Record<string, GeneratedAdVariant>
  >({});

  const competitorPages = useMemo(() => {
    const unique = new Map<string, { page_name?: string; count: number }>();
    ads.forEach((ad) => {
      if (!ad.page_id) {
        return;
      }
      const entry = unique.get(ad.page_id);
      if (entry) {
        entry.count += 1;
      } else {
        unique.set(ad.page_id, {
          page_name: ad.page_name,
          count: 1,
        });
      }
    });
    return [...unique.values()].sort((a, b) => b.count - a.count);
  }, [ads]);

  const handleSearch = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);
    setError(null);
    setGeneratedVariants({});

    try {
      const response = await fetch("/api/ads", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          searchTerm,
          country,
          limit,
        }),
      });

      const data = (await response.json()) as ApiResponse;

      if (!response.ok || data.error) {
        throw new Error(
          data.error ??
            "The Facebook Ads Library did not return any data for this query.",
        );
      }

      setAds(data.ads);
      setInsights(data.insights ?? buildInsights(data.ads));
      if (data.ads.length === 0) {
        setError("No ads were found for this query. Try a broader keyword.");
      }
    } catch (cause) {
      console.error("[page] Failed to query ads", cause);
      setAds([]);
      setInsights(null);
      setError(
        cause instanceof Error
          ? cause.message
          : "Unable to query competitor ads right now.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateVariant = (ad: FacebookAd) => {
    if (!insights) {
      return;
    }
    const variant = craftVariant(ad, insights);
    setGeneratedVariants((prev) => ({
      ...prev,
      [ad.id]: variant,
    }));
  };

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900">
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-6 py-12">
        <section className="rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm">
          <header className="flex flex-col gap-4">
            <span className="inline-flex w-fit items-center gap-2 rounded-full bg-zinc-900 px-4 py-1 text-sm font-medium text-white">
              Competitor Ads Intelligence
            </span>
            <h1 className="text-4xl font-semibold tracking-tight">
              Reverse engineer top-performing Facebook ads in minutes.
            </h1>
            <p className="max-w-2xl text-base text-zinc-600">
              Search the Facebook Ads Library, benchmark your competitors, and
              instantly spin up fresh creative angles that mirror their winning
              offers without copying them verbatim.
            </p>
          </header>

          <form
            onSubmit={handleSearch}
            className="mt-8 flex flex-col gap-5 rounded-2xl border border-zinc-200 bg-zinc-50/60 p-6 md:flex-row md:items-end"
          >
            <label className="flex-1 text-sm font-medium text-zinc-700">
              Competitor, product, or keyword
              <input
                required
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="e.g. Nike running shoes"
                className="mt-2 w-full rounded-xl border border-zinc-200 bg-white px-4 py-3 text-base transition focus:border-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-200"
              />
            </label>

            <label className="flex w-full flex-col text-sm font-medium text-zinc-700 md:w-48">
              Country
              <select
                value={country}
                onChange={(event) => setCountry(event.target.value)}
                className="mt-2 w-full rounded-xl border border-zinc-200 bg-white px-4 py-3 text-base transition focus:border-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-200"
              >
                {COUNTRY_OPTIONS.map((option) => (
                  <option key={option.code} value={option.code}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex w-full flex-col text-sm font-medium text-zinc-700 md:w-40">
              Max ads
              <input
                type="number"
                min={1}
                max={50}
                value={limit}
                onChange={(event) => {
                  const parsed = Number(event.target.value);
                  const normalised = Number.isFinite(parsed)
                    ? Math.min(Math.max(parsed, 1), 50)
                    : 15;
                  setLimit(normalised);
                }}
                className="mt-2 w-full rounded-xl border border-zinc-200 bg-white px-4 py-3 text-base transition focus:border-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-200"
              />
            </label>

            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex h-[52px] w-full shrink-0 items-center justify-center rounded-xl bg-zinc-900 px-8 text-base font-semibold text-white shadow-sm transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:bg-zinc-400 md:w-auto"
            >
              {isLoading ? "Searching…" : "Scan competitors"}
            </button>
          </form>

          {error && (
            <p className="mt-4 rounded-xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-600">
              {error}
            </p>
          )}
        </section>

        {insights && ads.length > 0 && (
          <section className="grid gap-6 md:grid-cols-3">
            <div className="col-span-2 flex flex-col gap-4 rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm">
              <h2 className="text-xl font-semibold text-zinc-900">
                Creative playbook
              </h2>
              <ul className="grid gap-3 text-sm text-zinc-700 md:grid-cols-2">
                <li className="rounded-xl border border-zinc-200 bg-zinc-50 p-4">
                  <p className="text-xs uppercase tracking-wide text-zinc-500">
                    Summary
                  </p>
                  <p className="mt-1 leading-relaxed text-zinc-700">
                    {insights.summary}
                  </p>
                </li>
                <li className="rounded-xl border border-zinc-200 bg-zinc-50 p-4">
                  <p className="text-xs uppercase tracking-wide text-zinc-500">
                    Tone
                  </p>
                  <p className="mt-1 text-zinc-700">{insights.dominantTone}</p>
                </li>
                <li className="rounded-xl border border-zinc-200 bg-zinc-50 p-4">
                  <p className="text-xs uppercase tracking-wide text-zinc-500">
                    Hero keywords
                  </p>
                  <p className="mt-1 text-zinc-700">
                    {insights.topKeywords
                      .slice(0, 6)
                      .map((item) => item.term)
                      .join(", ")}
                  </p>
                </li>
                <li className="rounded-xl border border-zinc-200 bg-zinc-50 p-4">
                  <p className="text-xs uppercase tracking-wide text-zinc-500">
                    CTA patterns
                  </p>
                  <p className="mt-1 text-zinc-700">
                    {insights.ctaFrequency.length > 0
                      ? insights.ctaFrequency
                          .slice(0, 3)
                          .map((item) => item.term)
                          .map(
                            (cta) =>
                              cta.charAt(0).toUpperCase() + cta.slice(1),
                          )
                          .join(", ")
                      : "Not enough data"}
                  </p>
                </li>
              </ul>
            </div>

            <aside className="flex flex-col gap-4 rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm">
              <h2 className="text-xl font-semibold text-zinc-900">
                Competitor density
              </h2>
              <ul className="flex flex-col gap-2 text-sm text-zinc-700">
                {competitorPages.slice(0, 6).map((page) => (
                  <li
                    key={page.page_name}
                    className="flex items-center justify-between rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-2"
                  >
                    <span className="font-medium">
                      {page.page_name ?? "Unknown advertiser"}
                    </span>
                    <span className="text-xs text-zinc-500">
                      {page.count} ad{page.count > 1 ? "s" : ""}
                    </span>
                  </li>
                ))}
                {competitorPages.length === 0 && (
                  <li className="rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-2 text-zinc-500">
                    Not enough data.
                  </li>
                )}
              </ul>
            </aside>
          </section>
        )}

        {ads.length > 0 && (
          <section className="flex flex-col gap-6">
            <header className="flex flex-col gap-2">
              <h2 className="text-2xl font-semibold text-zinc-900">
                Live ads pulled from Facebook
              </h2>
              <p className="text-sm text-zinc-600">
                Inspect creative, copy, and spend signals. Each card links back
                to the Ad Library snapshot for compliance review.
              </p>
            </header>

            <div className="grid gap-5 lg:grid-cols-2">
              {ads.map((ad) => {
                const variant = generatedVariants[ad.id];
                const impressions =
                  ad.impressions && ad.impressions !== ""
                    ? ad.impressions
                    : null;
                const spend =
                  ad.spend && ad.spend !== "" ? ad.spend : null;

                return (
                  <article
                    key={ad.id}
                    className="flex flex-col gap-4 rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-xs uppercase tracking-wide text-zinc-500">
                          Advertiser
                        </p>
                        <h3 className="text-lg font-semibold text-zinc-900">
                          {ad.page_name ?? "Unknown advertiser"}
                        </h3>
                      </div>
                      {ad.ad_snapshot_url && (
                        <a
                          href={ad.ad_snapshot_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-full border border-zinc-200 px-3 py-1 text-xs font-medium text-zinc-700 transition hover:border-zinc-300 hover:bg-zinc-50"
                        >
                          View snapshot
                        </a>
                      )}
                    </div>

                    {ad.ad_creative_body && (
                      <p className="rounded-2xl border border-zinc-100 bg-zinc-50 px-4 py-3 text-sm leading-6 text-zinc-700">
                        {ad.ad_creative_body}
                      </p>
                    )}

                    {(spend || impressions) && (
                      <div className="flex flex-wrap items-center gap-4 text-xs">
                        {impressions && (
                          <span className="rounded-full bg-zinc-900 px-3 py-1 text-white">
                            Impressions: {impressions}
                          </span>
                        )}
                        {spend && (
                          <span className="rounded-full border border-zinc-200 px-3 py-1 text-zinc-600">
                            Spend: {spend} {ad.currency ?? ""}
                          </span>
                        )}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-500">
                      {ad.ad_delivery_start_time && (
                        <span>
                          Live since{" "}
                          {new Date(ad.ad_delivery_start_time).toLocaleDateString()}
                        </span>
                      )}
                      {ad.ad_delivery_stop_time && (
                        <span>
                          Stopped on{" "}
                          {new Date(ad.ad_delivery_stop_time).toLocaleDateString()}
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleGenerateVariant(ad)}
                      className="inline-flex items-center justify-center rounded-xl bg-zinc-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-zinc-800"
                    >
                      Generate similar ad
                    </button>

                    {variant && (
                      <div className="flex flex-col gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
                        <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
                          Suggested remix
                        </p>
                        <h4 className="text-lg font-semibold text-emerald-900">
                          {variant.headline}
                        </h4>
                        <pre className="whitespace-pre-wrap text-sm leading-6 text-emerald-800">
                          {variant.primaryText}
                        </pre>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-emerald-700">
                          <span className="rounded-full border border-emerald-300 px-3 py-1">
                            CTA: {variant.callToAction}
                          </span>
                          <span className="rounded-full border border-emerald-300 px-3 py-1">
                            {variant.audienceHook}
                          </span>
                        </div>
                        <p className="text-xs text-emerald-700">
                          Creative direction: {variant.creativeDirection}
                        </p>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {!isLoading && ads.length === 0 && !error && (
          <section className="rounded-3xl border border-dashed border-zinc-300 bg-white p-12 text-center text-sm text-zinc-500">
            Run a scan to populate competitor ads and generate your remix brief.
          </section>
        )}
      </main>
    </div>
  );
}
