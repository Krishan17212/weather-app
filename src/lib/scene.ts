/** Animated icon artwork available in <WeatherIcon />. */
export type IconName =
  | "clear-day"
  | "clear-night"
  | "partly-day"
  | "partly-night"
  | "cloudy"
  | "rain"
  | "thunder"
  | "snow"
  | "haze"
  | "mist";

/** Full-screen animated sky behind the app. */
export type Scene = "clear-day" | "clear-night" | "cloudy" | "rain" | "thunder" | "snow" | "haze";

export type Mode = "light" | "dark";

/**
 * Glass style each sky reads best with when the theme is on "Auto":
 * dark skies get smoked glass, bright skies get white frosted glass.
 */
export const SCENE_MODE: Record<Scene, Mode> = {
  "clear-day": "light",
  "clear-night": "dark",
  cloudy: "light",
  rain: "dark",
  thunder: "dark",
  snow: "light",
  haze: "light",
};

/** OpenWeather icon code ("01d", "10n", …) → icon artwork. */
export function iconFromCode(code: string): IconName {
  const night = code.endsWith("n");
  switch (code.slice(0, 2)) {
    case "01":
      return night ? "clear-night" : "clear-day";
    case "02":
      return night ? "partly-night" : "partly-day";
    case "03":
    case "04":
      return "cloudy";
    case "09":
    case "10":
      return "rain";
    case "11":
      return "thunder";
    case "13":
      return "snow";
    case "50":
      return night ? "mist" : "haze";
    default:
      return "cloudy";
  }
}

/** OpenWeather icon code → background scene. */
export function sceneFromCode(code: string): Scene {
  const night = code.endsWith("n");
  switch (code.slice(0, 2)) {
    case "01":
      return night ? "clear-night" : "clear-day";
    case "02":
      // A few clouds at night still looks like a clear night sky.
      return night ? "clear-night" : "cloudy";
    case "03":
    case "04":
      return "cloudy";
    case "09":
    case "10":
      return "rain";
    case "11":
      return "thunder";
    case "13":
      return "snow";
    case "50":
      return "haze";
    default:
      return "cloudy";
  }
}
