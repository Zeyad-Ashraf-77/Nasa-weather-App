"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Droplets, Wind, Sun, CloudRain, Calendar } from "lucide-react"
import type { WeatherData } from "@/lib/types"
import { useApp } from "@/contexts/app-context"
import { getWeatherCondition } from "@/lib/weather-utils"

interface ExtendedForecastProps {
  weatherData: WeatherData[]
  isForecast: boolean
}

export function ExtendedForecast({ weatherData, isForecast }: ExtendedForecastProps) {
  const { t } = useApp()

  const getWeatherIcon = (data: WeatherData) => {
    const condition = getWeatherCondition(data.temperature, data.precipitation, data.solarRadiation, data.windSpeed)

    switch (condition.condition) {
      case "sunny":
        return <Sun className="h-8 w-8 text-yellow-400" />
      case "rainy":
      case "stormy":
        return <CloudRain className="h-8 w-8 text-blue-400" />
      default:
        return <Sun className="h-8 w-8 text-gray-400" />
    }
  }

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    return {
      day: date.toLocaleDateString("en-US", { weekday: "short" }),
      date: date.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
    }
  }

  return (
    <Card className="bg-white/10 backdrop-blur-md border-white/20 text-white animate-in slide-in-from-bottom-8 duration-900">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="h-5 w-5" />
          {isForecast ? t("extendedForecast") : t("historicalData")}
          {isForecast && (
            <span className="bg-cyan-500/30 text-cyan-100 text-xs px-2 py-1 rounded-full ml-2">{t("forecast")}</span>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {weatherData.map((day, index) => {
            const { day: dayName, date } = formatDate(day.date)
            const condition = getWeatherCondition(day.temperature, day.precipitation, day.solarRadiation, day.windSpeed)

            return (
              <Card
                key={day.date}
                className="bg-white/5 border-white/10 text-white hover:bg-white/10 transition-all duration-300 hover:scale-105"
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                <CardContent className="p-4">
                  <div className="text-center mb-3">
                    <p className="text-sm font-semibold text-white/90">{dayName}</p>
                    <p className="text-xs text-white/70">{date}</p>
                  </div>

                  <div className="flex justify-center mb-3">{getWeatherIcon(day)}</div>

                  <div className="text-center mb-3">
                    <p className="text-3xl font-bold">{day.temperature.toFixed(0)}°</p>
                    <p className="text-xs text-white/70 mt-1">
                      {day.temperatureMax.toFixed(0)}° / {day.temperatureMin.toFixed(0)}°
                    </p>
                  </div>

                  <div className="space-y-2 text-xs">
                    <div className="flex items-center justify-between bg-white/5 rounded px-2 py-1">
                      <div className="flex items-center gap-1">
                        <Droplets className="h-3 w-3 text-blue-300" />
                        <span className="text-white/70">{t("precipitation")}</span>
                      </div>
                      <span className="font-semibold">{day.precipitation.toFixed(1)}mm</span>
                    </div>

                    <div className="flex items-center justify-between bg-white/5 rounded px-2 py-1">
                      <div className="flex items-center gap-1">
                        <Wind className="h-3 w-3 text-cyan-300" />
                        <span className="text-white/70">{t("wind")}</span>
                      </div>
                      <span className="font-semibold">{day.windSpeed.toFixed(0)} m/s</span>
                    </div>

                    {day.precipitationProbability !== undefined && (
                      <div className="flex items-center justify-between bg-white/5 rounded px-2 py-1">
                        <div className="flex items-center gap-1">
                          <CloudRain className="h-3 w-3 text-blue-300" />
                          <span className="text-white/70">{t("rainChance")}</span>
                        </div>
                        <span className="font-semibold">{day.precipitationProbability.toFixed(0)}%</span>
                      </div>
                    )}

                    {day.uvIndex !== undefined && (
                      <div className="flex items-center justify-between bg-white/5 rounded px-2 py-1">
                        <div className="flex items-center gap-1">
                          <Sun className="h-3 w-3 text-orange-300" />
                          <span className="text-white/70">UV</span>
                        </div>
                        <span className="font-semibold">{day.uvIndex.toFixed(0)}</span>
                      </div>
                    )}
                  </div>

                  <p className="text-xs text-white/60 text-center mt-3">{condition.description}</p>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
