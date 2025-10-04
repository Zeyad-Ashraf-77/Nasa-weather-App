"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Shirt, Umbrella, Snowflake, Sun, Wind, Droplets } from "lucide-react"
import { useApp } from "@/contexts/app-context"
import type { WeatherData } from "@/lib/types"

interface ClothingRecommendationsProps {
  weatherData: WeatherData
}

export function ClothingRecommendations({ weatherData }: ClothingRecommendationsProps) {
  const { t } = useApp()

  const getClothingRecommendations = () => {
    const temp = weatherData.temperature
    const precip = weatherData.precipitation
    const wind = weatherData.windSpeed
    const recommendations = []

    // Temperature-based recommendations
    if (temp >= 30) {
      recommendations.push({
        icon: <Sun className="h-6 w-6 text-yellow-400" />,
        title: t("hotWeatherClothing"),
        items: [t("lightClothes"), t("sunHat"), t("sunglasses"), t("sunscreen")],
        color: "bg-orange-500/20 border-orange-500/30",
      })
    } else if (temp >= 20) {
      recommendations.push({
        icon: <Shirt className="h-6 w-6 text-green-400" />,
        title: t("warmWeatherClothing"),
        items: [t("casualClothes"), t("lightJacket"), t("comfortableShoes")],
        color: "bg-green-500/20 border-green-500/30",
      })
    } else if (temp >= 10) {
      recommendations.push({
        icon: <Wind className="h-6 w-6 text-blue-400" />,
        title: t("coolWeatherClothing"),
        items: [t("jacket"), t("longPants"), t("closedShoes"), t("scarf")],
        color: "bg-blue-500/20 border-blue-500/30",
      })
    } else if (temp >= 0) {
      recommendations.push({
        icon: <Snowflake className="h-6 w-6 text-cyan-400" />,
        title: t("coldWeatherClothing"),
        items: [t("winterCoat"), t("warmLayers"), t("gloves"), t("winterBoots"), t("hat")],
        color: "bg-cyan-500/20 border-cyan-500/30",
      })
    } else {
      recommendations.push({
        icon: <Snowflake className="h-6 w-6 text-purple-400" />,
        title: t("freezingWeatherClothing"),
        items: [t("heavyWinterCoat"), t("thermalLayers"), t("insulated Gloves"), t("warmHat"), t("snowBoots")],
        color: "bg-purple-500/20 border-purple-500/30",
      })
    }

    // Precipitation-based recommendations
    if (precip > 5 || (weatherData.precipitationProbability && weatherData.precipitationProbability > 60)) {
      recommendations.push({
        icon: <Umbrella className="h-6 w-6 text-blue-400" />,
        title: t("rainyWeatherClothing"),
        items: [t("umbrella"), t("raincoat"), t("waterproofShoes"), t("waterproofBag")],
        color: "bg-blue-500/20 border-blue-500/30",
      })
    }

    // Wind-based recommendations
    if (wind > 10) {
      recommendations.push({
        icon: <Wind className="h-6 w-6 text-gray-400" />,
        title: t("windyWeatherClothing"),
        items: [t("windbreaker"), t("secureHat"), t("avoidUmbrellas")],
        color: "bg-gray-500/20 border-gray-500/30",
      })
    }

    // Humidity-based recommendations
    const humidity = weatherData.humidity || 50
    if (humidity > 80 && temp > 25) {
      recommendations.push({
        icon: <Droplets className="h-6 w-6 text-teal-400" />,
        title: t("humidWeatherClothing"),
        items: [t("breathableFabrics"), t("moistureWicking"), t("lightColors")],
        color: "bg-teal-500/20 border-teal-500/30",
      })
    }

    return recommendations
  }

  const recommendations = getClothingRecommendations()

  return (
    <Card className="bg-white/10 backdrop-blur-md border-white/20 text-white">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shirt className="h-5 w-5" />
          {t("clothingRecommendations")}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {recommendations.map((rec, index) => (
            <div
              key={index}
              className={`${rec.color} border rounded-lg p-4 animate-in slide-in-from-left duration-500`}
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="flex items-center gap-3 mb-3">
                {rec.icon}
                <h3 className="font-semibold text-lg">{rec.title}</h3>
              </div>
              <ul className="space-y-2">
                {rec.items.map((item, i) => (
                  <li key={i} className="flex items-center gap-2 text-white/90">
                    <div className="h-1.5 w-1.5 rounded-full bg-white/60" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
