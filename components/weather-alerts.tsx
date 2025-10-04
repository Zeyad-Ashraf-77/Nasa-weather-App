"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { AlertTriangle, CloudLightning, Wind, Thermometer, Droplets, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useApp } from "@/contexts/app-context"
import type { WeatherData } from "@/lib/types"

interface WeatherAlertsProps {
  weatherData: WeatherData
}

interface WeatherAlert {
  id: string
  severity: "warning" | "danger" | "extreme"
  icon: React.ReactNode
  title: string
  description: string
  color: string
}

export function WeatherAlerts({ weatherData }: WeatherAlertsProps) {
  const { t } = useApp()
  const [alerts, setAlerts] = useState<WeatherAlert[]>([])
  const [dismissedAlerts, setDismissedAlerts] = useState<Set<string>>(new Set())

  useEffect(() => {
    const newAlerts: WeatherAlert[] = []

    // Extreme temperature alerts
    if (weatherData.temperature >= 40) {
      newAlerts.push({
        id: "extreme-heat",
        severity: "extreme",
        icon: <Thermometer className="h-5 w-5" />,
        title: t("extremeHeatAlert"),
        description: t("extremeHeatDescription"),
        color: "bg-red-500/20 border-red-500 text-red-100",
      })
    } else if (weatherData.temperature >= 35) {
      newAlerts.push({
        id: "high-heat",
        severity: "danger",
        icon: <Thermometer className="h-5 w-5" />,
        title: t("highHeatAlert"),
        description: t("highHeatDescription"),
        color: "bg-orange-500/20 border-orange-500 text-orange-100",
      })
    }

    if (weatherData.temperature <= -10) {
      newAlerts.push({
        id: "extreme-cold",
        severity: "extreme",
        icon: <Thermometer className="h-5 w-5" />,
        title: t("extremeColdAlert"),
        description: t("extremeColdDescription"),
        color: "bg-blue-500/20 border-blue-500 text-blue-100",
      })
    } else if (weatherData.temperature <= 0) {
      newAlerts.push({
        id: "freezing",
        severity: "warning",
        icon: <Thermometer className="h-5 w-5" />,
        title: t("freezingAlert"),
        description: t("freezingDescription"),
        color: "bg-cyan-500/20 border-cyan-500 text-cyan-100",
      })
    }

    // Wind alerts
    if (weatherData.windSpeed >= 20) {
      newAlerts.push({
        id: "extreme-wind",
        severity: "extreme",
        icon: <Wind className="h-5 w-5" />,
        title: t("extremeWindAlert"),
        description: t("extremeWindDescription"),
        color: "bg-purple-500/20 border-purple-500 text-purple-100",
      })
    } else if (weatherData.windSpeed >= 15) {
      newAlerts.push({
        id: "high-wind",
        severity: "danger",
        icon: <Wind className="h-5 w-5" />,
        title: t("highWindAlert"),
        description: t("highWindDescription"),
        color: "bg-indigo-500/20 border-indigo-500 text-indigo-100",
      })
    }

    // Precipitation alerts
    if (weatherData.precipitation >= 50) {
      newAlerts.push({
        id: "heavy-rain",
        severity: "extreme",
        icon: <Droplets className="h-5 w-5" />,
        title: t("heavyRainAlert"),
        description: t("heavyRainDescription"),
        color: "bg-blue-500/20 border-blue-500 text-blue-100",
      })
    } else if (weatherData.precipitation >= 20) {
      newAlerts.push({
        id: "moderate-rain",
        severity: "warning",
        icon: <Droplets className="h-5 w-5" />,
        title: t("moderateRainAlert"),
        description: t("moderateRainDescription"),
        color: "bg-sky-500/20 border-sky-500 text-sky-100",
      })
    }

    // Storm conditions
    if (weatherData.windSpeed >= 15 && weatherData.precipitation >= 10) {
      newAlerts.push({
        id: "storm",
        severity: "extreme",
        icon: <CloudLightning className="h-5 w-5" />,
        title: t("stormAlert"),
        description: t("stormDescription"),
        color: "bg-violet-500/20 border-violet-500 text-violet-100",
      })
    }

    setAlerts(newAlerts)
  }, [weatherData, t])

  const dismissAlert = (alertId: string) => {
    setDismissedAlerts((prev) => new Set([...prev, alertId]))
  }

  const visibleAlerts = alerts.filter((alert) => !dismissedAlerts.has(alert.id))

  if (visibleAlerts.length === 0) {
    return null
  }

  return (
    <Card className="bg-white/10 backdrop-blur-md border-white/20 text-white">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-yellow-400" />
          {t("weatherAlerts")} ({visibleAlerts.length})
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {visibleAlerts.map((alert, index) => (
            <Alert
              key={alert.id}
              className={`${alert.color} border-2 animate-in slide-in-from-right duration-500 relative`}
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <Button
                variant="ghost"
                size="icon"
                className="absolute top-2 right-2 h-6 w-6 hover:bg-white/20"
                onClick={() => dismissAlert(alert.id)}
              >
                <X className="h-4 w-4" />
              </Button>
              <div className="flex items-start gap-3">
                {alert.icon}
                <div className="flex-1">
                  <AlertTitle className="font-bold mb-1">{alert.title}</AlertTitle>
                  <AlertDescription className="text-sm opacity-90">{alert.description}</AlertDescription>
                </div>
              </div>
            </Alert>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
