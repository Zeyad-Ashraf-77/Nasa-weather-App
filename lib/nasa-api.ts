import type { WeatherData, NASAEvent } from "./types"

export async function fetchNASAWeatherData(
  lat: number,
  lon: number,
  startDate?: Date,
  endDate?: Date,
): Promise<WeatherData[]> {
  // Use provided dates or default to last 7 days
  const end = endDate || new Date()
  const start = startDate || new Date(end.getTime() - 7 * 24 * 60 * 60 * 1000)

  const formatDate = (date: Date) => {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, "0")
    const day = String(date.getDate()).padStart(2, "0")
    return `${year}${month}${day}`
  }

  const startStr = formatDate(start)
  const endStr = formatDate(end)

  const params = new URLSearchParams({
    parameters: "T2M,T2M_MIN,T2M_MAX,PRECTOTCORR,WS2M,ALLSKY_SFC_SW_DWN",
    community: "RE",
    longitude: lon.toString(),
    latitude: lat.toString(),
    start: startStr,
    end: endStr,
    format: "JSON",
  })

  const url = `https://power.larc.nasa.gov/api/temporal/daily/point?${params}`

  try {
    const response = await fetch(url, {
      next: { revalidate: 3600 },
    })

    if (!response.ok) {
      throw new Error(`NASA API error: ${response.status}`)
    }

    const data = await response.json()

    const parameters = data.properties.parameter
    const dates = Object.keys(parameters.T2M)

    const weatherData: WeatherData[] = dates
      .map((date) => ({
        date: `${date.slice(0, 4)}-${date.slice(4, 6)}-${date.slice(6, 8)}`,
        temperature: parameters.T2M[date],
        temperatureMin: parameters.T2M_MIN[date],
        temperatureMax: parameters.T2M_MAX[date],
        precipitation: parameters.PRECTOTCORR[date],
        windSpeed: parameters.WS2M[date],
        solarRadiation: parameters.ALLSKY_SFC_SW_DWN[date],
      }))
      .filter((data) => {
        return (
          data.temperature > -100 &&
          data.temperatureMin > -100 &&
          data.temperatureMax > -100 &&
          data.precipitation >= 0 &&
          data.windSpeed >= 0 &&
          data.solarRadiation >= 0
        )
      })

    if (weatherData.length === 0) {
      throw new Error("No valid weather data available for this location")
    }

    return weatherData
  } catch (error) {
    console.error("NASA API fetch error:", error)
    throw new Error("Failed to fetch weather data from NASA POWER API")
  }
}

export async function fetchNASAEvents(lat: number, lon: number, radiusKm = 1000): Promise<NASAEvent[]> {
  try {
    const response = await fetch("https://eonet.gsfc.nasa.gov/api/v3/events", {
      next: { revalidate: 1800 },
    })

    if (!response.ok) {
      throw new Error(`NASA EONET API error: ${response.status}`)
    }

    const data = await response.json()

    // Filter events within radius
    const nearbyEvents: NASAEvent[] = []

    for (const event of data.events) {
      if (!event.geometry || event.geometry.length === 0) continue

      // Get the most recent geometry point
      const geometry = event.geometry[event.geometry.length - 1]
      if (!geometry.coordinates) continue

      const [eventLon, eventLat] = geometry.coordinates

      // Calculate distance using Haversine formula
      const distance = calculateDistance(lat, lon, eventLat, eventLon)

      if (distance <= radiusKm) {
        nearbyEvents.push({
          id: event.id,
          title: event.title,
          description: event.description || "No description available",
          category: event.categories[0]?.id || "unknown",
          date: geometry.date,
          coordinates: event.geometry.map((g: any) => g.coordinates),
        })
      }
    }

    return nearbyEvents
  } catch (error) {
    console.error("[v0] NASA EONET API fetch error:", error)
    throw new Error("Failed to fetch events from NASA EONET API")
  }
}

function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371 // Earth's radius in km
  const dLat = toRad(lat2 - lat1)
  const dLon = toRad(lon2 - lon1)
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

function toRad(degrees: number): number {
  return degrees * (Math.PI / 180)
}
