"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Loader2,
  Thermometer,
  Droplets,
  Wind,
  Sun,
  Cloud,
  CloudRain,
  CloudSnow,
  CloudLightning,
  Gauge,
  Waves,
} from "lucide-react"
import { fetchNASAWeatherData } from "@/lib/nasa-api"
import { fetchEnhancedWeatherData } from "@/lib/enhanced-weather-api"
import { getWeatherCondition, getHumidityEstimate } from "@/lib/weather-utils"
import { HealthAdvisories } from "@/components/health-advisories"
import { FarmerWarnings } from "@/components/farmer-warnings"
import { ExtendedForecast } from "@/components/extended-forecast"
import { useApp } from "@/contexts/app-context"
import { ClothingRecommendations } from "@/components/clothing-recommendations"
import { WeatherAlerts } from "@/components/weather-alerts"
import type { WeatherData } from "@/lib/types"

interface WeatherDisplayProps {
  lat: number
  lon: number
  cityName: string
  selectedDate?: Date | null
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

export function WeatherDisplay({ lat, lon, cityName, selectedDate }: WeatherDisplayProps) {
  const [weatherData, setWeatherData] = useState<WeatherData[]>([])
  const [hourlyData, setHourlyData] = useState<HourlyWeather[]>([])
  const [airQuality, setAirQuality] = useState<AirQualityData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isForecast, setIsForecast] = useState(false)
  const [viewMode, setViewMode] = useState<"single" | "extended">("single")
  const { t } = useApp()
  const [alerts, setAlerts] = useState<string[]>([])

