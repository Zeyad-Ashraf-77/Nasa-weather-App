"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Sprout, Wheat, Droplets, Sun, CloudRain, Leaf, AlertTriangle, CheckCircle2, Loader2 } from "lucide-react"
import { useApp } from "@/contexts/app-context"
import { useState, useEffect } from "react"
import { fetchEnhancedWeatherData } from "@/lib/enhanced-weather-api"

export function AgricultureSection() {
  const { t } = useApp()
  const [soilType, setSoilType] = useState<string>("")
  const [cropType, setCropType] = useState<string>("")
  const [showRecommendations, setShowRecommendations] = useState(false)
  const [weatherData, setWeatherData] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [recommendedCrops, setRecommendedCrops] = useState<string[]>([])

  useEffect(() => {
    const fetchWeather = async () => {
      setLoading(true)
      try {
        // Default to Cairo, Egypt coordinates
        const data = await fetchEnhancedWeatherData(30.0444, 31.2357, new Date())
        setWeatherData(data)
      } catch (error) {
        console.error("[v0] Failed to fetch weather data:", error)
      } finally {
        setLoading(false)
      }
    }
    fetchWeather()
  }, [])

  useEffect(() => {
    if (soilType && weatherData) {
      const crops = getWeatherBasedCropRecommendations(soilType, weatherData)
      setRecommendedCrops(crops)
    } else {
      setRecommendedCrops([])
    }
  }, [soilType, weatherData])

  const getWeatherBasedCropRecommendations = (soil: string, weather: any) => {
    if (!weather?.daily?.[0] || !weather?.agricultural) return []

    const today = weather.daily[0]
    const agData = weather.agricultural
    const temp = today.temperature || 0
    const precipitation = today.precipitation || 0
    const soilMoisture = agData.soilMoisture || 0
    const soilTemp = agData.soilTemperature || 0

    const recommendations: string[] = []

    // Soil-specific base crops
    const soilCropMatrix: Record<string, string[]> = {
      sandy: ["carrots", "radishes", "potatoes", "lettuce"],
      clay: ["broccoli", "cabbage", "beans", "peas"],
      loamy: ["wheat", "corn", "tomatoes", "vegetables", "citrus"],
      silty: ["vegetables", "wheat", "corn", "rice"],
    }

    const baseCrops = soilCropMatrix[soil] || []

    // Weather-based filtering and recommendations
    baseCrops.forEach((crop) => {
      let suitable = true

      // Temperature requirements
      if (crop === "wheat" && (temp < 10 || temp > 25)) suitable = false
      if (crop === "corn" && (temp < 15 || temp > 35)) suitable = false
      if (crop === "rice" && (temp < 20 || temp > 35)) suitable = false
      if (crop === "tomatoes" && (temp < 18 || temp > 30)) suitable = false
      if (crop === "citrus" && (temp < 15 || temp > 35)) suitable = false
      if (crop === "lettuce" && temp > 25) suitable = false
      if (crop === "carrots" && (temp < 10 || temp > 25)) suitable = false
      if (crop === "potatoes" && (temp < 10 || temp > 25)) suitable = false

      // Moisture requirements
      if ((crop === "rice" || crop === "vegetables") && soilMoisture < 0.3) suitable = false
      if ((crop === "carrots" || crop === "radishes") && soilMoisture > 0.5) suitable = false

      // Precipitation considerations
      if (crop === "wheat" && precipitation > 5) suitable = false
      if (crop === "rice" && precipitation < 2) suitable = false

      if (suitable) {
        recommendations.push(crop)
      }
    })

    // Add additional recommendations based on current conditions
    if (temp >= 20 && temp <= 30 && soilMoisture > 0.3 && !recommendations.includes("tomatoes")) {
      recommendations.push("tomatoes")
    }
    if (temp >= 15 && temp <= 25 && precipitation < 3 && !recommendations.includes("wheat")) {
      recommendations.push("wheat")
    }

    return recommendations.slice(0, 6) // Limit to top 6 recommendations
  }

  const getRecommendations = () => {
    if (!soilType || !cropType) return null

    const recommendations: { type: "success" | "warning" | "danger"; message: string }[] = []

    const soilCropMatrix: Record<string, string[]> = {
      sandy: ["carrots", "radishes", "potatoes", "lettuce"],
      clay: ["broccoli", "cabbage", "beans", "peas"],
      loamy: ["wheat", "corn", "tomatoes", "vegetables", "citrus"],
      silty: ["vegetables", "wheat", "corn", "rice"],
    }

    const compatibleCrops = soilCropMatrix[soilType] || []
    const isCompatible = compatibleCrops.includes(cropType)

    const isWeatherSuitable = recommendedCrops.includes(cropType)

    if (isCompatible && isWeatherSuitable) {
      recommendations.push({
        type: "success",
        message: t("soilCropWeatherIdeal"),
      })
    } else if (isCompatible && !isWeatherSuitable) {
      recommendations.push({
        type: "warning",
        message: t("soilCompatibleWeatherNotIdeal"),
      })
    } else if (!isCompatible && isWeatherSuitable) {
      recommendations.push({
        type: "warning",
        message: t("weatherGoodSoilNotIdeal"),
      })
    } else {
      recommendations.push({
        type: "danger",
        message: t("soilCropWeatherNotIdeal"),
      })
    }

    if (weatherData?.daily?.[0]) {
      const today = weatherData.daily[0]
      const temp = today.temperature || 0
      const precipitation = today.precipitation || 0

      if (temp > 30) {
        recommendations.push({
          type: "warning",
          message: t("highTempWarning"),
        })
      }
      if (precipitation > 10) {
        recommendations.push({
          type: "warning",
          message: t("highPrecipitationWarning"),
        })
      }
      if (weatherData.agricultural?.soilMoisture < 0.2) {
        recommendations.push({
          type: "warning",
          message: t("lowSoilMoistureWarning"),
        })
      }
    }

    return recommendations
  }

  const recommendations = showRecommendations ? getRecommendations() : null

  const agricultureFeatures = [
    {
      icon: Wheat,
      title: t("cropRecommendations"),
      description: t("cropRecommendationsDesc"),
      color: "text-amber-500",
      bgColor: "bg-amber-500/10",
    },
    {
      icon: Droplets,
      title: t("soilMoisture"),
      description: t("soilMoistureDesc"),
      color: "text-blue-500",
      bgColor: "bg-blue-500/10",
    },
    {
      icon: Sun,
      title: t("plantingSchedule"),
      description: t("plantingScheduleDesc"),
      color: "text-orange-500",
      bgColor: "bg-orange-500/10",
    },
    {
      icon: CloudRain,
      title: t("irrigationAdvice"),
      description: t("irrigationAdviceDesc"),
      color: "text-cyan-500",
      bgColor: "bg-cyan-500/10",
    },
  ]

  const soilTypes = [
    { name: t("sandySoil"), crops: t("sandySoilCrops"), icon: "🏖️" },
    { name: t("claySoil"), crops: t("claySoilCrops"), icon: "🧱" },
    { name: t("loamySoil"), crops: t("loamySoilCrops"), icon: "🌱" },
    { name: t("siltySoil"), crops: t("siltySoilCrops"), icon: "💧" },
  ]

  const getCropName = (crop: string) => {
    const cropMap: Record<string, string> = {
      wheat: t("wheat"),
      corn: t("corn"),
      rice: t("rice"),
      tomatoes: t("tomatoes"),
      citrus: t("citrusFruits"),
      vegetables: t("vegetables"),
      carrots: t("carrots"),
      potatoes: t("potatoes"),
      broccoli: t("broccoli"),
      cabbage: t("cabbage"),
      beans: t("beans"),
      lettuce: t("lettuce"),
      radishes: t("radishes"),
      peas: t("peas"),
    }
    return cropMap[crop] || crop
  }

  return (
    <div className="space-y-8">
      <div className="text-center space-y-4 animate-slide-in-up">
        <div className="flex items-center justify-center gap-3">
          <Sprout className="h-12 w-12 text-green-500 animate-pulse-glow" />
          <h2 className="text-4xl font-bold bg-gradient-to-r from-green-400 to-emerald-400 bg-clip-text text-transparent">
            {t("agricultureSection")}
          </h2>
        </div>
        <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">{t("agricultureSectionDesc")}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {agricultureFeatures.map((feature, index) => (
          <Card
            key={index}
            className="bg-card/80 backdrop-blur-sm border-border hover:scale-105 transition-transform duration-300 animate-slide-in-up"
            style={{ animationDelay: `${index * 0.1}s` }}
          >
            <CardHeader>
              <div className={`p-3 rounded-lg ${feature.bgColor} w-fit mb-2 animate-pulse-glow`}>
                <feature.icon className={`h-6 w-6 ${feature.color}`} />
              </div>
              <CardTitle className="text-lg">{feature.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground leading-relaxed">{feature.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="bg-card/80 backdrop-blur-sm border-border animate-slide-in-up">
        <CardHeader>
          <div className="flex items-center gap-3">
            <Leaf className="h-6 w-6 text-green-500" />
            <div>
              <CardTitle>{t("personalizedRecommendations")}</CardTitle>
              <CardDescription>{t("personalizedRecommendationsDesc")}</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {loading && (
            <div className="flex items-center justify-center gap-2 text-muted-foreground">
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>{t("loadingWeather")}</span>
            </div>
          )}

          {soilType && recommendedCrops.length > 0 && (
            <div className="p-4 rounded-lg bg-green-500/10 border border-green-500/30">
              <h4 className="font-semibold flex items-center gap-2 mb-3">
                <Sun className="h-5 w-5 text-green-500" />
                {t("recommendedCropsToday")}
              </h4>
              <div className="flex flex-wrap gap-2">
                {recommendedCrops.map((crop) => (
                  <span
                    key={crop}
                    className="px-3 py-1 rounded-full bg-green-500/20 text-green-700 dark:text-green-300 text-sm font-medium"
                  >
                    {getCropName(crop)}
                  </span>
                ))}
              </div>
              <p className="text-xs text-muted-foreground mt-2">{t("basedOnCurrentWeather")}</p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">{t("selectSoilType")}</label>
              <Select value={soilType} onValueChange={setSoilType}>
                <SelectTrigger>
                  <SelectValue placeholder={t("chooseSoilType")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sandy">🏖️ {t("sandySoil")}</SelectItem>
                  <SelectItem value="clay">🧱 {t("claySoil")}</SelectItem>
                  <SelectItem value="loamy">🌱 {t("loamySoil")}</SelectItem>
                  <SelectItem value="silty">💧 {t("siltySoil")}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">{t("selectCropType")}</label>
              <Select value={cropType} onValueChange={setCropType}>
                <SelectTrigger>
                  <SelectValue placeholder={t("chooseCropType")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="wheat">{t("wheat")}</SelectItem>
                  <SelectItem value="corn">{t("corn")}</SelectItem>
                  <SelectItem value="rice">{t("rice")}</SelectItem>
                  <SelectItem value="tomatoes">{t("tomatoes")}</SelectItem>
                  <SelectItem value="citrus">{t("citrusFruits")}</SelectItem>
                  <SelectItem value="vegetables">{t("vegetables")}</SelectItem>
                  <SelectItem value="carrots">{t("carrots")}</SelectItem>
                  <SelectItem value="potatoes">{t("potatoes")}</SelectItem>
                  <SelectItem value="broccoli">{t("broccoli")}</SelectItem>
                  <SelectItem value="cabbage">{t("cabbage")}</SelectItem>
                  <SelectItem value="beans">{t("beans")}</SelectItem>
                  <SelectItem value="lettuce">{t("lettuce")}</SelectItem>
                  <SelectItem value="radishes">{t("radishes")}</SelectItem>
                  <SelectItem value="peas">{t("peas")}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <Button
            onClick={() => setShowRecommendations(true)}
            disabled={!soilType || !cropType}
            className="w-full bg-green-500 hover:bg-green-600 text-white"
          >
            {t("getRecommendations")}
          </Button>

          {recommendations && recommendations.length > 0 && (
            <div className="space-y-3 pt-4 border-t border-border">
              <h4 className="font-semibold flex items-center gap-2">
                <Leaf className="h-5 w-5 text-green-500" />
                {t("yourRecommendations")}
              </h4>
              {recommendations.map((rec, index) => (
                <div
                  key={index}
                  className={`p-4 rounded-lg border ${
                    rec.type === "success"
                      ? "bg-green-500/10 border-green-500/30"
                      : rec.type === "warning"
                        ? "bg-yellow-500/10 border-yellow-500/30"
                        : "bg-red-500/10 border-red-500/30"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {rec.type === "success" ? (
                      <CheckCircle2 className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />
                    ) : (
                      <AlertTriangle
                        className={`h-5 w-5 flex-shrink-0 mt-0.5 ${rec.type === "warning" ? "text-yellow-500" : "text-red-500"}`}
                      />
                    )}
                    <p className="text-sm leading-relaxed">{rec.message}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="bg-card/80 backdrop-blur-sm border-border animate-slide-in-up">
        <CardHeader>
          <div className="flex items-center gap-3">
            <Leaf className="h-6 w-6 text-green-500" />
            <div>
              <CardTitle>{t("soilBasedRecommendations")}</CardTitle>
              <CardDescription>{t("soilBasedRecommendationsDesc")}</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {soilTypes.map((soil, index) => (
              <div
                key={index}
                className="p-4 rounded-lg border border-border bg-muted/30 hover:bg-muted/50 transition-colors"
              >
                <div className="flex items-start gap-3 mb-2">
                  <span className="text-2xl">{soil.icon}</span>
                  <div className="flex-1">
                    <h4 className="font-semibold mb-1">{soil.name}</h4>
                    <p className="text-sm text-muted-foreground">{soil.crops}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
