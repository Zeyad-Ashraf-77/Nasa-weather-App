export interface WeatherCondition {
  condition: "sunny" | "cloudy" | "rainy" | "stormy" | "snowy" | "partly-cloudy"
  description: string
  icon: string
  gradient: string
}

export function getWeatherCondition(
  temperature: number,
  precipitation: number,
  solarRadiation: number,
  windSpeed: number,
): WeatherCondition {
  // Determine weather condition based on data
  if (precipitation > 20) {
    if (windSpeed > 12) {
      return {
        condition: "stormy",
        description: "Stormy",
        icon: "⛈️",
        gradient: "from-gray-700 via-gray-800 to-gray-900",
      }
    }
    if (temperature < 2) {
      return {
        condition: "snowy",
        description: "Snowy",
        icon: "❄️",
        gradient: "from-blue-200 via-blue-300 to-blue-400",
      }
    }
    return {
      condition: "rainy",
      description: "Rainy",
      icon: "🌧️",
      gradient: "from-gray-500 via-gray-600 to-gray-700",
    }
  }

  if (solarRadiation > 5 && precipitation < 2) {
    return {
      condition: "sunny",
      description: "Sunny",
      icon: "☀️",
      gradient: "from-blue-400 via-blue-500 to-blue-600",
    }
  }

  if (solarRadiation > 3) {
    return {
      condition: "partly-cloudy",
      description: "Partly Cloudy",
      icon: "⛅",
      gradient: "from-blue-300 via-blue-400 to-blue-500",
    }
  }

  return {
    condition: "cloudy",
    description: "Cloudy",
    icon: "☁️",
    gradient: "from-gray-400 via-gray-500 to-gray-600",
  }
}

export function getHumidityEstimate(precipitation: number, temperature: number): number {
  // Estimate humidity based on precipitation and temperature
  // This is a simplified estimation
  let humidity = 40 // Base humidity

  if (precipitation > 10) {
    humidity = Math.min(95, 70 + precipitation * 0.5)
  } else if (precipitation > 0) {
    humidity = Math.min(80, 50 + precipitation * 2)
  }

  // Adjust for temperature
  if (temperature > 30) {
    humidity = Math.max(30, humidity - 10)
  } else if (temperature < 10) {
    humidity = Math.min(90, humidity + 10)
  }

  return Math.round(humidity)
}
