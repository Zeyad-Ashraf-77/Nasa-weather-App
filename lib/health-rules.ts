import type { WeatherData, HealthAdvisory } from "./types"

export function generateHealthAdvisories(weather: WeatherData): HealthAdvisory[] {
  const advisories: HealthAdvisory[] = []

  // Temperature-based advisories
  if (weather.temperature >= 35) {
    advisories.push({
      level: "DANGER",
      title: "Extreme Heat Warning",
      message:
        "Dangerously high temperatures detected. Stay indoors in air-conditioned spaces, drink plenty of water, avoid strenuous outdoor activities, and check on elderly neighbors. Heat stroke is a serious risk.",
      icon: "thermometer",
    })
  } else if (weather.temperature >= 30) {
    advisories.push({
      level: "ALERT",
      title: "Heat Stress Advisory",
      message:
        "High temperatures may cause heat exhaustion. Stay hydrated, wear light clothing, limit outdoor activities during midday hours, and take frequent breaks in shade or air conditioning.",
      icon: "thermometer",
    })
  } else if (weather.temperature <= -10) {
    advisories.push({
      level: "DANGER",
      title: "Severe Cold Warning",
      message:
        "Extreme cold temperatures pose serious health risks. Frostbite can occur within minutes. Stay indoors, wear multiple layers if you must go outside, and protect extremities. Check heating systems.",
      icon: "thermometer",
    })
  } else if (weather.temperature <= 0) {
    advisories.push({
      level: "ALERT",
      title: "Hypothermia Risk",
      message:
        "Freezing temperatures detected. Wear warm, layered clothing, protect children and elderly, limit time outdoors, and watch for signs of hypothermia including shivering and confusion.",
      icon: "thermometer",
    })
  } else if (weather.temperature >= 20 && weather.temperature <= 25) {
    advisories.push({
      level: "OK",
      title: "Comfortable Temperature",
      message:
        "Temperature conditions are ideal for outdoor activities. Enjoy the pleasant weather while maintaining normal hydration and sun protection practices.",
      icon: "thermometer",
    })
  } else {
    advisories.push({
      level: "CAUTION",
      title: "Moderate Temperature",
      message:
        "Temperature is within normal range. Dress appropriately for the weather and maintain regular hydration, especially during physical activities.",
      icon: "thermometer",
    })
  }

  // Wind-based advisories
  if (weather.windSpeed >= 15) {
    advisories.push({
      level: "ALERT",
      title: "High Wind Advisory",
      message:
        "Strong winds may affect respiratory health and cause airborne debris. People with asthma or respiratory conditions should stay indoors. Secure loose objects and avoid areas with trees.",
      icon: "wind",
    })
  } else if (weather.windSpeed >= 10) {
    advisories.push({
      level: "CAUTION",
      title: "Respiratory Caution",
      message:
        "Moderate winds may increase airborne particles. Individuals with asthma, allergies, or respiratory conditions should limit prolonged outdoor exposure and carry necessary medications.",
      icon: "wind",
    })
  } else {
    advisories.push({
      level: "OK",
      title: "Calm Wind Conditions",
      message:
        "Wind conditions are favorable. Air quality should be stable, making it a good time for outdoor activities and exercise.",
      icon: "wind",
    })
  }

  // Solar radiation / UV advisories
  if (weather.solarRadiation >= 6) {
    advisories.push({
      level: "ALERT",
      title: "High UV Exposure Risk",
      message:
        "Very high solar radiation levels. UV exposure can cause sunburn within 15-20 minutes. Wear SPF 30+ sunscreen, protective clothing, sunglasses, and seek shade during peak hours (10 AM - 4 PM).",
      icon: "sun",
    })
  } else if (weather.solarRadiation >= 4) {
    advisories.push({
      level: "CAUTION",
      title: "UV Protection Recommended",
      message:
        "Moderate to high solar radiation. Apply sunscreen (SPF 15+), wear a hat and sunglasses, and limit direct sun exposure during midday. Reapply sunscreen every 2 hours.",
      icon: "sun",
    })
  } else {
    advisories.push({
      level: "OK",
      title: "Low UV Exposure",
      message:
        "Solar radiation levels are low. Minimal sun protection needed, though basic sunscreen is still recommended for extended outdoor activities.",
      icon: "sun",
    })
  }

  // Precipitation-based advisories
  if (weather.precipitation >= 50) {
    advisories.push({
      level: "ALERT",
      title: "Heavy Rainfall Warning",
      message:
        "Significant rainfall may cause flooding and increase waterborne disease risk. Avoid flooded areas, ensure proper drainage around your home, and boil water if supply is compromised.",
      icon: "droplets",
    })
  } else if (weather.precipitation >= 20) {
    advisories.push({
      level: "CAUTION",
      title: "Wet Weather Advisory",
      message:
        "Moderate rainfall increases slip hazards and may affect air quality. Use caution when walking, drive carefully, and be aware of increased mold growth in damp areas.",
      icon: "droplets",
    })
  } else if (weather.precipitation > 0) {
    advisories.push({
      level: "OK",
      title: "Light Precipitation",
      message:
        "Light rain detected. No significant health concerns, but carry an umbrella and watch for slippery surfaces.",
      icon: "droplets",
    })
  }

  return advisories
}