  useEffect(() => {
    async function loadWeather() {
      try {
        setLoading(true)
        setError(null)

        const today = new Date()
        today.setHours(0, 0, 0, 0)
        const queryDate = selectedDate || new Date()
        queryDate.setHours(0, 0, 0, 0)

        const isFutureDate = queryDate > today

        if (isFutureDate) {
          setIsForecast(true)
          const enhancedData = await fetchEnhancedWeatherData(lat, lon, selectedDate || undefined)
          setWeatherData(enhancedData.daily)
          setHourlyData(enhancedData.hourly || [])
          setAirQuality(enhancedData.airQuality || null)
          setAlerts(enhancedData.alerts || [])
        } else {
          setIsForecast(false)
          const endDate = selectedDate || new Date()
          const startDate = new Date(endDate)
          startDate.setDate(startDate.getDate() - 6)

          const data = await fetchNASAWeatherData(lat, lon, startDate, endDate)
          setWeatherData(data)
          setHourlyData([])
          setAirQuality(null)
          setAlerts([])
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load weather data")
      } finally {
        setLoading(false)
      }
    }

    loadWeather()
  }, [lat, lon, selectedDate])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-destructive/10 border border-destructive/20 text-destructive px-4 py-3 rounded-lg">
        {error}
      </div>
    )
  }

  if (weatherData.length === 0) {
    return (
      <div className="bg-muted/50 border border-border px-4 py-3 rounded-lg">
        No weather data available for this location
      </div>
    )
  }

  let displayData = weatherData[weatherData.length - 1]
  if (selectedDate) {
    const targetDateStr = selectedDate.toISOString().split("T")[0]
    const matchingData = weatherData.find((d) => d.date === targetDateStr)
    if (matchingData) {
      displayData = matchingData
    }
  }

  const condition = getWeatherCondition(
    displayData.temperature,
    displayData.precipitation,
    displayData.solarRadiation,
    displayData.windSpeed,
  )
  const humidity = getHumidityEstimate(displayData.precipitation, displayData.temperature)

  const getWeatherIcon = () => {
    switch (condition.condition) {
      case "sunny":
        return <Sun className="h-16 w-16 text-yellow-400" />
      case "partly-cloudy":
        return <Cloud className="h-16 w-16 text-gray-400" />
      case "cloudy":
        return <Cloud className="h-16 w-16 text-gray-500" />
      case "rainy":
        return <CloudRain className="h-16 w-16 text-blue-400" />
      case "stormy":
        return <CloudLightning className="h-16 w-16 text-purple-400" />
      case "snowy":
        return <CloudSnow className="h-16 w-16 text-blue-300" />
      default:
        return <Cloud className="h-16 w-16 text-gray-400" />
    }
  }

  const getAQILevel = (aqi: number) => {
    if (aqi <= 50) return { level: "Good", color: "text-green-400", bg: "bg-green-500/20" }
    if (aqi <= 100) return { level: "Moderate", color: "text-yellow-400", bg: "bg-yellow-500/20" }
    if (aqi <= 150) return { level: "Unhealthy for Sensitive", color: "text-orange-400", bg: "bg-orange-500/20" }
    if (aqi <= 200) return { level: "Unhealthy", color: "text-red-400", bg: "bg-red-500/20" }
    if (aqi <= 300) return { level: "Very Unhealthy", color: "text-purple-400", bg: "bg-purple-500/20" }
    return { level: "Hazardous", color: "text-red-600", bg: "bg-red-600/20" }
  }

  return (
    <div
      className={`min-h-[600px] bg-gradient-to-br ${condition.gradient} rounded-2xl p-8 animate-in fade-in duration-700`}
    >
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-end mb-4">
          <Tabs value={viewMode} onValueChange={(v) => setViewMode(v as "single" | "extended")}>
            <TabsList className="bg-white/10 backdrop-blur-md border-white/20">
              <TabsTrigger value="single" className="data-[state=active]:bg-white/20 text-white">
                {t("singleDay")}
              </TabsTrigger>
              <TabsTrigger value="extended" className="data-[state=active]:bg-white/20 text-white">
                {t("extendedView")}
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {viewMode === "single" ? (
          <>
            <Card className="bg-white/10 backdrop-blur-md border-white/20 text-white mb-6 animate-in slide-in-from-bottom-4 duration-500">
              <CardContent className="pt-6">
                <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                  <div className="text-center md:text-left">
                    <h2 className="text-4xl font-bold mb-2">{cityName}</h2>
                    <div className="flex items-center gap-2 mb-2">
                      <p className="text-white/80 text-lg">{condition.description}</p>
                      {isForecast && (
                        <span className="bg-cyan-500/30 text-cyan-100 text-xs px-2 py-1 rounded-full">Forecast</span>
                      )}
                    </div>
                    <div className="flex items-center justify-center md:justify-start gap-4">
                      {getWeatherIcon()}
                      <div className="text-7xl font-bold">{displayData.temperature.toFixed(1)}°C</div>
                    </div>
                    <p className="text-white/70 mt-4">
                      Feels like {displayData.temperature.toFixed(1)}°C • High: {displayData.temperatureMax.toFixed(1)}
                      °C • Low: {displayData.temperatureMin.toFixed(1)}°C
                    </p>
                    {selectedDate && (
                      <p className="text-white/60 text-sm mt-2">
                        {new Date(displayData.date).toLocaleDateString("en-US", {
                          weekday: "long",
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })}
                      </p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {alerts.length > 0 && (
              <div className="mt-6 animate-in slide-in-from-bottom-5 duration-600">
                <WeatherAlerts weatherData={displayData} />
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-in slide-in-from-bottom-6 duration-700">
              <Card className="bg-white/10 backdrop-blur-md border-white/20 text-white hover:bg-white/15 transition-all duration-300">
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2">
                    <Thermometer className="h-5 w-5 text-red-300" />
                    <CardTitle className="text-sm font-medium">Temperature</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{displayData.temperature.toFixed(1)}°C</div>
                  <p className="text-white/70 text-sm mt-1">Current temperature</p>
                </CardContent>
              </Card>

              <Card className="bg-white/10 backdrop-blur-md border-white/20 text-white hover:bg-white/15 transition-all duration-300">
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2">
                    <Droplets className="h-5 w-5 text-blue-300" />
                    <CardTitle className="text-sm font-medium">Humidity</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{humidity}%</div>
                  <p className="text-white/70 text-sm mt-1">Estimated humidity</p>
                </CardContent>
              </Card>

              <Card className="bg-white/10 backdrop-blur-md border-white/20 text-white hover:bg-white/15 transition-all duration-300">
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2">
                    <Wind className="h-5 w-5 text-cyan-300" />
                    <CardTitle className="text-sm font-medium">Wind Speed</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{displayData.windSpeed.toFixed(1)}</div>
                  <p className="text-white/70 text-sm mt-1">m/s</p>
                </CardContent>
              </Card>

              <Card className="bg-white/10 backdrop-blur-md border-white/20 text-white hover:bg-white/15 transition-all duration-300">
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2">
                    <Sun className="h-5 w-5 text-yellow-300" />
                    <CardTitle className="text-sm font-medium">Solar Radiation</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{displayData.solarRadiation.toFixed(1)}</div>
                  <p className="text-white/70 text-sm mt-1">kW-hr/m²/day</p>
                </CardContent>
              </Card>

              {displayData.uvIndex !== undefined && (
                <Card className="bg-white/10 backdrop-blur-md border-white/20 text-white hover:bg-white/15 transition-all duration-300">
                  <CardHeader className="pb-3">
                    <div className="flex items-center gap-2">
                      <Sun className="h-5 w-5 text-orange-300" />
                      <CardTitle className="text-sm font-medium">UV Index</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold">{displayData.uvIndex.toFixed(0)}</div>
                    <p className="text-white/70 text-sm mt-1">
                      {displayData.uvIndex < 3
                        ? "Low"
                        : displayData.uvIndex < 6
                          ? "Moderate"
                          : displayData.uvIndex < 8
                            ? "High"
                            : "Very High"}
                    </p>
                  </CardContent>
                </Card>
              )}

              {displayData.precipitationProbability !== undefined && (
                <Card className="bg-white/10 backdrop-blur-md border-white/20 text-white hover:bg-white/15 transition-all duration-300">
                  <CardHeader className="pb-3">
                    <div className="flex items-center gap-2">
                      <Waves className="h-5 w-5 text-blue-300" />
                      <CardTitle className="text-sm font-medium">Rain Chance</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold">{displayData.precipitationProbability.toFixed(0)}%</div>
                    <p className="text-white/70 text-sm mt-1">Probability</p>
                  </CardContent>
                </Card>
              )}
            </div>

            {airQuality && (
              <Card className="bg-white/10 backdrop-blur-md border-white/20 text-white mt-6 animate-in slide-in-from-bottom-7 duration-800">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Gauge className="h-5 w-5" />
                    Air Quality Index
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-4 mb-4">
                    <div className={`text-5xl font-bold ${getAQILevel(airQuality.aqi).color}`}>
                      {airQuality.aqi.toFixed(0)}
                    </div>
                    <div>
                      <div className={`text-lg font-semibold ${getAQILevel(airQuality.aqi).color}`}>
                        {getAQILevel(airQuality.aqi).level}
                      </div>
                      <p className="text-white/70 text-sm">Current air quality</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    <div className="bg-white/5 rounded-lg p-3">
                      <p className="text-xs text-white/70">PM2.5</p>
                      <p className="text-lg font-bold">{airQuality.pm25.toFixed(1)}</p>
                    </div>
                    <div className="bg-white/5 rounded-lg p-3">
                      <p className="text-xs text-white/70">PM10</p>
                      <p className="text-lg font-bold">{airQuality.pm10.toFixed(1)}</p>
                    </div>
                    <div className="bg-white/5 rounded-lg p-3">
                      <p className="text-xs text-white/70">O₃</p>
                      <p className="text-lg font-bold">{airQuality.o3.toFixed(1)}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {hourlyData.length > 0 && (
              <Card className="bg-white/10 backdrop-blur-md border-white/20 text-white mt-6 animate-in slide-in-from-bottom-7 duration-800">
                <CardHeader>
                  <CardTitle>Hourly Forecast</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex gap-3 overflow-x-auto pb-2">
                    {hourlyData.map((hour, index) => {
                      const time = new Date(hour.time).toLocaleTimeString("en-US", { hour: "numeric", hour12: true })
                      return (
                        <div
                          key={index}
                          className="bg-white/5 rounded-lg p-3 min-w-[100px] text-center hover:bg-white/10 transition-all duration-300"
                        >
                          <p className="text-sm font-medium mb-2">{time}</p>
                          <p className="text-2xl font-bold mb-1">{hour.temperature.toFixed(0)}°</p>
                          <div className="flex items-center justify-center gap-1 text-xs text-white/70">
                            <Droplets className="h-3 w-3" />
                            {hour.precipitation.toFixed(1)}mm
                          </div>
                          <div className="flex items-center justify-center gap-1 text-xs text-white/70 mt-1">
                            <Wind className="h-3 w-3" />
                            {hour.windSpeed.toFixed(0)}m/s
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </CardContent>
              </Card>
            )}

            <div className="mt-6 animate-in slide-in-from-bottom-8 duration-900">
              <ClothingRecommendations weatherData={displayData} />
            </div>

            <Card className="bg-white/10 backdrop-blur-md border-white/20 text-white mt-6 animate-in slide-in-from-bottom-10 duration-1000">
              <CardHeader>
                <CardTitle>Health & Agriculture Advisories</CardTitle>
              </CardHeader>
              <CardContent>
                <Tabs defaultValue="health" className="w-full">
                  <TabsList className="grid w-full grid-cols-2 bg-white/5">
                    <TabsTrigger value="health" className="data-[state=active]:bg-white/20">
                      Health Advisories
                    </TabsTrigger>
                    <TabsTrigger value="farming" className="data-[state=active]:bg-white/20">
                      Farmer Warnings
                    </TabsTrigger>
                  </TabsList>
                  <TabsContent value="health" className="mt-6">
                    <HealthAdvisories lat={lat} lon={lon} weatherData={displayData} />
                  </TabsContent>
                  <TabsContent value="farming" className="mt-6">
                    <FarmerWarnings lat={lat} lon={lon} weatherData={displayData} />
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </>
        ) : (
          <ExtendedForecast weatherData={weatherData} isForecast={isForecast} />
        )}
      </div>
    </div>
  )
}
