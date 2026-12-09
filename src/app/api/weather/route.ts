import { NextResponse, type NextRequest } from "next/server";

const API = "https://api.openweathermap.org/data/2.5";

export async function GET(req: NextRequest) {
  // Key stays on the server (old NEXT_PUBLIC name kept as a fallback until the env is renamed)
  const appid = process.env.WEATHER_API_KEY ?? process.env.NEXT_PUBLIC_WEATHER_API_KEY;
  if (!appid) {
    return NextResponse.json({ message: "Missing API key" }, { status: 401 });
  }

  const { searchParams } = req.nextUrl;
  const city = searchParams.get("q");
  const lat = searchParams.get("lat");
  const lon = searchParams.get("lon");

  let place: Record<string, string>;
  if (city) {
    place = { q: city };
  } else if (lat && lon) {
    place = { lat, lon };
  } else {
    return NextResponse.json({ message: "Pass q or lat and lon" }, { status: 400 });
  }

  const query = new URLSearchParams({ ...place, appid, units: "metric" });

  try {
    const [current, forecast] = await Promise.all([
      fetch(`${API}/weather?${query}`, { cache: "no-store" }),
      fetch(`${API}/forecast?${query}`, { cache: "no-store" }),
    ]);
    const failed = [current, forecast].find((r) => !r.ok);
    if (failed) {
      return NextResponse.json({ message: "Weather request failed" }, { status: failed.status });
    }
    return NextResponse.json({ current: await current.json(), forecast: await forecast.json() });
  } catch {
    return NextResponse.json({ message: "Weather request failed" }, { status: 502 });
  }
}
