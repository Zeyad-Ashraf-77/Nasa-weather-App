"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { AlertTriangle, Info, AlertCircle, Loader2, Sprout, Wheat, Droplets, Wind, Sun, CloudRain } from "lucide-react"
import type { FarmerWarning } from "@/lib/types"
import { fetchNASAWeatherData } from "@/lib/nasa-api"
import { generateFarmerWarnings } from "@/lib/farmer-rules"
import { useApp } from "@/contexts/app-context"

interface FarmerWarningsProps {
  lat: number
  lon: number
}

const severityConfig = {
  LOW: {
    icon: Info,
    color: "text-blue-500",
    bgColor: "bg-blue-500/10",
    borderColor: "border-blue-500/20",
    badge: "bg-blue-500/20 text-blue-500",
  },
  MEDIUM: {
    icon: AlertCircle,
    color: "text-yellow-500",
    bgColor: "bg-yellow-500/10",
    borderColor: "border-yellow-500/20",
    badge: "bg-yellow-500/20 text-yellow-500",
  },
  HIGH: {
    icon: AlertTriangle,
    color: "text-red-500",
    bgColor: "bg-red-500/10",
    borderColor: "border-red-500/20",
    badge: "bg-red-500/20 text-red-500",
  },
}

const FarmingIllustration = ({ type }: { type: string }) => {
  if (type.includes("Flood") || type.includes("Rain")) {
    return (
      <svg className="w-24 h-24 mx-auto mb-4" viewBox="0 0 100 100" fill="none">
        {/* Cute plant in rain */}
        <ellipse cx="50" cy="85" rx="20" ry="8" fill="#8B4513" />
        <rect x="47" y="60" width="6" height="25" fill="#228B22" />
        <ellipse cx="50" cy="50" rx="15" ry="12" fill="#32CD32" />
        <circle cx="45" cy="48" r="2" fill="#006400" />
        <circle cx="55" cy="48" r="2" fill="#006400" />
        {/* Rain drops */}
        <path d="M 25 20 L 23 30 Q 25 32 27 30 Z" fill="#4A90E2" />
        <path d="M 50 15 L 48 25 Q 50 27 52 25 Z" fill="#4A90E2" />
        <path d="M 75 20 L 73 30 Q 75 32 77 30 Z" fill="#4A90E2" />
        <path d="M 35 35 L 33 45 Q 35 47 37 45 Z" fill="#4A90E2" />
        <path d="M 65 35 L 63 45 Q 65 47 67 45 Z" fill="#4A90E2" />
      </svg>
    )
  }

  if (type.includes("Wind")) {
    return (
      <svg className="w-24 h-24 mx-auto mb-4" viewBox="0 0 100 100" fill="none">
        {/* Plant bending in wind */}
        <ellipse cx="50" cy="85" rx="20" ry="8" fill="#8B4513" />
        <path d="M 50 85 Q 60 70 65 50" stroke="#228B22" strokeWidth="6" fill="none" />
        <ellipse cx="68" cy="45" rx="12" ry="15" fill="#32CD32" transform="rotate(20 68 45)" />
        {/* Wind lines */}
        <path d="M 10 30 Q 20 28 30 30" stroke="#87CEEB" strokeWidth="3" strokeLinecap="round" />
        <path d="M 15 45 Q 25 43 35 45" stroke="#87CEEB" strokeWidth="3" strokeLinecap="round" />
        <path d="M 10 60 Q 20 58 30 60" stroke="#87CEEB" strokeWidth="3" strokeLinecap="round" />
      </svg>
    )
  }

  if (type.includes("Frost") || type.includes("Cold")) {
    return (
      <svg className="w-24 h-24 mx-auto mb-4" viewBox="0 0 100 100" fill="none">
        {/* Plant with frost/snowflakes */}
        <ellipse cx="50" cy="85" rx="20" ry="8" fill="#8B4513" />
        <rect x="47" y="60" width="6" height="25" fill="#228B22" />
        <ellipse cx="50" cy="50" rx="15" ry="12" fill="#32CD32" />
        {/* Snowflakes */}
        <g transform="translate(25, 25)">
          <line x1="0" y1="-8" x2="0" y2="8" stroke="#B0E0E6" strokeWidth="2" />
          <line x1="-8" y1="0" x2="8" y2="0" stroke="#B0E0E6" strokeWidth="2" />
          <line x1="-6" y1="-6" x2="6" y2="6" stroke="#B0E0E6" strokeWidth="2" />
          <line x1="-6" y1="6" x2="6" y2="-6" stroke="#B0E0E6" strokeWidth="2" />
        </g>
        <g transform="translate(75, 30)">
          <line x1="0" y1="-6" x2="0" y2="6" stroke="#B0E0E6" strokeWidth="2" />
          <line x1="-6" y1="0" x2="6" y2="0" stroke="#B0E0E6" strokeWidth="2" />
        </g>
        <g transform="translate(70, 60)">
          <line x1="0" y1="-5" x2="0" y2="5" stroke="#B0E0E6" strokeWidth="2" />
          <line x1="-5" y1="0" x2="5" y2="0" stroke="#B0E0E6" strokeWidth="2" />
        </g>
      </svg>
    )
  }

  if (type.includes("Heat") || type.includes("Drought")) {
    return (
      <svg className="w-24 h-24 mx-auto mb-4" viewBox="0 0 100 100" fill="none">
        {/* Wilting plant with sun */}
        <ellipse cx="50" cy="85" rx="20" ry="8" fill="#8B4513" />
        <path d="M 50 85 Q 45 70 42 60" stroke="#9ACD32" strokeWidth="6" fill="none" />
        <ellipse cx="40" cy="55" rx="10" ry="8" fill="#9ACD32" />
        {/* Hot sun */}
        <circle cx="75" cy="25" r="12" fill="#FF6347" />
        <line x1="75" y1="10" x2="75" y2="5" stroke="#FF6347" strokeWidth="2" />
        <line x1="90" y1="25" x2="95" y2="25" stroke="#FF6347" strokeWidth="2" />
        <line x1="85" y1="15" x2="89" y2="11" stroke="#FF6347" strokeWidth="2" />
        <line x1="85" y1="35" x2="89" y2="39" stroke="#FF6347" strokeWidth="2" />
        {/* Heat waves */}
        <path d="M 20 50 Q 25 48 30 50 Q 35 52 40 50" stroke="#FFA500" strokeWidth="2" fill="none" />
        <path d="M 20 65 Q 25 63 30 65 Q 35 67 40 65" stroke="#FFA500" strokeWidth="2" fill="none" />
      </svg>
    )
  }

  // Default happy plant
  return (
    <svg className="w-24 h-24 mx-auto mb-4" viewBox="0 0 100 100" fill="none">
      <ellipse cx="50" cy="85" rx="20" ry="8" fill="#8B4513" />
      <rect x="47" y="55" width="6" height="30" fill="#228B22" />
      <ellipse cx="50" cy="45" rx="18" ry="15" fill="#32CD32" />
      <circle cx="44" cy="43" r="2" fill="#006400" />
      <circle cx="56" cy="43" r="2" fill="#006400" />
      <path d="M 44 48 Q 50 52 56 48" stroke="#006400" strokeWidth="2" fill="none" />
      {/* Sparkles */}
      <circle cx="25" cy="35" r="2" fill="#FFD700" />
      <circle cx="75" cy="35" r="2" fill="#FFD700" />
      <circle cx="30" cy="55" r="2" fill="#FFD700" />
      <circle cx="70" cy="55" r="2" fill="#FFD700" />
    </svg>
  )
}

