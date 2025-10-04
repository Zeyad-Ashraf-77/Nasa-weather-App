"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Code, Database, Cloud, Zap, ExternalLink, Copy, Check } from "lucide-react"
import { useApp } from "@/contexts/app-context"
import { Button } from "@/components/ui/button"
import { useState } from "react"

export function DeveloperSection() {
  const { t } = useApp()
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null)

  const apis = [
    {
      name: "NASA POWER API",
      description: t("nasaApiDesc"),
      endpoint: "https://power.larc.nasa.gov/api/temporal/daily/point",
      docs: "https://power.larc.nasa.gov/docs/",
      icon: Database,
      color: "text-blue-500",
      bgColor: "bg-blue-500/10",
      features: [t("nasaFeature1"), t("nasaFeature2"), t("nasaFeature3")],
    },
    {
      name: "Open-Meteo API",
      description: t("openMeteoApiDesc"),
      endpoint: "https://api.open-meteo.com/v1/forecast",
      docs: "https://open-meteo.com/en/docs",
      icon: Cloud,
      color: "text-cyan-500",
      bgColor: "bg-cyan-500/10",
      features: [t("openMeteoFeature1"), t("openMeteoFeature2"), t("openMeteoFeature3")],
    },
    {
      name: "OpenStreetMap Nominatim",
      description: t("nominatimApiDesc"),
      endpoint: "https://nominatim.openstreetmap.org/search",
      docs: "https://nominatim.org/release-docs/latest/api/Overview/",
      icon: Zap,
      color: "text-green-500",
      bgColor: "bg-green-500/10",
      features: [t("nominatimFeature1"), t("nominatimFeature2"), t("nominatimFeature3")],
    },
  ]

  const codeExamples = [
    {
      title: t("nasaExample"),
      language: "JavaScript",
      code: `// Fetch NASA POWER weather data
const response = await fetch(
  'https://power.larc.nasa.gov/api/temporal/daily/point?' +
  'parameters=T2M,RH2M,WS2M,ALLSKY_SFC_SW_DWN&' +
  'community=RE&longitude=31.2357&latitude=30.0444&' +
  'start=20240101&end=20240131&format=JSON'
);
const data = await response.json();`,
    },
    {
      title: t("openMeteoExample"),
      language: "JavaScript",
      code: `// Fetch Open-Meteo forecast data
const response = await fetch(
  'https://api.open-meteo.com/v1/forecast?' +
  'latitude=30.0444&longitude=31.2357&' +
  'hourly=temperature_2m,precipitation,windspeed_10m&' +
  'daily=temperature_2m_max,temperature_2m_min&' +
  'timezone=auto'
);
const data = await response.json();`,
    },
  ]

  const copyToClipboard = (text: string, index: number) => {
    navigator.clipboard.writeText(text)
    setCopiedIndex(index)
    setTimeout(() => setCopiedIndex(null), 2000)
  }

  return (
    <div className="space-y-8">
      <div className="text-center space-y-4 animate-slide-in-up">
        <div className="flex items-center justify-center gap-3">
          <Code className="h-12 w-12 text-purple-500 animate-pulse-glow" />
          <h2 className="text-4xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
            {t("developerSection")}
          </h2>
        </div>
        <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">{t("developerSectionDesc")}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {apis.map((api, index) => (
          <Card
            key={index}
            className="bg-card/80 backdrop-blur-sm border-border hover:scale-105 transition-transform duration-300 animate-slide-in-up"
            style={{ animationDelay: `${index * 0.1}s` }}
          >
            <CardHeader>
              <div className={`p-3 rounded-lg ${api.bgColor} w-fit mb-2 animate-pulse-glow`}>
                <api.icon className={`h-6 w-6 ${api.color}`} />
              </div>
              <div className="flex items-start justify-between gap-2">
                <CardTitle className="text-lg">{api.name}</CardTitle>
                <Badge variant="outline" className="bg-green-500/20 text-green-500">
                  {t("free")}
                </Badge>
              </div>
              <CardDescription>{api.description}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-xs text-muted-foreground mb-1">{t("endpoint")}</p>
                <code className="text-xs bg-muted px-2 py-1 rounded block overflow-x-auto">{api.endpoint}</code>
              </div>
              <div>
                <p className="text-xs font-medium mb-2">{t("features")}</p>
                <ul className="space-y-1">
                  {api.features.map((feature, fIndex) => (
                    <li key={fIndex} className="text-xs text-muted-foreground flex items-start gap-2">
                      <span className="text-primary mt-0.5">•</span>
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Button variant="outline" size="sm" className="w-full gap-2 bg-transparent" asChild>
                <a href={api.docs} target="_blank" rel="noopener noreferrer">
                  {t("viewDocs")}
                  <ExternalLink className="h-3 w-3" />
                </a>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="space-y-6">
        <h3 className="text-2xl font-bold text-center">{t("codeExamples")}</h3>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {codeExamples.map((example, index) => (
            <Card
              key={index}
              className="bg-card/80 backdrop-blur-sm border-border animate-slide-in-up"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">{example.title}</CardTitle>
                  <Badge variant="outline">{example.language}</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="relative">
                  <pre className="bg-muted p-4 rounded-lg overflow-x-auto text-xs">
                    <code>{example.code}</code>
                  </pre>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="absolute top-2 right-2"
                    onClick={() => copyToClipboard(example.code, index)}
                  >
                    {copiedIndex === index ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
