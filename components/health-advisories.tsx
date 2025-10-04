"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import {
  AlertTriangle,
  CheckCircle2,
  AlertCircle,
  XCircle,
  Loader2,
  Heart,
  Thermometer,
  Wind,
  Sun,
  Droplets,
} from "lucide-react"
import type { HealthAdvisory } from "@/lib/types"
import { fetchNASAWeatherData } from "@/lib/nasa-api"
import { generateHealthAdvisories } from "@/lib/health-rules"
import { useApp } from "@/contexts/app-context"

interface HealthAdvisoriesProps {
  lat: number
  lon: number
}

const severityConfig = {
  OK: {
    icon: CheckCircle2,
    color: "text-green-500",
    bgColor: "bg-green-500/10",
    borderColor: "border-green-500/20",
    badge: "bg-green-500/20 text-green-500",
  },
  CAUTION: {
    icon: AlertCircle,
    color: "text-yellow-500",
    bgColor: "bg-yellow-500/10",
    borderColor: "border-yellow-500/20",
    badge: "bg-yellow-500/20 text-yellow-500",
  },
  ALERT: {
    icon: AlertTriangle,
    color: "text-orange-500",
    bgColor: "bg-orange-500/10",
    borderColor: "border-orange-500/20",
    badge: "bg-orange-500/20 text-orange-500",
  },
  DANGER: {
    icon: XCircle,
    color: "text-red-500",
    bgColor: "bg-red-500/10",
    borderColor: "border-red-500/20",
    badge: "bg-red-500/20 text-red-500",
  },
}

