"use client"

import { useSearchParams } from "next/navigation"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Download } from "lucide-react"
import { WeatherDashboard } from "@/components/weather-dashboard"
import { HealthAdvisories } from "@/components/health-advisories"
import { FarmerWarnings } from "@/components/farmer-warnings"
import { NASAEvents } from "@/components/nasa-events"
import { ExportDataDialog } from "@/components/export-data-dialog"
import { MapPin } from "lucide-react"
import { useState } from "react"

export function DashboardContent() {
  const searchParams = useSearchParams()
  const lat = searchParams.get("lat")
  const lon = searchParams.get("lon")
  const location = searchParams.get("location")
  const [exportDialogOpen, setExportDialogOpen] = useState(false)

  if (!lat || !lon || !location) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <p className="text-muted-foreground">No location data provided</p>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-muted-foreground mb-2">
            <MapPin className="h-4 w-4" />
            <span className="text-sm">{decodeURIComponent(location)}</span>
          </div>
          <h1 className="text-3xl font-bold">Earth Observation Dashboard</h1>
        </div>
        <Button onClick={() => setExportDialogOpen(true)} variant="outline" className="shrink-0">
          <Download className="mr-2 h-4 w-4" />
          Export Data
        </Button>
      </div>

      <Tabs defaultValue="weather" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4 lg:w-auto lg:inline-grid">
          <TabsTrigger value="weather">Weather</TabsTrigger>
          <TabsTrigger value="health">Health Advisories</TabsTrigger>
          <TabsTrigger value="farming">Farmer Warnings</TabsTrigger>
          <TabsTrigger value="events">Events</TabsTrigger>
        </TabsList>

        <TabsContent value="weather" className="space-y-6">
          <WeatherDashboard lat={Number.parseFloat(lat)} lon={Number.parseFloat(lon)} />
        </TabsContent>

        <TabsContent value="health" className="space-y-6">
          <HealthAdvisories lat={Number.parseFloat(lat)} lon={Number.parseFloat(lon)} />
        </TabsContent>

        <TabsContent value="farming" className="space-y-6">
          <FarmerWarnings lat={Number.parseFloat(lat)} lon={Number.parseFloat(lon)} />
        </TabsContent>

        <TabsContent value="events" className="space-y-6">
          <NASAEvents lat={Number.parseFloat(lat)} lon={Number.parseFloat(lon)} />
        </TabsContent>
      </Tabs>

      <ExportDataDialog
        open={exportDialogOpen}
        onOpenChange={setExportDialogOpen}
        lat={Number.parseFloat(lat)}
        lon={Number.parseFloat(lon)}
        location={decodeURIComponent(location)}
      />
    </div>
  )
}
