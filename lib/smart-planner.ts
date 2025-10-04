import type { WeatherData } from "./types"

export type UserProfile = "general" | "farmer" | "athlete" | "parent"

export interface PlannerAdvice {
  id: string
  category: string
  title: string
  description: string
  severity: "good" | "caution" | "alert"
  icon: string
  timeOfDay?: string
}

export interface ActivityRecommendation {
  activity: string
  recommended: boolean
  bestTime?: string
  reason: string
  icon: string
}

interface WeatherConditions {
  temperature: number
  temperatureMax: number
  temperatureMin: number
  precipitation: number
  precipitationProbability?: number
  windSpeed: number
  uvIndex?: number
  humidity: number
  aqi?: number
}

export function generateSmartPlannerAdvice(
  weather: WeatherConditions,
  profile: UserProfile,
): PlannerAdvice[] {
  const advice: PlannerAdvice[] = []

  // Temperature-based advice
  if (weather.temperature >= 35) {
    advice.push({
      id: "extreme-heat",
      category: "Temperature",
      title: "Extreme Heat Alert",
      description:
        profile === "athlete"
          ? "Exercise only in early morning (5-7 AM) or late evening (7-9 PM). Stay hydrated with electrolytes."
          : profile === "parent"
            ? "Keep children indoors during midday. Ensure frequent hydration and watch for heat exhaustion signs."
            : "Avoid outdoor activities between 11 AM - 4 PM. Drink water every 15-20 minutes. Seek air conditioning.",
      severity: "alert",
      icon: "🌡️",
    })
  } else if (weather.temperature >= 30) {
    advice.push({
      id: "high-heat",
      category: "Temperature",
      title: "Hot Weather Advisory",
      description:
        profile === "athlete"
          ? "Schedule intense workouts before 10 AM or after 6 PM. Reduce workout duration by 20-30%."
          : profile === "parent"
            ? "Limit outdoor play to morning/evening. Apply sunscreen every 2 hours. Keep water bottles handy."
            : "Stay hydrated throughout the day. Wear light, breathable clothing. Take breaks in shade.",
      severity: "caution",
      icon: "☀️",
      timeOfDay: "Morning (6-10 AM) or Evening (6-8 PM)",
    })
  } else if (weather.temperature <= 0) {
    advice.push({
      id: "freezing",
      category: "Temperature",
      title: "Freezing Conditions",
      description:
        profile === "parent"
          ? "Dress children in layers. Limit outdoor time to 20-30 minutes. Watch for frostbite on fingers, toes, nose."
          : profile === "athlete"
            ? "Wear thermal base layers. Warm up indoors for 15 minutes before outdoor training. Cover all exposed skin."
            : "Dress in multiple layers. Protect extremities with gloves and warm socks. Limit exposure time.",
      severity: "alert",
      icon: "❄️",
    })
  } else if (weather.temperature <= 10) {
    advice.push({
      id: "cold-weather",
      category: "Temperature",
      title: "Cold Weather Notice",
      description:
        profile === "parent"
          ? "Ensure children wear jackets and closed shoes. Hot drinks can help maintain body temperature."
          : "Wear a jacket and long pants. Consider carrying a light sweater for indoor spaces.",
      severity: "caution",
      icon: "🧥",
    })
  } else if (weather.temperature >= 20 && weather.temperature <= 28) {
    advice.push({
      id: "perfect-weather",
      category: "Temperature",
      title: "Perfect Weather",
      description:
        profile === "athlete"
          ? "Ideal conditions for outdoor training. Perfect for long-distance running or cycling."
          : profile === "parent"
            ? "Great day for outdoor family activities, picnics, or park visits!"
            : "Excellent weather for outdoor activities. Enjoy walks, sports, or outdoor dining.",
      severity: "good",
      icon: "✨",
    })
  }

  // Precipitation-based advice
  const rainProbability = weather.precipitationProbability || (weather.precipitation > 5 ? 80 : 20)
  
  if (weather.precipitation > 20 || rainProbability > 70) {
    advice.push({
      id: "heavy-rain",
      category: "Precipitation",
      title: "Heavy Rain Warning",
      description:
        profile === "farmer"
          ? "Delay planting and harvesting. Check field drainage systems. Avoid pesticide application. Risk of soil erosion."
          : profile === "athlete"
            ? "Switch to indoor training. Avoid trail running due to slippery conditions."
            : "Carry umbrella and waterproof gear. Expect traffic delays of 15-30 minutes. Avoid low-lying areas.",
      severity: "alert",
      icon: "🌧️",
    })
  } else if (weather.precipitation > 5 || rainProbability > 40) {
    advice.push({
      id: "rain-expected",
      category: "Precipitation",
      title: "Rain Expected",
      description:
        profile === "farmer"
          ? "Good natural irrigation day. Postpone fertilizer application. Check that drainage is clear."
          : profile === "parent"
            ? "Pack rain jackets for kids. Have indoor activity backup plans ready."
            : "Carry an umbrella. Wear waterproof shoes. Allow extra commute time.",
      severity: "caution",
      icon: "☔",
    })
  } else if (weather.precipitation === 0 && rainProbability < 20) {
    advice.push({
      id: "clear-skies",
      category: "Weather",
      title: "Clear Skies",
      description:
        profile === "farmer"
          ? "Excellent day for harvesting, plowing, or pesticide application. Make the most of dry conditions."
          : "Perfect day for outdoor plans. No need for rain gear. Great visibility for travel.",
      severity: "good",
      icon: "🌤️",
    })
  }

  // Wind-based advice
  if (weather.windSpeed > 15) {
    advice.push({
      id: "extreme-wind",
      category: "Wind",
      title: "High Wind Alert",
      description:
        profile === "farmer"
          ? "Do NOT spray pesticides or fertilizers. Secure greenhouse covers and loose equipment."
          : profile === "athlete"
            ? "Avoid cycling and outdoor cardio. Risk of debris injury. Choose indoor alternatives."
            : "Secure outdoor furniture and items. Avoid cycling or motorcycling.",
      severity: "alert",
      icon: "💨",
    })
  } else if (weather.windSpeed > 8) {
    advice.push({
      id: "windy",
      category: "Wind",
      title: "Windy Conditions",
      description:
        profile === "farmer"
          ? "Delay fine spray applications. Secure lightweight equipment."
          : "Secure hats and loose items. Be cautious with umbrellas.",
      severity: "caution",
      icon: "🌬️",
    })
  }

  // UV Index advice
  if (weather.uvIndex !== undefined && weather.uvIndex >= 8) {
    advice.push({
      id: "extreme-uv",
      category: "UV Radiation",
      title: "Extreme UV Index",
      description:
        profile === "athlete"
          ? "Train before 10 AM or after 4 PM. Wear SPF 50+ sunscreen. Reapply every 60 mins."
          : profile === "parent"
            ? "Apply SPF 50+ on children every 2 hours. Seek shade between 10 AM-4 PM."
            : "Minimize sun exposure 10 AM-4 PM. SPF 50+ sunscreen mandatory.",
      severity: "alert",
      icon: "☀️",
    })
  } else if (weather.uvIndex !== undefined && weather.uvIndex >= 6) {
    advice.push({
      id: "high-uv",
      category: "UV Radiation",
      title: "High UV Levels",
      description:
        profile === "parent"
          ? "Sunscreen SPF 30+ for children. Reapply after swimming."
          : "Apply SPF 30+ sunscreen. Wear a hat and sunglasses.",
      severity: "caution",
      icon: "🕶️",
    })
  }

  // Air Quality advice
  if (weather.aqi !== undefined && weather.aqi > 150) {
    advice.push({
      id: "poor-air-quality",
      category: "Air Quality",
      title: "Unhealthy Air Quality",
      description:
        profile === "athlete"
          ? "Avoid outdoor training. Exercise indoors with air filtration."
          : profile === "parent"
            ? "Keep children indoors. Close windows. Use air purifiers if available."
            : "Stay indoors with windows closed. Wear N95 mask if you must go outside.",
      severity: "alert",
      icon: "😷",
    })
  }

  return advice
}

