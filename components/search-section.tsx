"use client"

import type React from "react"

import { useState } from "react"
import { Search, MapPin, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { useRouter } from "next/navigation"

export function SearchSection() {
  const [city, setCity] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const router = useRouter()

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!city.trim()) return

    setLoading(true)
    setError("")

    try {
      // Use OpenStreetMap Nominatim API for geocoding
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(city)}&format=json&limit=1`,
      )

      if (!response.ok) throw new Error("Failed to fetch location")

      const data = await response.json()

      if (data.length === 0) {
        setError("City not found. Please try another location.")
        setLoading(false)
        return
      }

      const { lat, lon, display_name } = data[0]

      // Navigate to dashboard with location data
      router.push(`/dashboard?lat=${lat}&lon=${lon}&location=${encodeURIComponent(display_name)}`)
    } catch (err) {
      setError("Failed to search location. Please try again.")
      setLoading(false)
    }
  }

  return (
    <div className="relative min-h-[calc(100vh-4rem)] flex items-center justify-center px-4">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent/5 rounded-full blur-3xl" />
      </div>

      <div className="relative w-full max-w-2xl">
        <div className="text-center mb-8">
          <h2 className="text-4xl md:text-5xl font-bold mb-4 text-balance">Monitor Earth from Space</h2>
          <p className="text-lg text-muted-foreground text-balance">
            Get real-time weather data, health advisories, and agricultural warnings for any location on Earth using
            NASA satellite data
          </p>
        </div>

        <Card className="p-6 bg-card/80 backdrop-blur-sm border-border">
          <form onSubmit={handleSearch} className="space-y-4">
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Enter city name (e.g., Cairo, New York, Tokyo)"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="pl-10 h-12 text-base bg-background border-border"
                disabled={loading}
              />
            </div>

            {error && <p className="text-sm text-destructive">{error}</p>}

            <Button type="submit" className="w-full h-12 text-base" disabled={loading || !city.trim()}>
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Searching...
                </>
              ) : (
                <>
                  <Search className="mr-2 h-5 w-5" />
                  Search Location
                </>
              )}
            </Button>
          </form>

          <div className="mt-6 pt-6 border-t border-border">
            <p className="text-sm text-muted-foreground mb-3">Try these locations:</p>
            <div className="flex flex-wrap gap-2">
              {["Cairo, Egypt", "New York, USA", "Tokyo, Japan", "London, UK", "Sydney, Australia"].map((location) => (
                <Button
                  key={location}
                  variant="outline"
                  size="sm"
                  onClick={() => setCity(location)}
                  disabled={loading}
                  className="text-xs"
                >
                  {location}
                </Button>
              ))}
            </div>
          </div>
        </Card>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
          <div className="p-4">
            <div className="text-2xl font-bold text-primary mb-1">NASA POWER</div>
            <p className="text-sm text-muted-foreground">Weather & Climate Data</p>
          </div>
          <div className="p-4">
            <div className="text-2xl font-bold text-primary mb-1">EONET</div>
            <p className="text-sm text-muted-foreground">Natural Events Tracking</p>
          </div>
          <div className="p-4">
            <div className="text-2xl font-bold text-primary mb-1">GIBS</div>
            <p className="text-sm text-muted-foreground">Satellite Imagery</p>
          </div>
        </div>
      </div>
    </div>
  )
}
