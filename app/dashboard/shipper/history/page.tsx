"use client"

import { useEffect, useState } from "react"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useAuth } from "@/lib/auth"
import { Package, TrendingUp } from "lucide-react"

interface Order {
  id: string
  trackingNumber: string
  productName: string
  customerName: string
  customerAddress: string
  status: string
  updatedAt: string
}

const statusLabels: Record<string, string> = {
  delivered: "Đã giao hàng",
  failed: "Giao thất bại",
}

const statusColors: Record<string, string> = {
  delivered: "bg-chart-2",
  failed: "bg-destructive",
}

export default function ShipperHistoryPage() {
  const { user } = useAuth()
  const [orders, setOrders] = useState<Order[]>([])
  const [stats, setStats] = useState({
    totalDelivered: 0,
    totalFailed: 0,
    successRate: 0,
  })

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await fetch("/orders.json")
        const allOrders = await response.json()
        const shipperOrders = allOrders.filter(
          (o: any) => o.shipperId === user?.id && (o.status === "delivered" || o.status === "failed"),
        )

        const delivered = shipperOrders.filter((o: any) => o.status === "delivered").length
        const failed = shipperOrders.filter((o: any) => o.status === "failed").length
        const total = delivered + failed

        setOrders(shipperOrders)
        setStats({
          totalDelivered: delivered,
          totalFailed: failed,
          successRate: total > 0 ? Math.round((delivered / total) * 100) : 0,
        })
      } catch (error) {
        console.error("Error fetching orders:", error)
      }
    }

    fetchOrders()
  }, [user])

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Lịch sử giao hàng</h1>
          <p className="text-muted-foreground">Xem lại các đơn hàng đã giao</p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Đã giao</CardTitle>
              <Package className="h-4 w-4 text-chart-2" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalDelivered}</div>
              <p className="text-xs text-muted-foreground">Giao hàng thành công</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Thất bại</CardTitle>
              <Package className="h-4 w-4 text-destructive" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalFailed}</div>
              <p className="text-xs text-muted-foreground">Giao hàng thất bại</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Tỷ lệ thành công</CardTitle>
              <TrendingUp className="h-4 w-4 text-chart-2" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.successRate}%</div>
              <p className="text-xs text-muted-foreground">Hiệu suất giao hàng</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Lịch sử đơn hàng</CardTitle>
            <CardDescription>Tổng cộng {orders.length} đơn hàng đã hoàn thành</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="flex flex-col md:flex-row md:items-center justify-between p-4 rounded-lg border gap-3"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="font-medium">{order.productName}</p>
                      <Badge className={statusColors[order.status]}>{statusLabels[order.status]}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">Mã: {order.trackingNumber}</p>
                    <p className="text-sm text-muted-foreground">Khách hàng: {order.customerName}</p>
                    <p className="text-sm text-muted-foreground">{order.customerAddress}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {new Date(order.updatedAt).toLocaleString("vi-VN")}
                    </p>
                  </div>
                </div>
              ))}

              {orders.length === 0 && (
                <div className="text-center py-12">
                  <p className="text-muted-foreground">Chưa có lịch sử giao hàng</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}
