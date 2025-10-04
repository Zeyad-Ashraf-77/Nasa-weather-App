"use client"

import { useEffect, useRef, useState } from "react"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { NASAEvent } from "@/lib/types"

interface EventMapProps {
  events: NASAEvent[]
  centerLat: number
  centerLon: number
}

export function EventMap({ events, centerLat, centerLon }: EventMapProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const mapInstanceRef = useRef<any>(null)
  const [mapLayer, setMapLayer] = useState<"street" | "satellite">("street")

  useEffect(() => {
    if (typeof window === "undefined" || !mapRef.current) return

    // Dynamically import Leaflet only on client side
    import("leaflet").then((L) => {
      // Clean up existing map
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove()
      }

      // Create map
      const map = L.map(mapRef.current).setView([centerLat, centerLon], 5)
      mapInstanceRef.current = map

      let tileLayer

      if (mapLayer === "satellite") {
        // NASA GIBS satellite imagery - MODIS Terra True Color
        const today = new Date()
        const dateString = today.toISOString().split("T")[0]

        tileLayer = L.tileLayer(
          `https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/MODIS_Terra_CorrectedReflectance_TrueColor/default/${dateString}/GoogleMapsCompatible_Level9/{z}/{y}/{x}.jpg`,
          {
            attribution:
              'Imagery provided by NASA GIBS | &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
            maxZoom: 9,
            tileSize: 256,
          },
        )
      } else {
        // Standard OpenStreetMap
        tileLayer = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
          maxZoom: 19,
        })
      }

      tileLayer.addTo(map)

      // Add marker for user location
      const userIcon = L.divIcon({
        className: "custom-marker",
        html: `<div style="background: hsl(var(--primary)); width: 24px; height: 24px; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 8px rgba(0,0,0,0.3);"></div>`,
        iconSize: [24, 24],
        iconAnchor: [12, 12],
      })

      L.marker([centerLat, centerLon], { icon: userIcon }).addTo(map).bindPopup("<b>Your Location</b>")

      // Add markers for events
      events.forEach((event) => {
        if (event.coordinates.length > 0) {
          const [lon, lat] = event.coordinates[0]

          // Determine color based on category
          const categoryColors: Record<string, string> = {
            wildfires: "#f97316",
            storms: "#3b82f6",
            floods: "#06b6d4",
            severeStorms: "#a855f7",
            default: "#eab308",
          }

          const color = categoryColors[event.category] || categoryColors.default

          const eventIcon = L.divIcon({
            className: "custom-marker",
            html: `<div style="background: ${color}; width: 20px; height: 20px; border-radius: 50%; border: 2px solid white; box-shadow: 0 2px 6px rgba(0,0,0,0.3);"></div>`,
            iconSize: [20, 20],
            iconAnchor: [10, 10],
          })

          L.marker([lat, lon], { icon: eventIcon }).addTo(map).bindPopup(`<b>${event.title}</b><br/>${event.category}`)
        }
      })
    })

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove()
      }
    }
  }, [events, centerLat, centerLon, mapLayer])

  return (
    <>
      <link
        rel="stylesheet"
        href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
        integrity="sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY="
        crossOrigin=""
      />
      <div className="mb-3 flex justify-end">
        <Tabs value={mapLayer} onValueChange={(v) => setMapLayer(v as "street" | "satellite")}>
          <TabsList className="bg-white/10 backdrop-blur-md border-white/20">
            <TabsTrigger value="street" className="data-[state=active]:bg-white/20 text-white">
              Street Map
            </TabsTrigger>
            <TabsTrigger value="satellite" className="data-[state=active]:bg-white/20 text-white">
              NASA Satellite
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>
      <div ref={mapRef} className="w-full h-[500px] rounded-lg" />
    </>
  )
}
