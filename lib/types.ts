export interface LocationData {
  lat: number
  lon: number
  location: string
}

export interface WeatherData {
  date: string
  temperature: number
  temperatureMin: number
  temperatureMax: number
  precipitation: number
  windSpeed: number
  solarRadiation: number
  precipitationProbability?: number
  windDirection?: number
  uvIndex?: number
  evapotranspiration?: number
}

export interface HealthAdvisory {
  level: "OK" | "CAUTION" | "ALERT" | "DANGER"
  title: string
  message: string
  icon: string
}

export interface FarmerWarning {
  severity: "LOW" | "MEDIUM" | "HIGH"
  title: string
  message: string
  recommendations: string[]
}

export interface NASAEvent {
  id: string
  title: string
  description: string
  category: string
  date: string
  coordinates: [number, number][]
}
