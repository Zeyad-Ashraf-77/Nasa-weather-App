import { Loader2 } from "lucide-react"

export default function PlannerLoading() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-cyan-400 via-blue-500 to-indigo-600">
      <div className="text-center">
        <Loader2 className="h-16 w-16 animate-spin text-white mx-auto mb-4" />
        <p className="text-white text-lg font-medium">Loading Smart Planner...</p>
      </div>
    </div>
  )
}
