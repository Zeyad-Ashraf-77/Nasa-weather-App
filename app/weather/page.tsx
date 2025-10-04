"use client"

import type React from "react"
import { useState } from "react"
import { Search, MapPin, Navigation, Moon, Sun, Languages, Calendar, ArrowLeft } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { WeatherDisplay } from "@/components/weather-display"
import { useApp } from "@/contexts/app-context"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Calendar as CalendarComponent } from "@/components/ui/calendar"
import { format } from "date-fns"
import Link from "next/link"

export default function WeatherPage() {
  const [city, setCity] = useState("")
  const [location, setLocation] = useState<{ lat: number; lon: number; name: string } | null>(null)
  const [loading, setLoading] = useState(false)
  const [geoLoading, setGeoLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [calendarOpen, setCalendarOpen] = useState(false)

  const { language, setLanguage, theme, setTheme, selectedDate, setSelectedDate, t } = useApp()

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!city.trim()) return

    setLoading(true)
    setError(null)

    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(city)}&format=json&limit=1`,
      )

      if (!response.ok) {
        throw new Error("Failed to find location")
      }

      const data = await response.json()

      if (data.length === 0) {
        throw new Error(t("cityNotFound"))
      }

      const result = data[0]
      setLocation({
        lat: Number.parseFloat(result.lat),
        lon: Number.parseFloat(result.lon),
        name: result.display_name.split(",")[0],
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : t("errorLoadingData"))
    } finally {
      setLoading(false)
    }
  }

  const handleUseMyLocation = async () => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser")
      return
    }

    setGeoLoading(true)
    setError(null)

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords

        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`,
          )

          if (!response.ok) {
            throw new Error("Failed to get location name")
          }

          const data = await response.json()
          const cityName = data.address?.city || data.address?.town || data.address?.village || "Your Location"

          setLocation({
            lat: latitude,
            lon: longitude,
            name: cityName,
          })
          setCity(cityName)
        } catch (err) {
          setError(err instanceof Error ? err.message : "Failed to get location details")
        } finally {
          setGeoLoading(false)
        }
      },
      (err) => {
        setGeoLoading(false)
        switch (err.code) {
          case err.PERMISSION_DENIED:
            setError(t("locationPermissionDenied"))
            break
          case err.POSITION_UNAVAILABLE:
            setError("Location information is unavailable.")
            break
          case err.TIMEOUT:
            setError("Location request timed out.")
            break
          default:
            setError("An unknown error occurred while getting your location.")
        }
      },
    )
  }

  return (
    <div className="min-h-screen relative">
      {/* Earth Background with Overlay */}
      <div className="fixed inset-0 z-0">
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: "url(/realistic-earth-from-space-with-stars-and-nebula-b.jpg)",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-blue-950/40 to-purple-950/60" />
        <div className="absolute inset-0 bg-gradient-to-br from-transparent via-cyan-500/5 to-purple-500/10" />
      </div>

      <div className="relative z-10">
        <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
          <div className="container mx-auto px-4 py-4">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-4 w-full md:w-auto">
                <Link href="/">
                  <Button variant="outline" size="icon" className="shrink-0 bg-transparent">
                    <ArrowLeft className="h-4 w-4" />
                  </Button>
                </Link>
                <div className="flex items-center gap-2">
                  <div className="text-3xl animate-float">🌤️</div>
                  <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 via-cyan-400 to-purple-400 bg-clip-text text-transparent">
                    {t("appTitle")}
                  </h1>
                </div>
                <Link href="/planner">
                  <Button variant="outline" className="gap-2 bg-transparent hidden md:flex">
                    🗓️ {t("smartPlanner")}
                  </Button>
                </Link>
              </div>

              <div className="flex gap-2 w-full md:w-auto flex-wrap justify-center">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setLanguage(language === "en" ? "ar" : "en")}
                  className="shrink-0 bg-transparent"
                >
                  <Languages className="h-4 w-4" />
                </Button>

                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setTheme(theme === "light" ? "dark" : "light")}
                  className="shrink-0 bg-transparent"
                >
                  {theme === "light" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
                </Button>

                <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="shrink-0 bg-transparent" type="button">
                      <Calendar className="h-4 w-4 mr-2 rtl:mr-0 rtl:ml-2" />
                      {selectedDate ? format(selectedDate, "MMM dd, yyyy") : t("selectDate")}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="end">
                    <CalendarComponent
                      mode="single"
                      selected={selectedDate || undefined}
                      onSelect={(date) => {
                        setSelectedDate(date || null)
                        setCalendarOpen(false)
                      }}
                      disabled={(date) => {
                        const today = new Date()
                        today.setHours(0, 0, 0, 0)
                        const maxDate = new Date()
                        maxDate.setDate(maxDate.getDate() + 16)
                        const minDate = new Date("2000-01-01")
                        return date > maxDate || date < minDate
                      }}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>

                <form onSubmit={handleSearch} className="flex gap-2 flex-1 md:flex-initial">
                  <div className="relative flex-1 md:w-[300px]">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground rtl:left-auto rtl:right-3" />
                    <Input
                      type="text"
                      placeholder={t("searchPlaceholder")}
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="pl-10 rtl:pl-3 rtl:pr-10"
                    />
                  </div>
                  <Button type="submit" disabled={loading || geoLoading}>
                    <Search className="h-4 w-4 mr-2 rtl:mr-0 rtl:ml-2" />
                    {loading ? t("searching") : t("search")}
                  </Button>
                </form>

                <Button
                  type="button"
                  variant="outline"
                  onClick={handleUseMyLocation}
                  disabled={loading || geoLoading}
                  className="shrink-0 bg-transparent"
                >
                  <Navigation className="h-4 w-4 mr-2 rtl:mr-0 rtl:ml-2" />
                  {geoLoading ? t("locating") : t("myLocation")}
                </Button>
              </div>
            </div>
          </div>
        </header>

        <main className="container mx-auto px-4 py-8">
          {error && (
            <div className="bg-destructive/10 border border-destructive/20 text-destructive px-4 py-3 rounded-lg mb-6 animate-slide-in-up">
              {error}
            </div>
          )}

          {!location && !error && (
            <div className="text-center py-20 animate-slide-in-up">
              <div className="text-6xl mb-4 animate-float">🌍</div>
              <h2 className="text-3xl font-bold mb-2 bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                {t("welcomeTitle")}
              </h2>
              <p className="text-muted-foreground text-lg mb-8">{t("welcomeSubtitle")}</p>
              <div className="flex flex-wrap justify-center gap-2">
                {["New York", "London", "Tokyo", "Paris", "Sydney"].map((cityName, index) => (
                  <Button
                    key={cityName}
                    variant="outline"
                    onClick={() => {
                      setCity(cityName)
                      setTimeout(() => {
                        const form = document.querySelector("form")
                        form?.requestSubmit()
                      }, 100)
                    }}
                    className="animate-slide-in-up hover:scale-105 transition-transform"
                    style={{ animationDelay: `${index * 0.1}s` }}
                  >
                    {cityName}
                  </Button>
                ))}
              </div>
            </div>
          )}

          {location && (
            <WeatherDisplay
              lat={location.lat}
              lon={location.lon}
              cityName={location.name}
              selectedDate={selectedDate}
            />
          )}
        </main>
      </div>
    </div>
  )
}
