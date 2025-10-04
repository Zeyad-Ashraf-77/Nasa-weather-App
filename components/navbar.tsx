import { Satellite } from "lucide-react"

export function Navbar() {
  return (
    <nav className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-primary/10 p-2 rounded-lg">
            <Satellite className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-foreground">NASA Earth Observer</h1>
            <p className="text-xs text-muted-foreground">Powered by NASA APIs</p>
          </div>
        </div>
      </div>
    </nav>
  )
}
