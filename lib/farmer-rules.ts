import type { WeatherData, FarmerWarning } from "./types"

export function generateFarmerWarnings(weather: WeatherData, cropType: string): FarmerWarning[] {
  const warnings: FarmerWarning[] = []

  // Heavy precipitation warnings
  if (weather.precipitation > 50) {
    warnings.push({
      severity: "HIGH",
      title: "Severe Flooding Risk",
      message: "Extremely heavy rainfall may cause severe flooding and waterlogging in fields.",
      recommendations: [
        "Postpone all planting and harvesting operations immediately",
        "Ensure proper field drainage systems are functioning",
        "Move equipment and stored crops to higher ground",
        "Monitor fields for standing water and soil erosion",
        "Consider emergency drainage measures if available",
      ],
    })
  } else if (weather.precipitation > 30) {
    warnings.push({
      severity: "HIGH",
      title: "Heavy Rain Warning",
      message: "Significant rainfall detected. High risk of flooding and soil saturation.",
      recommendations: [
        "Avoid planting or harvesting operations today",
        "Do not operate heavy machinery on wet soil to prevent compaction",
        "Check drainage systems and clear any blockages",
        "Delay fertilizer or pesticide applications",
        "Monitor crops for signs of waterlogging stress",
      ],
    })
  } else if (weather.precipitation > 15) {
    warnings.push({
      severity: "MEDIUM",
      title: "Moderate Rainfall Advisory",
      message: "Moderate rain may affect field operations and increase disease pressure.",
      recommendations: [
        "Postpone spraying operations until conditions improve",
        "Avoid working wet soil to prevent compaction",
        "Monitor crops for fungal diseases in humid conditions",
        "Ensure adequate field drainage",
      ],
    })
  }

  // Strong wind warnings
  if (weather.windSpeed > 15) {
    warnings.push({
      severity: "HIGH",
      title: "Dangerous Wind Conditions",
      message: "Very strong winds pose serious risks to crops and farm operations.",
      recommendations: [
        "Secure or move all loose equipment and materials",
        "Do not spray pesticides or fertilizers - high drift risk",
        "Protect greenhouse structures and check anchoring",
        "Postpone tree pruning or tall crop maintenance",
        "Monitor crops for wind damage and lodging",
        "Keep workers away from tall structures and trees",
      ],
    })
  } else if (weather.windSpeed > 12) {
    warnings.push({
      severity: "HIGH",
      title: "High Wind Alert",
      message: "Strong winds will affect spraying operations and may damage crops.",
      recommendations: [
        "Cancel all pesticide and herbicide spraying operations",
        "Secure greenhouses, shade structures, and row covers",
        "Avoid working near tall crops or trees",
        "Check irrigation systems for wind damage",
        "Monitor young plants and provide support if needed",
      ],
    })
  } else if (weather.windSpeed > 8) {
    warnings.push({
      severity: "MEDIUM",
      title: "Moderate Wind Caution",
      message: "Moderate winds may affect precision operations.",
      recommendations: [
        "Use caution with spray applications - check drift potential",
        "Secure lightweight materials and equipment",
        "Monitor tall crops for lodging risk",
      ],
    })
  }

  // Frost and cold temperature warnings
  if (weather.temperatureMin <= -5) {
    warnings.push({
      severity: "HIGH",
      title: "Severe Frost Warning",
      message: "Extreme cold temperatures will cause severe crop damage.",
      recommendations: [
        "Implement emergency frost protection measures immediately",
        "Use frost blankets, row covers, or wind machines if available",
        "Run irrigation systems if appropriate for your crop type",
        "Expect significant damage to unprotected sensitive crops",
        "Plan for potential crop loss and insurance claims",
      ],
    })
  } else if (weather.temperatureMin <= 2) {
    const cropSpecificAdvice = getCropSpecificFrostAdvice(cropType)
    warnings.push({
      severity: "HIGH",
      title: "Frost Risk Alert",
      message: "Freezing temperatures expected. Sensitive crops are at high risk.",
      recommendations: [
        "Protect sensitive crops with row covers or frost blankets tonight",
        "Consider running irrigation systems before frost (if appropriate)",
        "Move potted plants and seedlings to protected areas",
        "Harvest mature sensitive crops before nightfall if possible",
        ...cropSpecificAdvice,
      ],
    })
  } else if (weather.temperatureMin <= 5) {
    warnings.push({
      severity: "MEDIUM",
      title: "Cold Temperature Advisory",
      message: "Near-freezing temperatures may stress sensitive crops.",
      recommendations: [
        "Monitor sensitive crops closely for cold stress",
        "Prepare frost protection materials for quick deployment",
        "Delay planting of warm-season crops",
        "Protect young transplants and seedlings",
      ],
    })
  }

  // Heat stress warnings
  if (weather.temperature >= 38) {
    warnings.push({
      severity: "HIGH",
      title: "Extreme Heat Warning",
      message: "Dangerously high temperatures will cause severe crop stress.",
      recommendations: [
        "Increase irrigation frequency to prevent wilting",
        "Avoid all non-essential field work during peak heat hours",
        "Monitor crops for heat stress symptoms (wilting, leaf burn)",
        "Provide shade for livestock and ensure adequate water",
        "Delay harvesting operations to early morning or evening",
        "Check irrigation systems for proper function",
      ],
    })
  } else if (weather.temperature >= 35) {
    warnings.push({
      severity: "HIGH",
      title: "Heat Stress Alert",
      message: "Very high temperatures will stress crops and reduce yields.",
      recommendations: [
        "Increase irrigation to maintain soil moisture",
        "Schedule field work for early morning or late evening",
        "Monitor crops for signs of heat stress and wilting",
        "Avoid transplanting or planting during heat wave",
        "Ensure adequate ventilation in greenhouses",
      ],
    })
  } else if (weather.temperature >= 32) {
    warnings.push({
      severity: "MEDIUM",
      title: "High Temperature Caution",
      message: "Hot weather may affect crop development and increase water needs.",
      recommendations: [
        "Adjust irrigation schedules to meet increased water demand",
        "Monitor soil moisture levels more frequently",
        "Avoid stressing crops with heavy pruning or cultivation",
        "Schedule intensive work for cooler parts of the day",
      ],
    })
  }

  // High solar radiation / UV warnings
  if (weather.solarRadiation >= 7) {
    warnings.push({
      severity: "MEDIUM",
      title: "High Solar Radiation",
      message: "Very high solar radiation may cause sunscald on sensitive crops.",
      recommendations: [
        "Consider shade cloth for sensitive crops and young plants",
        "Monitor fruit crops for sunscald damage",
        "Ensure adequate irrigation to help plants cope with heat",
        "Protect workers with shade and frequent breaks",
      ],
    })
  }

  // Drought conditions (low precipitation + high temperature)
  if (weather.precipitation < 1 && weather.temperature > 30) {
    warnings.push({
      severity: "MEDIUM",
      title: "Drought Stress Conditions",
      message: "Hot, dry weather increases water stress on crops.",
      recommendations: [
        "Prioritize irrigation for high-value or sensitive crops",
        "Monitor soil moisture levels daily",
        "Consider mulching to conserve soil moisture",
        "Reduce cultivation to minimize moisture loss",
        "Watch for signs of drought stress in crops",
      ],
    })
  }

  // Optimal conditions message
  if (
    warnings.length === 0 &&
    weather.temperature >= 15 &&
    weather.temperature <= 28 &&
    weather.precipitation < 10 &&
    weather.windSpeed < 8
  ) {
    warnings.push({
      severity: "LOW",
      title: "Favorable Conditions",
      message: "Weather conditions are ideal for most agricultural operations.",
      recommendations: [
        "Good conditions for planting, transplanting, and field preparation",
        "Suitable weather for pesticide and fertilizer applications",
        "Ideal time for harvesting operations",
        "Consider completing time-sensitive tasks while conditions are favorable",
      ],
    })
  }

  return warnings
}

function getCropSpecificFrostAdvice(cropType: string): string[] {
  const advice: Record<string, string[]> = {
    tomatoes: ["Tomatoes are highly frost-sensitive - expect total loss if unprotected"],
    citrus: ["Citrus trees can suffer severe damage - protect young trees especially"],
    vegetables: ["Most vegetables are frost-sensitive - harvest mature crops immediately"],
    corn: ["Young corn is vulnerable to frost - mature corn is more tolerant"],
    wheat: ["Winter wheat is frost-tolerant, but monitor for freeze damage"],
    rice: ["Rice seedlings are frost-sensitive - delay planting if not yet started"],
  }

  return advice[cropType] || ["Check frost tolerance for your specific crop variety"]
}
