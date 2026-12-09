import { NextResponse, type NextRequest } from "next/server";

export async function GET(req: NextRequest) {
  const appid = process.env.WEATHER_API_KEY ?? process.env.NEXT_PUBLIC_WEATHER_API_KEY;
  if (!appid) {
    return NextResponse.json({ message: "Missing API key" }, { status: 401 });
  }

  const q = req.nextUrl.searchParams.get("q")?.trim();
  if (!q) {
    return NextResponse.json({ message: "Pass q" }, { status: 400 });
  }

  const query = new URLSearchParams({ q, limit: "5", appid });

  try {
    const res = await fetch(`https://api.openweathermap.org/geo/1.0/direct?${query}`, { cache: "no-store" });
    if (!res.ok) {
      return NextResponse.json({ message: "City search failed" }, { status: res.status });
    }
    return NextResponse.json(await res.json());
  } catch {
    return NextResponse.json({ message: "City search failed" }, { status: 502 });
  }
}
