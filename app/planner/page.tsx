"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Calendar as CalendarComponent } from "@/components/ui/calendar"
import { useApp } from "@/contexts/app-context"
import { fetchEnhancedWeatherData } from "@/lib/enhanced-weather-api"
import {
  generateSmartPlannerAdvice,
  generateActivityRecommendations,
  getWeatherGradient,
  type UserProfile,
  type PlannerAdvice,
  type ActivityRecommendation,
} from "@/lib/smart-planner"
import { getHumidityEstimate } from "@/lib/weather-utils"
import {
  Search,
  MapPin,
  Navigation,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Clock,
  ArrowLeft,
  User,
  Sprout,
  Dumbbell,
  Baby,
  Calendar,
} from "lucide-react"
import { format } from "date-fns"
import Link from "next/link"

export default function SmartPlannerPage() {
  const { t } = useApp()
  const [city, setCity] = useState("")
  const [location, setLocation] = useState<{ lat: number; lon: number; name: string } | null>(null)
  const [loading, setLoading] = useState(false)
  const [geoLoading, setGeoLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [profile, setProfile] = useState<UserProfile>("general")
  const [advice, setAdvice] = useState<PlannerAdvice[]>([])
  const [activities, setActivities] = useState<ActivityRecommendation[]>([])
  const [weatherGradient, setWeatherGradient] = useState("from-cyan-400 via-blue-500 to-indigo-600")
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)
  const [calendarOpen, setCalendarOpen] = useState(false)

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
        setError(t("locationPermissionDenied"))
      },
    )
  }

  useEffect(() => {
    async function loadPlannerData() {
      if (!location) return

      try {
        const weatherData = await fetchEnhancedWeatherData(location.lat, location.lon, selectedDate || undefined)
        
        // إذا كان هناك تاريخ محدد، ابحث عنه في البيانات
        let targetWeather = weatherData.daily[0]
        if (selectedDate) {
          const targetDateStr = selectedDate.toISOString().split("T")[0]
          const matchingData = weatherData.daily.find((d) => d.date === targetDateStr)
          if (matchingData) {
            targetWeather = matchingData
          }
        }

        const humidity = getHumidityEstimate(targetWeather.precipitation, targetWeather.temperature)

        const weatherConditions = {
          temperature: targetWeather.temperature,
          temperatureMax: targetWeather.temperatureMax,
          temperatureMin: targetWeather.temperatureMin,
          precipitation: targetWeather.precipitation,
          precipitationProbability: targetWeather.precipitationProbability,
          windSpeed: targetWeather.windSpeed,
          uvIndex: targetWeather.uvIndex,
          humidity: humidity,
          aqi: weatherData.airQuality?.aqi,
        }

        const plannerAdvice = generateSmartPlannerAdvice(weatherConditions, profile)
        const activityRecs = generateActivityRecommendations(weatherConditions, profile)
        const gradient = getWeatherGradient(weatherConditions)

        setAdvice(plannerAdvice)
        setActivities(activityRecs)
        setWeatherGradient(gradient)
      } catch (err) {
        setError("Failed to generate planner data")
      }
    }

    loadPlannerData()
  }, [location, profile, selectedDate])

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "good":
        return "bg-green-500/20 border-green-500/50 text-green-100"
      case "caution":
        return "bg-yellow-500/20 border-yellow-500/50 text-yellow-100"
      case "alert":
        return "bg-red-500/20 border-red-500/50 text-red-100"
      default:
        return "bg-blue-500/20 border-blue-500/50 text-blue-100"
    }
  }

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case "good":
        return <CheckCircle2 className="h-5 w-5 text-green-400" />
      case "caution":
        return <AlertTriangle className="h-5 w-5 text-yellow-400" />
      case "alert":
        return <XCircle className="h-5 w-5 text-red-400" />
      default:
        return <CheckCircle2 className="h-5 w-5 text-blue-400" />
    }
  }

  const getProfileIcon = (profileType: UserProfile) => {
    switch (profileType) {
      case "general":
        return <User className="h-5 w-5" />
      case "farmer":
        return <Sprout className="h-5 w-5" />
      case "athlete":
        return <Dumbbell className="h-5 w-5" />
      case "parent":
        return <Baby className="h-5 w-5" />
    }
  }

  return (
    <div className="min-h-screen relative">
      {/* Dynamic Background */}
      <div className="fixed inset-0 z-0">
        <div className={`absolute inset-0 bg-gradient-to-br ${weatherGradient} transition-all duration-1000`} />
        <div className="absolute inset-0 bg-black/20" />
      </div>

      <div className="relative z-10">
        {/* Header */}
        <header className="border-b border-white/20 bg-white/10 backdrop-blur-md sticky top-0 z-50">
          <div className="container mx-auto px-4 py-4">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-4 w-full md:w-auto">
                <Link href="/weather">
                  <Button variant="outline" size="icon" className="shrink-0 bg-white/10 border-white/20 text-white hover:bg-white/20">
                    <ArrowLeft className="h-4 w-4" />
                  </Button>
                </Link>
                <div>
                  <h1 className="text-2xl font-bold text-white">{t("smartPlanner")}</h1>
                  <p className="text-white/70 text-sm">{t("smartPlannerSubtitle")}</p>
                </div>
              </div>

              <div className="flex gap-2 w-full md:w-auto flex-wrap">
                <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
                  <PopoverTrigger asChild>
                    <Button 
                      variant="outline" 
                      className="bg-white/10 border-white/20 text-white hover:bg-white/20" 
                      type="button"
                    >
                      <Calendar className="h-4 w-4 mr-2" />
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
                        return date > maxDate || date < today
                      }}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>

                <form onSubmit={handleSearch} className="flex gap-2 flex-1 md:flex-initial">
                  <div className="relative flex-1 md:w-[200px]">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/70" />
                    <Input
                      type="text"
                      placeholder={t("searchPlaceholder")}
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="pl-10 bg-white/10 border-white/20 text-white placeholder:text-white/50"
                    />
                  </div>
                  <Button type="submit" disabled={loading || geoLoading} className="bg-white/20 hover:bg-white/30 text-white border-white/20">
                    <Search className="h-4 w-4 mr-2" />
                    {loading ? t("searching") : t("search")}
                  </Button>
                </form>
                
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleUseMyLocation}
                  disabled={loading || geoLoading}
                  className="bg-white/10 border-white/20 text-white hover:bg-white/20"
                >
                  <Navigation className="h-4 w-4 mr-2" />
                  {geoLoading ? t("locating") : t("myLocation")}
                </Button>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="container mx-auto px-4 py-8">
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-red-500/20 border border-red-500/50 text-red-100 px-4 py-3 rounded-lg mb-6"
            >
              {error}
            </motion.div>
          )}

          {!location && !error && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-20"
            >
              <div className="text-6xl mb-4">🗓️</div>
              <h2 className="text-3xl font-bold mb-2 text-white">{t("planYourDay")}</h2>
              <p className="text-white/80 text-lg mb-8">{t("weatherBasedAdvice")}</p>
            </motion.div>
          )}

          {location && (
            <>
              {/* Profile Selection */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-6"
              >
                <Card className="bg-white/10 backdrop-blur-md border-white/20 text-white">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <User className="h-5 w-5" />
                      {t("selectProfile")}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {(["general", "farmer", "athlete", "parent"] as UserProfile[]).map((profileType) => (
                        <Button
                          key={profileType}
                          onClick={() => setProfile(profileType)}
                          variant={profile === profileType ? "default" : "outline"}
                          className={`h-auto py-4 flex flex-col items-center gap-2 ${
                            profile === profileType
                              ? "bg-white/30 text-white border-white/50"
                              : "bg-white/5 text-white/80 border-white/20 hover:bg-white/15"
                          }`}
                        >
                          {getProfileIcon(profileType)}
                          <span className="text-sm">
                            {profileType === "general"
                              ? t("generalUser")
                              : profileType === "farmer"
                                ? t("farmerProfile")
                                : profileType === "athlete"
                                  ? t("athleteProfile")
                                  : t("parentProfile")}
                          </span>
                        </Button>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Daily Advice */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="mb-6"
              >
                <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
                  📋 {t("dailyAdvice")}
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <AnimatePresence mode="popLayout">
                    {advice.map((item, index) => (
                      <motion.div
                        key={item.id}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        transition={{ delay: index * 0.05 }}
                      >
                        <Card
                          className={`border-2 ${getSeverityColor(item.severity)} backdrop-blur-md hover:scale-105 transition-transform duration-300`}
                        >
                          <CardHeader className="pb-3">
                            <div className="flex items-start justify-between">
                              <div className="flex items-center gap-2">
                                <span className="text-2xl">{item.icon}</span>
                                <div>
                                  <CardTitle className="text-base">{item.title}</CardTitle>
                                  <p className="text-xs opacity-80 mt-1">{item.category}</p>
                                </div>
                              </div>
                              {getSeverityIcon(item.severity)}
                            </div>
                          </CardHeader>
                          <CardContent>
                            <p className="text-sm leading-relaxed mb-2">{item.description}</p>
                            {item.timeOfDay && (
                              <div className="flex items-center gap-2 mt-3 text-xs bg-white/10 px-3 py-2 rounded-lg">
                                <Clock className="h-3 w-3" />
                                <span>{item.timeOfDay}</span>
                              </div>
                            )}
                          </CardContent>
                        </Card>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </motion.div>

              {/* Activity Recommendations */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
                  🎯 {t("activityRecommendations")}
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <AnimatePresence mode="popLayout">
                    {activities.map((activity, index) => (
                      <motion.div
                        key={activity.activity}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                        transition={{ delay: index * 0.05 }}
                      >
                        <Card
                          className={`border-2 backdrop-blur-md ${
                            activity.recommended
                              ? "bg-green-500/10 border-green-500/50"
                              : "bg-gray-500/10 border-gray-500/50"
                          } hover:scale-105 transition-transform duration-300`}
                        >
                          <CardHeader className="pb-3">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                <span className="text-3xl">{activity.icon}</span>
                                <CardTitle className="text-base text-white">{activity.activity}</CardTitle>
                              </div>
                              {activity.recommended ? (
                                <CheckCircle2 className="h-5 w-5 text-green-400" />
                              ) : (
                                <XCircle className="h-5 w-5 text-gray-400" />
                              )}
                            </div>
                          </CardHeader>
                          <CardContent>
                            <p className="text-sm text-white/90 mb-3">{activity.reason}</p>
                            {activity.bestTime && (
                              <div className="flex items-center gap-2 text-sm bg-white/10 px-3 py-2 rounded-lg text-white">
                                <Clock className="h-4 w-4" />
                                <span className="font-medium">{activity.bestTime}</span>
                              </div>
                            )}
                          </CardContent>
                        </Card>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </motion.div>
            </>
          )}
        </main>
      </div>
    </div>
  )
}
