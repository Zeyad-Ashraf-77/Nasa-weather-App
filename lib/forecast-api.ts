import type { WeatherData } from "./types"

export async function fetchForecastData(lat: number, lon: number, targetDate?: Date): Promise<WeatherData[]> {
  const params = new URLSearchParams({
    latitude: lat.toString(),
    longitude: lon.toString(),
    daily:
      "temperature_2m_max,temperature_2m_min,temperature_2m_mean,precipitation_sum,windspeed_10m_max,shortwave_radiation_sum",
    timezone: "auto",
    forecast_days: "16",
  })

  const url = `https://api.open-meteo.com/v1/forecast?${params}`

  try {
    const response = await fetch(url, {
      next: { revalidate: 3600 },
    })

    if (!response.ok) {
      throw new Error(`Forecast API error: ${response.status}`)
    }

    const data = await response.json()

    const daily = data.daily
    const dates = daily.time

    const weatherData: WeatherData[] = dates.map((date: string, index: number) => ({
      date: date,
      temperature: daily.temperature_2m_mean[index],
      temperatureMin: daily.temperature_2m_min[index],
      temperatureMax: daily.temperature_2m_max[index],
      precipitation: daily.precipitation_sum[index],
      windSpeed: daily.windspeed_10m_max[index],
      solarRadiation: daily.shortwave_radiation_sum[index] / 1000, // Convert to kW-hr/m²/day
    }))

    // If a target date is specified, filter to show data around that date
    if (targetDate) {
      const targetDateStr = targetDate.toISOString().split("T")[0]
      const targetIndex = dates.indexOf(targetDateStr)

      if (targetIndex !== -1) {
        // Return 7 days centered around the target date
        const start = Math.max(0, targetIndex - 3)
        const end = Math.min(dates.length, start + 7)
        return weatherData.slice(start, end)
      }
    }

    return weatherData
  } catch (error) {
    console.error("[v0] Forecast API fetch error:", error)
    throw new Error("Failed to fetch forecast data")
  }
}
