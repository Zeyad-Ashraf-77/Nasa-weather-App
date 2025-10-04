"use client"

import { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Checkbox } from "@/components/ui/checkbox"
import { Download, Loader2 } from "lucide-react"
import { fetchNASAWeatherData, fetchNASAEvents } from "@/lib/nasa-api"
import { generateHealthAdvisories } from "@/lib/health-rules"
import { generateFarmerWarnings } from "@/lib/farmer-rules"
import { exportToCSV, exportToJSON } from "@/lib/export-utils"

interface ExportDataDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  lat: number
  lon: number
  location: string
}

export function ExportDataDialog({ open, onOpenChange, lat, lon, location }: ExportDataDialogProps) {
  const [format, setFormat] = useState<"csv" | "json">("csv")
  const [includeWeather, setIncludeWeather] = useState(true)
  const [includeHealth, setIncludeHealth] = useState(true)
  const [includeFarming, setIncludeFarming] = useState(true)
  const [includeEvents, setIncludeEvents] = useState(true)
  const [loading, setLoading] = useState(false)

  const handleExport = async () => {
    try {
      setLoading(true)

      const exportData: any = {
        location: {
          name: location,
          latitude: lat,
          longitude: lon,
        },
        exportDate: new Date().toISOString(),
      }

      // Fetch weather data if selected
      if (includeWeather) {
        const weatherData = await fetchNASAWeatherData(lat, lon)
        exportData.weather = weatherData
      }

      // Generate health advisories if selected
      if (includeHealth && includeWeather) {
        const weatherData = await fetchNASAWeatherData(lat, lon)
        const latestWeather = weatherData[weatherData.length - 1]
        const healthAdvisories = generateHealthAdvisories(latestWeather)
        exportData.healthAdvisories = healthAdvisories
      }

      // Generate farmer warnings if selected
      if (includeFarming && includeWeather) {
        const weatherData = await fetchNASAWeatherData(lat, lon)
        const latestWeather = weatherData[weatherData.length - 1]
        const farmerWarnings = generateFarmerWarnings(latestWeather, "general")
        exportData.farmerWarnings = farmerWarnings
      }

      // Fetch NASA events if selected
      if (includeEvents) {
        const events = await fetchNASAEvents(lat, lon)
        exportData.events = events
      }

      // Export based on format
      const filename = `nasa-earth-observer-${location.replace(/[^a-z0-9]/gi, "-").toLowerCase()}-${new Date().toISOString().split("T")[0]}`

      if (format === "csv") {
        exportToCSV(exportData, filename)
      } else {
        exportToJSON(exportData, filename)
      }

      onOpenChange(false)
    } catch (error) {
      console.error("[v0] Export error:", error)
      alert("Failed to export data. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Export Dashboard Data</DialogTitle>
          <DialogDescription>Choose the format and data to include in your export</DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Format Selection */}
          <div className="space-y-3">
            <Label>Export Format</Label>
            <RadioGroup value={format} onValueChange={(value) => setFormat(value as "csv" | "json")}>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="csv" id="csv" />
                <Label htmlFor="csv" className="font-normal cursor-pointer">
                  CSV (Comma-Separated Values)
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="json" id="json" />
                <Label htmlFor="json" className="font-normal cursor-pointer">
                  JSON (JavaScript Object Notation)
                </Label>
              </div>
            </RadioGroup>
          </div>

          {/* Data Selection */}
          <div className="space-y-3">
            <Label>Include Data</Label>
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="weather"
                  checked={includeWeather}
                  onCheckedChange={(checked) => setIncludeWeather(!!checked)}
                />
                <Label htmlFor="weather" className="font-normal cursor-pointer">
                  Weather Data (7-day history)
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="health"
                  checked={includeHealth}
                  onCheckedChange={(checked) => setIncludeHealth(!!checked)}
                />
                <Label htmlFor="health" className="font-normal cursor-pointer">
                  Health Advisories
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="farming"
                  checked={includeFarming}
                  onCheckedChange={(checked) => setIncludeFarming(!!checked)}
                />
                <Label htmlFor="farming" className="font-normal cursor-pointer">
                  Farmer Warnings
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="events"
                  checked={includeEvents}
                  onCheckedChange={(checked) => setIncludeEvents(!!checked)}
                />
                <Label htmlFor="events" className="font-normal cursor-pointer">
                  NASA Events
                </Label>
              </div>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={loading}>
            Cancel
          </Button>
          <Button
            onClick={handleExport}
            disabled={loading || (!includeWeather && !includeHealth && !includeFarming && !includeEvents)}
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Exporting...
              </>
            ) : (
              <>
                <Download className="mr-2 h-4 w-4" />
                Export {format.toUpperCase()}
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
