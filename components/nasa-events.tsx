"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Flame, CloudRain, Wind, Waves, AlertCircle, Loader2, MapIcon } from "lucide-react"
import { EventMap } from "@/components/event-map"
import type { NASAEvent } from "@/lib/types"
import { fetchNASAEvents } from "@/lib/nasa-api"

interface NASAEventsProps {
  lat: number
  lon: number
}

const categoryConfig: Record<string, { icon: typeof Flame; color: string; bgColor: string; label: string }> = {
  wildfires: {
    icon: Flame,
    color: "text-orange-500",
    bgColor: "bg-orange-500/10",
    label: "Wildfire",
  },
  storms: {
    icon: Wind,
    color: "text-blue-500",
    bgColor: "bg-blue-500/10",
    label: "Storm",
  },
  floods: {
    icon: Waves,
    color: "text-cyan-500",
    bgColor: "bg-cyan-500/10",
    label: "Flood",
  },
  severeStorms: {
    icon: CloudRain,
    color: "text-purple-500",
    bgColor: "bg-purple-500/10",
    label: "Severe Storm",
  },
  default: {
    icon: AlertCircle,
    color: "text-yellow-500",
    bgColor: "bg-yellow-500/10",
    label: "Event",
  },
}

export function NASAEvents({ lat, lon }: NASAEventsProps) {
  const [events, setEvents] = useState<NASAEvent[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function loadEvents() {
      try {
        setLoading(true)
        setError(null)
        const nasaEvents = await fetchNASAEvents(lat, lon)
        setEvents(nasaEvents)
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load NASA events")
      } finally {
        setLoading(false)
      }
    }

    loadEvents()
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

  return (
    <div className="space-y-6">
      {/* Overview Card */}
      <Card className="bg-card/80 backdrop-blur-sm border-border">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-lg bg-primary/10">
                <MapIcon className="h-6 w-6 text-primary" />
              </div>
              <div>
                <CardTitle>Natural Events Near Location</CardTitle>
                <CardDescription>Active events from NASA EONET within 1000km radius</CardDescription>
              </div>
            </div>
            <Badge variant="outline" className="bg-primary/10 text-primary">
              {events.length} Active
            </Badge>
          </div>
        </CardHeader>
      </Card>

      {/* Map */}
      <Card className="bg-card/80 backdrop-blur-sm border-border overflow-hidden">
        <CardHeader>
          <CardTitle>Event Map</CardTitle>
          <CardDescription>Interactive map showing natural events and your location</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <EventMap events={events} centerLat={lat} centerLon={lon} />
        </CardContent>
      </Card>

      {/* Event List */}
      {events.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {events.map((event) => {
            const config = categoryConfig[event.category] || categoryConfig.default
            const Icon = config.icon

            return (
              <Card key={event.id} className={`bg-card/80 backdrop-blur-sm border-border ${config.bgColor}`}>
                <CardHeader className="pb-3">
                  <div className="flex items-start gap-3">
                    <div className={`p-2 rounded-lg ${config.bgColor}`}>
                      <Icon className={`h-5 w-5 ${config.color}`} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <CardTitle className="text-base leading-tight">{event.title}</CardTitle>
                        <Badge variant="outline" className={`${config.bgColor} ${config.color} border-0 shrink-0`}>
                          {config.label}
                        </Badge>
                      </div>
                      <CardDescription className="text-xs">
                        {new Date(event.date).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground leading-relaxed">{event.description}</p>
                </CardContent>
              </Card>
            )
          })}
        </div>
      ) : (
        <Card className="bg-card/80 backdrop-blur-sm border-border">
          <CardContent className="py-12 text-center">
            <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">No active natural events detected within 1000km of this location</p>
            <p className="text-sm text-muted-foreground mt-2">This is good news - the area appears to be safe</p>
          </CardContent>
        </Card>
      )}

      {/* Information Footer */}
      <Card className="bg-muted/50 border-border">
        <CardContent className="pt-6">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-muted-foreground mt-0.5" />
            <div className="text-sm text-muted-foreground leading-relaxed">
              <p className="font-medium text-foreground mb-1">About NASA EONET</p>
              <p>
                The Earth Observatory Natural Event Tracker (EONET) provides near real-time information about natural
                events including wildfires, storms, floods, volcanoes, and more. Data is sourced from multiple NASA
                satellites and ground-based sensors.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
