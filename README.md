# WeatherLens

Current weather, the next 24 hours, a 5-day forecast and the chance of rain for any city. Built with Next.js and the OpenWeatherMap API.

## Features

- Search any city, with suggestions as you type
- Use my location button
- Current conditions, feels like, high and low
- Hourly temperature chart and a 5-day forecast
- Chance of rain chart
- Highlights: wind, humidity, pressure, visibility, sunrise and sunset
- °C / °F toggle, remembered between visits
- Sky background that follows the weather, with auto, light and dark themes

## Stack

Next.js 14 (App Router), TypeScript, Tailwind CSS, Motion, Recharts, TanStack Query, axios, dayjs.

## Setup

You need Node 26 and a free [OpenWeatherMap](https://openweathermap.org/api) API key.

```bash
npm install
cp .env.example .env.local
```

Put your key in `.env.local`:

```
WEATHER_API_KEY=your_key_here
```

Then start it:

```bash
npm run dev
```

Open http://localhost:3000.

The key is only read inside the `/api/weather` and `/api/cities` routes, so it never reaches the browser.

## Scripts

- `npm run dev` start the dev server
- `npm run build` production build
- `npm run lint` run ESLint