export function generateActivityRecommendations(
  weather: WeatherConditions,
  profile: UserProfile,
): ActivityRecommendation[] {
  const activities: ActivityRecommendation[] = []

  // Jogging/Running
  const joggingRecommended =
    weather.temperature > 10 &&
    weather.temperature < 30 &&
    weather.precipitation < 5 &&
    weather.windSpeed < 10 &&
    (weather.aqi === undefined || weather.aqi < 100)

  activities.push({
    activity: "Jogging/Running",
    recommended: joggingRecommended,
    bestTime: joggingRecommended
      ? weather.temperature > 25
        ? "6-8 AM or 6-8 PM"
        : "Anytime"
      : undefined,
    reason: joggingRecommended
      ? "Perfect conditions for outdoor cardio"
      : weather.temperature >= 30
        ? "Too hot for safe outdoor exercise"
        : weather.precipitation > 5
          ? "Rainy conditions make it unsafe"
          : weather.aqi && weather.aqi > 100
            ? "Poor air quality"
            : "Weather not ideal",
    icon: "🏃",
  })

  // Picnic/Outdoor Dining
  const picnicRecommended =
    weather.temperature > 15 &&
    weather.temperature < 32 &&
    weather.precipitation < 2 &&
    weather.windSpeed < 12 &&
    (weather.uvIndex === undefined || weather.uvIndex < 8)

  activities.push({
    activity: "Picnic/Outdoor Dining",
    recommended: picnicRecommended,
    bestTime: picnicRecommended ? "11 AM - 3 PM" : undefined,
    reason: picnicRecommended
      ? "Ideal weather for outdoor meals"
      : weather.windSpeed > 12
        ? "Too windy for comfortable outdoor dining"
        : weather.precipitation > 2
          ? "Rain likely"
          : "Weather conditions not suitable",
    icon: "🧺",
  })

  // Cycling
  const cyclingRecommended =
    weather.temperature > 12 &&
    weather.temperature < 33 &&
    weather.precipitation < 3 &&
    weather.windSpeed < 15 &&
    (weather.aqi === undefined || weather.aqi < 100)

  activities.push({
    activity: "Cycling",
    recommended: cyclingRecommended,
    bestTime: cyclingRecommended ? (weather.temperature > 28 ? "Morning or Evening" : "Anytime") : undefined,
    reason: cyclingRecommended
      ? "Great conditions for cycling"
      : weather.windSpeed > 15
        ? "Dangerous wind speeds"
        : weather.precipitation > 3
          ? "Wet roads are hazardous"
          : "Not safe for cycling",
    icon: "🚴",
  })

  // Field Work (for farmers)
  if (profile === "farmer") {
    const fieldWorkRecommended =
      weather.precipitation < 2 && weather.windSpeed < 12 && weather.temperature > 5 && weather.temperature < 35

    activities.push({
      activity: "Field Work/Harvesting",
      recommended: fieldWorkRecommended,
      bestTime: fieldWorkRecommended
        ? weather.temperature > 30
          ? "6-10 AM or 4-7 PM"
          : "8 AM - 5 PM"
        : undefined,
      reason: fieldWorkRecommended
        ? "Optimal conditions for agricultural work"
        : weather.precipitation > 2
          ? "Soil too wet for operations"
          : weather.windSpeed > 12
            ? "Wind too strong for spraying/planting"
            : "Extreme temperatures",
      icon: "🚜",
    })

    // Irrigation Planning
    const irrigationNeeded = weather.precipitation < 5 && weather.temperature > 25

    activities.push({
      activity: "Irrigation",
      recommended: irrigationNeeded,
      bestTime: irrigationNeeded ? "Early morning (5-7 AM) or Evening (6-8 PM)" : undefined,
      reason: irrigationNeeded
        ? "Low rainfall, irrigation needed to prevent crop stress"
        : "Recent rainfall sufficient",
      icon: "💧",
    })
  }

  // Outdoor Sports
  const sportsRecommended =
    weather.temperature > 15 &&
    weather.temperature < 30 &&
    weather.precipitation < 2 &&
    weather.windSpeed < 10

  activities.push({
    activity: profile === "parent" ? "Kids' Outdoor Play" : "Outdoor Sports",
    recommended: sportsRecommended,
    bestTime: sportsRecommended ? "Afternoon (2-5 PM)" : undefined,
    reason: sportsRecommended
      ? profile === "parent"
        ? "Safe and comfortable for children"
        : "Perfect for outdoor activities"
      : "Weather not suitable",
    icon: profile === "parent" ? "🎮" : "⚽",
  })

  // Travel/Sightseeing
  const travelRecommended =
    weather.temperature > 10 &&
    weather.temperature < 35 &&
    weather.precipitation < 5 &&
    weather.windSpeed < 15

  activities.push({
    activity: "Travel/Sightseeing",
    recommended: travelRecommended,
    bestTime: travelRecommended ? "All day" : undefined,
    reason: travelRecommended
      ? "Good visibility and comfortable conditions"
      : weather.precipitation > 5
        ? "Heavy rain may disrupt plans"
        : "Extreme weather conditions",
    icon: "✈️",
  })

  return activities
}

export function getWeatherGradient(weather: WeatherConditions): string {
  if (weather.precipitation > 10) {
    return "from-gray-600 via-gray-700 to-gray-800"
  } else if (weather.temperature > 30) {
    return "from-orange-500 via-red-500 to-pink-600"
  } else if (weather.temperature < 10) {
    return "from-blue-400 via-blue-600 to-indigo-700"
  } else if (weather.precipitation > 5) {
    return "from-blue-500 via-indigo-600 to-purple-700"
  } else {
    return "from-cyan-400 via-blue-500 to-indigo-600"
  }
}
