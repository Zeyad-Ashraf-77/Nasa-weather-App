export function exportToJSON(data: any, filename: string) {
  const jsonString = JSON.stringify(data, null, 2)
  const blob = new Blob([jsonString], { type: "application/json" })
  downloadBlob(blob, `${filename}.json`)
}

export function exportToCSV(data: any, filename: string) {
  let csvContent = ""

  // Add location info
  csvContent += "Location Information\n"
  csvContent += `Name,${data.location.name}\n`
  csvContent += `Latitude,${data.location.latitude}\n`
  csvContent += `Longitude,${data.location.longitude}\n`
  csvContent += `Export Date,${data.exportDate}\n\n`

  // Add weather data
  if (data.weather) {
    csvContent += "Weather Data (7-Day History)\n"
    csvContent +=
      "Date,Temperature (°C),Min Temp (°C),Max Temp (°C),Precipitation (mm),Wind Speed (m/s),Solar Radiation (kW-hr/m²/day)\n"
    data.weather.forEach((day: any) => {
      csvContent += `${day.date},${day.temperature},${day.temperatureMin},${day.temperatureMax},${day.precipitation},${day.windSpeed},${day.solarRadiation}\n`
    })
    csvContent += "\n"
  }

  // Add health advisories
  if (data.healthAdvisories) {
    csvContent += "Health Advisories\n"
    csvContent += "Level,Title,Message\n"
    data.healthAdvisories.forEach((advisory: any) => {
      csvContent += `${advisory.level},"${advisory.title}","${advisory.message.replace(/"/g, '""')}"\n`
    })
    csvContent += "\n"
  }

  // Add farmer warnings
  if (data.farmerWarnings) {
    csvContent += "Farmer Warnings\n"
    csvContent += "Severity,Title,Message,Recommendations\n"
    data.farmerWarnings.forEach((warning: any) => {
      const recommendations = warning.recommendations.join("; ")
      csvContent += `${warning.severity},"${warning.title}","${warning.message.replace(/"/g, '""')}","${recommendations.replace(/"/g, '""')}"\n`
    })
    csvContent += "\n"
  }

  // Add NASA events
  if (data.events) {
    csvContent += "NASA Events\n"
    csvContent += "ID,Title,Category,Date,Description\n"
    data.events.forEach((event: any) => {
      csvContent += `${event.id},"${event.title}",${event.category},${event.date},"${event.description.replace(/"/g, '""')}"\n`
    })
    csvContent += "\n"
  }

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
  downloadBlob(blob, `${filename}.csv`)
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
