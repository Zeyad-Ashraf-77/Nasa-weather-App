"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Thermometer, CloudRain, Wind, Sun, Loader2, AlertCircle } from "lucide-react"
import { WeatherChart } from "@/components/weather-chart"
import type { WeatherData } from "@/lib/types"
import { fetchNASAWeatherData } from "@/lib/nasa-api"

interface WeatherDashboardProps {
  lat: number
  lon: number
}

export function WeatherDashboard({ lat, lon }: WeatherDashboardProps) {
  const [weatherData, setWeatherData] = useState<WeatherData[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function loadWeatherData() {
      try {
        setLoading(true)
        setError(null)
        const data = await fetchNASAWeatherData(lat, lon)
        setWeatherData(data)
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load weather data")
      } finally {
        setLoading(false)
      }
    }

    loadWeatherData()
  }, [lat, lon])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    )
  }

  if (weatherData.length === 0) {
    return (
      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>No weather data available for this location</AlertDescription>
      </Alert>
    )
  }

  const latestData = weatherData[weatherData.length - 1]

  return (
    <div className="space-y-6">
      {/* Current Weather Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-card/80 backdrop-blur-sm border-border">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-muted-foreground">Temperature</CardTitle>
              <Thermometer className="h-4 w-4 text-chart-1" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{latestData.temperature.toFixed(1)}°C</div>
            <p className="text-xs text-muted-foreground mt-1">
              Min: {latestData.temperatureMin.toFixed(1)}°C | Max: {latestData.temperatureMax.toFixed(1)}°C
            </p>
          </CardContent>
        </Card>

        <Card className="bg-card/80 backdrop-blur-sm border-border">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-muted-foreground">Precipitation</CardTitle>
              <CloudRain className="h-4 w-4 text-chart-2" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{latestData.precipitation.toFixed(1)} mm</div>
            <p className="text-xs text-muted-foreground mt-1">Daily total</p>
          </CardContent>
        </Card>

        <Card className="bg-card/80 backdrop-blur-sm border-border">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-muted-foreground">Wind Speed</CardTitle>
              <Wind className="h-4 w-4 text-chart-3" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{latestData.windSpeed.toFixed(1)} m/s</div>
            <p className="text-xs text-muted-foreground mt-1">At 2 meters</p>
          </CardContent>
        </Card>

        <Card className="bg-card/80 backdrop-blur-sm border-border">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-muted-foreground">Solar Radiation</CardTitle>
              <Sun className="h-4 w-4 text-chart-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{latestData.solarRadiation.toFixed(1)}</div>
            <p className="text-xs text-muted-foreground mt-1">kW-hr/m²/day</p>
          </CardContent>
        </Card>
      </div>

      {/* Weather Chart */}
      <Card className="bg-card/80 backdrop-blur-sm border-border">
        <CardHeader>
          <CardTitle>7-Day Weather Trends</CardTitle>
          <CardDescription>Historical weather data from NASA POWER API</CardDescription>
        </CardHeader>
        <CardContent>
          <WeatherChart data={weatherData} />
        </CardContent>
      </Card>
    </div>
  )
}