const HealthIllustration = ({ type }: { type: string }) => {
  if (type.includes("Temperature") || type.includes("Heat")) {
    return (
      <svg className="w-24 h-24 mx-auto mb-4" viewBox="0 0 100 100" fill="none">
        {/* Cute sun character */}
        <circle cx="50" cy="50" r="25" fill="#FFD700" />
        <circle cx="42" cy="45" r="3" fill="#FF6B35" />
        <circle cx="58" cy="45" r="3" fill="#FF6B35" />
        <path d="M 40 58 Q 50 65 60 58" stroke="#FF6B35" strokeWidth="2" fill="none" />
        {/* Sun rays */}
        <line x1="50" y1="15" x2="50" y2="5" stroke="#FFD700" strokeWidth="3" strokeLinecap="round" />
        <line x1="50" y1="85" x2="50" y2="95" stroke="#FFD700" strokeWidth="3" strokeLinecap="round" />
        <line x1="15" y1="50" x2="5" y2="50" stroke="#FFD700" strokeWidth="3" strokeLinecap="round" />
        <line x1="85" y1="50" x2="95" y2="50" stroke="#FFD700" strokeWidth="3" strokeLinecap="round" />
        <line x1="25" y1="25" x2="18" y2="18" stroke="#FFD700" strokeWidth="3" strokeLinecap="round" />
        <line x1="75" y1="75" x2="82" y2="82" stroke="#FFD700" strokeWidth="3" strokeLinecap="round" />
        <line x1="75" y1="25" x2="82" y2="18" stroke="#FFD700" strokeWidth="3" strokeLinecap="round" />
        <line x1="25" y1="75" x2="18" y2="82" stroke="#FFD700" strokeWidth="3" strokeLinecap="round" />
      </svg>
    )
  }

  if (type.includes("Wind")) {
    return (
      <svg className="w-24 h-24 mx-auto mb-4" viewBox="0 0 100 100" fill="none">
        {/* Cute wind character */}
        <ellipse cx="50" cy="50" rx="30" ry="25" fill="#87CEEB" />
        <circle cx="42" cy="45" r="3" fill="#4A90E2" />
        <circle cx="58" cy="45" r="3" fill="#4A90E2" />
        <path d="M 40 55 Q 50 60 60 55" stroke="#4A90E2" strokeWidth="2" fill="none" />
        {/* Wind lines */}
        <path d="M 15 30 Q 20 28 25 30" stroke="#B0E0E6" strokeWidth="2" strokeLinecap="round" />
        <path d="M 75 35 Q 80 33 85 35" stroke="#B0E0E6" strokeWidth="2" strokeLinecap="round" />
        <path d="M 10 50 Q 15 48 20 50" stroke="#B0E0E6" strokeWidth="2" strokeLinecap="round" />
        <path d="M 80 55 Q 85 53 90 55" stroke="#B0E0E6" strokeWidth="2" strokeLinecap="round" />
        <path d="M 15 70 Q 20 68 25 70" stroke="#B0E0E6" strokeWidth="2" strokeLinecap="round" />
      </svg>
    )
  }

  if (type.includes("UV") || type.includes("Solar")) {
    return (
      <svg className="w-24 h-24 mx-auto mb-4" viewBox="0 0 100 100" fill="none">
        {/* Cute sun with sunglasses */}
        <circle cx="50" cy="50" r="25" fill="#FFA500" />
        {/* Sunglasses */}
        <rect x="35" y="42" width="12" height="8" rx="4" fill="#333" />
        <rect x="53" y="42" width="12" height="8" rx="4" fill="#333" />
        <line x1="47" y1="46" x2="53" y2="46" stroke="#333" strokeWidth="2" />
        <path d="M 42 58 Q 50 63 58 58" stroke="#FF6B35" strokeWidth="2" fill="none" />
        {/* Rays */}
        <line x1="50" y1="15" x2="50" y2="5" stroke="#FFA500" strokeWidth="3" strokeLinecap="round" />
        <line x1="50" y1="85" x2="50" y2="95" stroke="#FFA500" strokeWidth="3" strokeLinecap="round" />
        <line x1="15" y1="50" x2="5" y2="50" stroke="#FFA500" strokeWidth="3" strokeLinecap="round" />
        <line x1="85" y1="50" x2="95" y2="50" stroke="#FFA500" strokeWidth="3" strokeLinecap="round" />
      </svg>
    )
  }

  if (type.includes("Rain") || type.includes("Precipitation")) {
    return (
      <svg className="w-24 h-24 mx-auto mb-4" viewBox="0 0 100 100" fill="none">
        {/* Cute rain cloud */}
        <ellipse cx="50" cy="35" rx="25" ry="18" fill="#B0C4DE" />
        <circle cx="35" cy="35" r="15" fill="#B0C4DE" />
        <circle cx="65" cy="35" r="15" fill="#B0C4DE" />
        <circle cx="42" cy="30" r="2" fill="#4682B4" />
        <circle cx="58" cy="30" r="2" fill="#4682B4" />
        <path d="M 42 38 Q 50 42 58 38" stroke="#4682B4" strokeWidth="2" fill="none" />
        {/* Rain drops */}
        <path d="M 35 55 L 33 65 Q 35 67 37 65 Z" fill="#4A90E2" />
        <path d="M 50 60 L 48 70 Q 50 72 52 70 Z" fill="#4A90E2" />
        <path d="M 65 55 L 63 65 Q 65 67 67 65 Z" fill="#4A90E2" />
        <path d="M 42 70 L 40 80 Q 42 82 44 80 Z" fill="#4A90E2" />
        <path d="M 58 70 L 56 80 Q 58 82 60 80 Z" fill="#4A90E2" />
      </svg>
    )
  }

  // Default happy character
  return (
    <svg className="w-24 h-24 mx-auto mb-4" viewBox="0 0 100 100" fill="none">
      <circle cx="50" cy="50" r="30" fill="#90EE90" />
      <circle cx="40" cy="45" r="4" fill="#228B22" />
      <circle cx="60" cy="45" r="4" fill="#228B22" />
      <path d="M 35 55 Q 50 65 65 55" stroke="#228B22" strokeWidth="3" fill="none" strokeLinecap="round" />
      {/* Happy sparkles */}
      <circle cx="25" cy="30" r="2" fill="#FFD700" />
      <circle cx="75" cy="30" r="2" fill="#FFD700" />
      <circle cx="20" cy="50" r="2" fill="#FFD700" />
      <circle cx="80" cy="50" r="2" fill="#FFD700" />
    </svg>
  )
}

