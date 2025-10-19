"use client"

import { useEffect, useRef } from "react"

interface RoutePoint {
  name: string
  lat: number
  lng: number
  status: "completed" | "current" | "pending"
}

interface DeliveryMapProps {
  routes: RoutePoint[]
}

export function DeliveryMap({ routes }: DeliveryMapProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (!canvasRef.current || routes.length === 0) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    // Set canvas size
    canvas.width = canvas.offsetWidth
    canvas.height = canvas.offsetHeight

    // Calculate bounds
    const lats = routes.map((r) => r.lat)
    const lngs = routes.map((r) => r.lng)
    const minLat = Math.min(...lats)
    const maxLat = Math.max(...lats)
    const minLng = Math.min(...lngs)
    const maxLng = Math.max(...lngs)

    const padding = 40
    const mapWidth = canvas.width - padding * 2
    const mapHeight = canvas.height - padding * 2

    // Scale function
    const scale = (lat: number, lng: number) => {
      const x = padding + ((lng - minLng) / (maxLng - minLng)) * mapWidth
      const y = padding + ((maxLat - lat) / (maxLat - minLat)) * mapHeight
      return { x, y }
    }

    // Draw background
    ctx.fillStyle = "#f5f5f5"
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    // Draw grid
    ctx.strokeStyle = "#e0e0e0"
    ctx.lineWidth = 1
    for (let i = 0; i <= 5; i++) {
      const x = padding + (mapWidth / 5) * i
      const y = padding + (mapHeight / 5) * i
      ctx.beginPath()
      ctx.moveTo(x, padding)
      ctx.lineTo(x, canvas.height - padding)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(padding, y)
      ctx.lineTo(canvas.width - padding, y)
      ctx.stroke()
    }

    // Draw route line
    ctx.strokeStyle = "#33CCFF"
    ctx.lineWidth = 3
    ctx.beginPath()
    const firstPoint = scale(routes[0].lat, routes[0].lng)
    ctx.moveTo(firstPoint.x, firstPoint.y)

    for (let i = 1; i < routes.length; i++) {
      const point = scale(routes[i].lat, routes[i].lng)
      if (routes[i].status === "completed") {
        ctx.strokeStyle = "#33CCFF"
        ctx.lineWidth = 4
      } else {
        ctx.strokeStyle = "#d0d0d0"
        ctx.lineWidth = 2
      }
      ctx.lineTo(point.x, point.y)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(point.x, point.y)
    }

    // Draw points
    routes.forEach((route, index) => {
      const { x, y } = scale(route.lat, route.lng)

      // Draw circle
      ctx.beginPath()
      ctx.arc(x, y, 8, 0, Math.PI * 2)
      if (route.status === "completed") {
        ctx.fillStyle = "#33CCFF"
      } else if (route.status === "current") {
        ctx.fillStyle = "#FF6B35"
      } else {
        ctx.fillStyle = "#d0d0d0"
      }
      ctx.fill()

      // Draw border
      ctx.strokeStyle = "white"
      ctx.lineWidth = 2
      ctx.stroke()

      // Draw label
      ctx.fillStyle = "#333"
      ctx.font = "12px sans-serif"
      ctx.textAlign = "center"
      ctx.fillText(route.name, x, y + 25)
    })
  }, [routes])

  return (
    <canvas ref={canvasRef} className="w-full h-[400px] rounded-lg border bg-white" style={{ minHeight: "400px" }} />
  )
}
