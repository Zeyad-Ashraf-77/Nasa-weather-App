import type { WeatherData } from "./types"

export async function fetchEnhancedWeatherData(
  lat: number,
  lon: number,
  targetDate?: Date,
): Promise<{
  daily: WeatherData[]
  hourly?: HourlyWeather[]
  airQuality?: AirQualityData
  agricultural?: AgriculturalData
}> {
  const isFuture = targetDate ? targetDate > new Date() : false

  if (isFuture) {
    return fetchForecastData(lat, lon, targetDate)
  } else {
    return fetchHistoricalData(lat, lon, targetDate)
  }
}

interface HourlyWeather {
  time: string
  temperature: number
  precipitation: number
  windSpeed: number
  humidity: number
  cloudCover: number
}

interface AirQualityData {
  aqi: number
  pm25: number
  pm10: number
  no2: number
  o3: number
  so2: number
  co: number
}

interface AgriculturalData {
  soilMoisture: number
  soilTemperature: number
  evapotranspiration: number
  growingDegreeDays: number
}

async function fetchForecastData(lat: number, lon: number, targetDate?: Date) {
  const params = new URLSearchParams({
    latitude: lat.toString(),
    longitude: lon.toString(),
    daily:
      "temperature_2m_max,temperature_2m_min,temperature_2m_mean,precipitation_sum,precipitation_probability_max,windspeed_10m_max,winddirection_10m_dominant,shortwave_radiation_sum,uv_index_max,et0_fao_evapotranspiration",
    hourly:
      "temperature_2m,precipitation,windspeed_10m,relativehumidity_2m,cloudcover,soil_temperature_0cm,soil_moisture_0_to_1cm",
    current: "temperature_2m,relativehumidity_2m,windspeed_10m,precipitation,cloudcover",
    timezone: "auto",
    forecast_days: "16",
  })

  const weatherUrl = `https://api.open-meteo.com/v1/forecast?${params}`

  const aqParams = new URLSearchParams({
    latitude: lat.toString(),
    longitude: lon.toString(),
    current: "pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,ozone,us_aqi",
    timezone: "auto",
  })

  const aqUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?${aqParams}`

  try {
    const [weatherResponse, aqResponse] = await Promise.all([
      fetch(weatherUrl, { next: { revalidate: 3600 } }),
      fetch(aqUrl, { next: { revalidate: 3600 } }),
    ])

    if (!weatherResponse.ok) {
      throw new Error(`Weather API error: ${weatherResponse.status}`)
    }

    const weatherData = await weatherResponse.json()
    const aqData = aqResponse.ok ? await aqResponse.json() : null

    const daily = weatherData.daily
    const hourly = weatherData.hourly
    const dates = daily.time

    const weatherDataArray: WeatherData[] = dates.map((date: string, index: number) => ({
      date: date,
      temperature: daily.temperature_2m_mean[index],
      temperatureMin: daily.temperature_2m_min[index],
      temperatureMax: daily.temperature_2m_max[index],
      precipitation: daily.precipitation_sum[index],
      precipitationProbability: daily.precipitation_probability_max[index],
      windSpeed: daily.windspeed_10m_max[index],
      windDirection: daily.winddirection_10m_dominant[index],
      solarRadiation: daily.shortwave_radiation_sum[index] / 1000,
      uvIndex: daily.uv_index_max[index],
      evapotranspiration: daily.et0_fao_evapotranspiration[index],
    }))

    let hourlyData: HourlyWeather[] | undefined
    if (targetDate && hourly) {
      const targetDateStr = targetDate.toISOString().split("T")[0]
      const hourlyTimes = hourly.time
      hourlyData = hourlyTimes
        .map((time: string, index: number) => {
          if (time.startsWith(targetDateStr)) {
            return {
              time: time,
              temperature: hourly.temperature_2m[index],
              precipitation: hourly.precipitation[index],
              windSpeed: hourly.windspeed_10m[index],
              humidity: hourly.relativehumidity_2m[index],
              cloudCover: hourly.cloudcover[index],
            }
          }
          return null
        })
        .filter((item): item is HourlyWeather => item !== null)
    }

    let airQuality: AirQualityData | undefined
    if (aqData?.current) {
      airQuality = {
        aqi: aqData.current.us_aqi || 0,
        pm25: aqData.current.pm2_5 || 0,
        pm10: aqData.current.pm10 || 0,
        no2: aqData.current.nitrogen_dioxide || 0,
        o3: aqData.current.ozone || 0,
        so2: aqData.current.sulphur_dioxide || 0,
        co: aqData.current.carbon_monoxide || 0,
      }
    }

    let agricultural: AgriculturalData | undefined
    if (hourly && targetDate) {
      const targetDateStr = targetDate.toISOString().split("T")[0]
      const dayIndices = hourly.time
        .map((time: string, index: number) => (time.startsWith(targetDateStr) ? index : -1))
        .filter((i: number) => i !== -1)

      if (dayIndices.length > 0) {
        const avgSoilMoisture =
          dayIndices.reduce((sum: number, i: number) => sum + (hourly.soil_moisture_0_to_1cm[i] || 0), 0) /
          dayIndices.length
        const avgSoilTemp =
          dayIndices.reduce((sum: number, i: number) => sum + (hourly.soil_temperature_0cm[i] || 0), 0) /
          dayIndices.length

        const targetIndex = dates.indexOf(targetDateStr)
        const gdd = targetIndex !== -1 ? Math.max(0, daily.temperature_2m_mean[targetIndex] - 10) : 0

        agricultural = {
          soilMoisture: avgSoilMoisture,
          soilTemperature: avgSoilTemp,
          evapotranspiration: targetIndex !== -1 ? daily.et0_fao_evapotranspiration[targetIndex] : 0,
          growingDegreeDays: gdd,
        }
      }
    }

    return {
      daily: weatherDataArray,
      hourly: hourlyData,
      airQuality,
      agricultural,
    }
  } catch (error) {
    console.error("[v0] Enhanced weather API fetch error:", error)
    throw new Error("Failed to fetch enhanced weather data")
  }
}

async function fetchHistoricalData(lat: number, lon: number, targetDate?: Date) {
  const endDate = targetDate || new Date()
  const startDate = new Date(endDate)
  startDate.setDate(startDate.getDate() - 29)

  const params = new URLSearchParams({
    latitude: lat.toString(),
    longitude: lon.toString(),
    start_date: startDate.toISOString().split("T")[0],
    end_date: endDate.toISOString().split("T")[0],
    daily:
      "temperature_2m_max,temperature_2m_min,temperature_2m_mean,precipitation_sum,windspeed_10m_max,shortwave_radiation_sum",
    timezone: "auto",
  })

  const url = `https://archive-api.open-meteo.com/v1/archive?${params}`

  try {
    const response = await fetch(url, { next: { revalidate: 86400 } })

    if (!response.ok) {
      throw new Error(`Historical API error: ${response.status}`)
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
      solarRadiation: daily.shortwave_radiation_sum[index] / 1000,
    }))

    return {
      daily: weatherData,
    }
  } catch (error) {
    console.error("[v0] Historical API fetch error:", error)
    throw new Error("Failed to fetch historical data")
  }
}
