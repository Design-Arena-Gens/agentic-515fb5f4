import { NextResponse } from "next/server";

import { buildInsights } from "@/lib/adSynthesis";
import { searchAds } from "@/lib/facebook";

const SUPPORTED_COUNTRIES = new Set([
  "US",
  "CA",
  "GB",
  "AU",
  "DE",
  "FR",
  "IT",
  "ES",
  "SG",
  "IN",
]);

export async function POST(request: Request) {
  try {
    const payload = await request.json().catch(() => ({}));
    const searchTerm = typeof payload.searchTerm === "string" ? payload.searchTerm.trim() : "";
    const countryInput = typeof payload.country === "string" ? payload.country.trim().toUpperCase() : "US";
    const limitInput = Number.parseInt(payload.limit, 10);

    if (!searchTerm) {
      return NextResponse.json(
        { error: "Missing searchTerm. Provide a competitor brand, product, or keyword." },
        { status: 400 },
      );
    }

    const country = SUPPORTED_COUNTRIES.has(countryInput) ? countryInput : "US";
    const limit = Number.isFinite(limitInput) ? Math.min(Math.max(limitInput, 1), 50) : 20;

    const ads = await searchAds({ searchTerm, country, limit });
    const insights = buildInsights(ads);

    return NextResponse.json({ ads, insights });
  } catch (error) {
    console.error("[api.ads] Failed to fetch competitor ads:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unexpected error while querying Facebook Ads Library.",
      },
      { status: 500 },
    );
  }
}