export function HealthAdvisories({ lat, lon }: HealthAdvisoriesProps) {
  const [advisories, setAdvisories] = useState<HealthAdvisory[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { t } = useApp()

  useEffect(() => {
    async function loadAdvisories() {
      try {
        setLoading(true)
        setError(null)
        const weatherData = await fetchNASAWeatherData(lat, lon)
        const latestWeather = weatherData[weatherData.length - 1]
        const healthAdvisories = generateHealthAdvisories(latestWeather)
        setAdvisories(healthAdvisories)
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load health advisories")
      } finally {
        setLoading(false)
      }
    }

    loadAdvisories()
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

  const highestSeverity = advisories.reduce(
    (max, advisory) => {
      const levels = ["OK", "CAUTION", "ALERT", "DANGER"]
      return levels.indexOf(advisory.level) > levels.indexOf(max) ? advisory.level : max
    },
    "OK" as HealthAdvisory["level"],
  )

  return (
    <div className="space-y-6">
      {/* Overall Status Card */}
      <Card className="bg-card/80 backdrop-blur-sm border-border animate-slide-in-up">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`p-3 rounded-lg ${severityConfig[highestSeverity].bgColor} animate-pulse-glow`}>
                <Heart className={`h-6 w-6 ${severityConfig[highestSeverity].color}`} />
              </div>
              <div>
                <CardTitle>{t("healthStatusOverview")}</CardTitle>
                <CardDescription>{t("basedOnCurrentWeather")}</CardDescription>
              </div>
            </div>
            <Badge className={severityConfig[highestSeverity].badge}>{highestSeverity}</Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4 mb-4">
            <div className="flex gap-2">
              <Thermometer className="h-5 w-5 text-primary/60 animate-float" />
              <Wind className="h-5 w-5 text-accent/60 animate-float animate-delay-100" />
              <Sun className="h-5 w-5 text-primary/60 animate-float animate-delay-200" />
              <Droplets className="h-5 w-5 text-accent/60 animate-float animate-delay-300" />
            </div>
          </div>
          <p className="text-sm text-muted-foreground">
            {highestSeverity === "OK" && t("weatherFavorable")}
            {highestSeverity === "CAUTION" && t("weatherCaution")}
            {highestSeverity === "ALERT" && t("weatherAlert")}
            {highestSeverity === "DANGER" && t("weatherDanger")}
          </p>
        </CardContent>
      </Card>

      {/* Individual Advisories */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {advisories.map((advisory, index) => {
          const config = severityConfig[advisory.level]
          const Icon = config.icon

          return (
            <Card
              key={index}
              className={`bg-card/80 backdrop-blur-sm border ${config.borderColor} ${config.bgColor} animate-slide-in-up hover:scale-105 transition-transform duration-300`}
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <CardHeader className="pb-3">
                <HealthIllustration type={advisory.title} />
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 flex-1">
                    <div className="animate-pulse-glow">
                      <Icon className={`h-5 w-5 mt-0.5 ${config.color}`} />
                    </div>
                    <div className="flex-1">
                      <CardTitle className="text-base">{advisory.title}</CardTitle>
                      <Badge className={`${config.badge} mt-2`} variant="outline">
                        {advisory.level}
                      </Badge>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-foreground leading-relaxed">{advisory.message}</p>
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
              <p className="font-medium text-foreground mb-1">{t("aboutHealthAdvisories")}</p>
              <p>{t("healthAdvisoriesDisclaimer")}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
