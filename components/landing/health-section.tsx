"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Heart, Thermometer, Wind, Droplets, AlertTriangle, Activity } from "lucide-react"
import { useApp } from "@/contexts/app-context"

export function HealthSection() {
  const { t } = useApp()

  const healthFeatures = [
    {
      icon: Thermometer,
      title: t("temperatureHealth"),
      description: t("temperatureHealthDesc"),
      color: "text-red-500",
      bgColor: "bg-red-500/10",
    },
    {
      icon: Wind,
      title: t("airQualityHealth"),
      description: t("airQualityHealthDesc"),
      color: "text-blue-500",
      bgColor: "bg-blue-500/10",
    },
    {
      icon: Droplets,
      title: t("humidityHealth"),
      description: t("humidityHealthDesc"),
      color: "text-cyan-500",
      bgColor: "bg-cyan-500/10",
    },
    {
      icon: Activity,
      title: t("diseasePrevalence"),
      description: t("diseasePrevalenceDesc"),
      color: "text-purple-500",
      bgColor: "bg-purple-500/10",
    },
  ]

  const commonDiseases = [
    { name: t("heatStroke"), conditions: t("heatStrokeConditions"), severity: "high" },
    { name: t("respiratoryIssues"), conditions: t("respiratoryConditions"), severity: "medium" },
    { name: t("coldFlu"), conditions: t("coldFluConditions"), severity: "medium" },
    { name: t("allergies"), conditions: t("allergiesConditions"), severity: "low" },
  ]

  return (
    <div className="space-y-8">
      <div className="text-center space-y-4 animate-slide-in-up">
        <div className="flex items-center justify-center gap-3">
          <Heart className="h-12 w-12 text-red-500 animate-pulse-glow" />
          <h2 className="text-4xl font-bold bg-gradient-to-r from-red-400 to-pink-400 bg-clip-text text-transparent">
            {t("healthSection")}
          </h2>
        </div>
        <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">{t("healthSectionDesc")}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {healthFeatures.map((feature, index) => (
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
            <AlertTriangle className="h-6 w-6 text-orange-500" />
            <div>
              <CardTitle>{t("weatherRelatedDiseases")}</CardTitle>
              <CardDescription>{t("weatherRelatedDiseasesDesc")}</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {commonDiseases.map((disease, index) => (
              <div
                key={index}
                className="p-4 rounded-lg border border-border bg-muted/30 hover:bg-muted/50 transition-colors"
              >
                <div className="flex items-start justify-between mb-2">
                  <h4 className="font-semibold">{disease.name}</h4>
                  <Badge
                    variant="outline"
                    className={
                      disease.severity === "high"
                        ? "bg-red-500/20 text-red-500"
                        : disease.severity === "medium"
                          ? "bg-yellow-500/20 text-yellow-500"
                          : "bg-blue-500/20 text-blue-500"
                    }
                  >
                    {disease.severity.toUpperCase()}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">{disease.conditions}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
