"use client"

import { Button } from "@/components/ui/button"
import { useApp } from "@/contexts/app-context"
import { Languages, Moon, Sun, ArrowRight } from "lucide-react"
import Link from "next/link"
import { HealthSection } from "@/components/landing/health-section"
import { AgricultureSection } from "@/components/landing/agriculture-section"
import { DeveloperSection } from "@/components/landing/developer-section"

export default function LandingPage() {
  const { language, setLanguage, theme, setTheme, t } = useApp()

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
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-blue-950/50 to-purple-950/70" />
        <div className="absolute inset-0 bg-gradient-to-br from-transparent via-cyan-500/5 to-purple-500/10" />
      </div>

      <div className="relative z-10">
        {/* Header */}
        <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="text-3xl animate-float">🌍</div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 via-cyan-400 to-purple-400 bg-clip-text text-transparent">
                  {t("appTitle")}
                </h1>
              </div>

              <div className="flex gap-2">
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

                <Link href="/weather">
                  <Button className="gap-2">
                    {t("openWeatherApp")}
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </header>

        {/* Hero Section */}
        <section className="container mx-auto px-4 py-20 text-center">
          <div className="max-w-4xl mx-auto space-y-6 animate-slide-in-up">
            <h2 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-blue-400 via-cyan-400 to-purple-400 bg-clip-text text-transparent leading-tight">
              {t("heroTitle")}
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">{t("heroSubtitle")}</p>
            <div className="flex gap-4 justify-center pt-4 flex-wrap">
              <Link href="/weather">
                <Button size="lg" className="gap-2">
                  {t("getStarted")}
                  <ArrowRight className="h-5 w-5" />
                </Button>
              </Link>
              <Link href="/planner">
                <Button size="lg" variant="default" className="gap-2 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600">
                  🗓️ {t("smartPlanner")}
                </Button>
              </Link>
              <Button size="lg" variant="outline" className="gap-2 bg-transparent" asChild>
                <a href="#developer-api">{t("viewAPIDocs")}</a>
              </Button>
            </div>
          </div>
        </section>

        {/* Main Sections */}
        <main className="container mx-auto px-4 py-12 space-y-20">
          {/* Health Section */}
          <section id="health" className="scroll-mt-20">
            <HealthSection />
          </section>

          {/* Agriculture Section */}
          <section id="agriculture" className="scroll-mt-20">
            <AgricultureSection />
          </section>

          {/* Developer Section */}
          <section id="developer-api" className="scroll-mt-20">
            <DeveloperSection />
          </section>
        </main>

        {/* Footer */}
        <footer className="border-t border-border bg-card/50 backdrop-blur-sm mt-20">
          <div className="container mx-auto px-4 py-8">
            <div className="text-center text-sm text-muted-foreground">
              <p>{t("footerText")}</p>
            </div>
          </div>
        </footer>
      </div>
    </div>
  )
}