export function FarmerWarnings({ lat, lon }: FarmerWarningsProps) {
  const [warnings, setWarnings] = useState<FarmerWarning[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedCrop, setSelectedCrop] = useState("general")
  const { t } = useApp()

  const cropTypes = [
    { value: "general", label: t("generalCrops") },
    { value: "wheat", label: t("wheat") },
    { value: "corn", label: t("corn") },
    { value: "rice", label: t("rice") },
    { value: "tomatoes", label: t("tomatoes") },
    { value: "citrus", label: t("citrusFruits") },
    { value: "vegetables", label: t("vegetables") },
  ]

  useEffect(() => {
    async function loadWarnings() {
      try {
        setLoading(true)
        setError(null)
        const weatherData = await fetchNASAWeatherData(lat, lon)
        const latestWeather = weatherData[weatherData.length - 1]
        const farmerWarnings = generateFarmerWarnings(latestWeather, selectedCrop)
        setWarnings(farmerWarnings)
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load farmer warnings")
      } finally {
        setLoading(false)
      }
    }

    loadWarnings()
  }, [lat, lon, selectedCrop])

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

  const highestSeverity = warnings.reduce(
    (max, warning) => {
      const levels = ["LOW", "MEDIUM", "HIGH"]
      return levels.indexOf(warning.severity) > levels.indexOf(max) ? warning.severity : max
    },
    "LOW" as FarmerWarning["severity"],
  )

  return (
    <div className="space-y-6">
      {/* Crop Selection Card */}
      <Card className="bg-card/80 backdrop-blur-sm border-border animate-slide-in-up">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`p-3 rounded-lg ${severityConfig[highestSeverity].bgColor} animate-pulse-glow`}>
                <Sprout className={`h-6 w-6 ${severityConfig[highestSeverity].color}`} />
              </div>
              <div>
                <CardTitle>{t("agriculturalWarnings")}</CardTitle>
                <CardDescription>{t("weatherBasedFarmingGuidance")}</CardDescription>
              </div>
            </div>
            <Badge className={severityConfig[highestSeverity].badge}>
              {highestSeverity} {t("riskLevel")}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center gap-3 mb-4">
              <Wheat className="h-5 w-5 text-primary/60 animate-float" />
              <Droplets className="h-5 w-5 text-accent/60 animate-float animate-delay-100" />
              <Sun className="h-5 w-5 text-primary/60 animate-float animate-delay-200" />
              <Wind className="h-5 w-5 text-accent/60 animate-float animate-delay-300" />
              <CloudRain className="h-5 w-5 text-primary/60 animate-float animate-delay-400" />
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">{t("selectCropType")}</label>
              <Select value={selectedCrop} onValueChange={setSelectedCrop}>
                <SelectTrigger className="w-full md:w-[280px]">
                  <SelectValue placeholder={t("selectCropType")} />
                </SelectTrigger>
                <SelectContent>
                  {cropTypes.map((crop) => (
                    <SelectItem key={crop.value} value={crop.value}>
                      {crop.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <p className="text-sm text-muted-foreground">
              {warnings.length} {t("warningsDetected")}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Warning Cards */}
      <div className="grid grid-cols-1 gap-4">
        {warnings.map((warning, index) => {
          const config = severityConfig[warning.severity]
          const Icon = config.icon

          return (
            <Card
              key={index}
              className={`bg-card/80 backdrop-blur-sm border ${config.borderColor} animate-slide-in-up hover:scale-[1.02] transition-transform duration-300`}
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <CardHeader className="pb-3">
                <FarmingIllustration type={warning.title} />
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 flex-1">
                    <div className={`p-2 rounded-lg ${config.bgColor} mt-0.5 animate-pulse-glow`}>
                      <Icon className={`h-5 w-5 ${config.color}`} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <CardTitle className="text-base">{warning.title}</CardTitle>
                        <Badge className={config.badge} variant="outline">
                          {warning.severity}
                        </Badge>
                      </div>
                      <CardDescription>{warning.message}</CardDescription>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <p className="text-sm font-medium text-foreground">{t("recommendations")}</p>
                  <ul className="space-y-1.5">
                    {warning.recommendations.map((rec, recIndex) => (
                      <li key={recIndex} className="text-sm text-muted-foreground flex items-start gap-2">
                        <span className="text-primary mt-1">•</span>
                        <span className="flex-1">{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Information Footer */}
      <Card className="bg-muted/50 border-border">
        <CardContent className="pt-6">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-muted-foreground mt-0.5" />
            <div className="text-sm text-muted-foreground leading-relaxed">
              <p className="font-medium text-foreground mb-1">{t("aboutAgriculturalWarnings")}</p>
              <p>{t("agriculturalWarningsDisclaimer")}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
