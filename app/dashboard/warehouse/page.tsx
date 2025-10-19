"use client"

import { useEffect, useState } from "react"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Package, PackageCheck, Truck, AlertCircle } from "lucide-react"

export default function WarehouseDashboardPage() {
  const [stats, setStats] = useState({
    totalInWarehouse: 0,
    pendingReceive: 0,
    readyToShip: 0,
    inTransit: 0,
  })

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch("/orders.json")
        const orders = await response.json()

        setStats({
          totalInWarehouse: orders.filter((o: any) => o.status === "warehouse_received").length,
          pendingReceive: orders.filter((o: any) => o.status === "pending").length,
          readyToShip: orders.filter((o: any) => o.status === "assigned_shipper").length,
          inTransit: orders.filter((o: any) => o.status === "in_transit").length,
        })
      } catch (error) {
        console.error("Error fetching stats:", error)
      }
    }

    fetchStats()
  }, [])

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Tổng quan kho</h1>
          <p className="text-muted-foreground">Theo dõi tình trạng hàng hóa trong kho</p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Chờ nhận hàng</CardTitle>
              <AlertCircle className="h-4 w-4 text-chart-4" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.pendingReceive}</div>
              <p className="text-xs text-muted-foreground">Đơn hàng chờ nhận</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Trong kho</CardTitle>
              <Package className="h-4 w-4 text-chart-3" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalInWarehouse}</div>
              <p className="text-xs text-muted-foreground">Đã nhận tại kho</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Sẵn sàng giao</CardTitle>
              <PackageCheck className="h-4 w-4 text-chart-2" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.readyToShip}</div>
              <p className="text-xs text-muted-foreground">Đã phân công shipper</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Đang giao</CardTitle>
              <Truck className="h-4 w-4 text-chart-1" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.inTransit}</div>
              <p className="text-xs text-muted-foreground">Đang trên đường giao</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Hoạt động gần đây</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center gap-4 p-3 rounded-lg bg-muted">
                <div className="h-10 w-10 rounded-full bg-chart-2 flex items-center justify-center">
                  <PackageCheck className="h-5 w-5 text-white" />
                </div>
                <div className="flex-1">
                  <p className="font-medium">Đã nhận hàng từ Cửa hàng điện tử ABC</p>
                  <p className="text-sm text-muted-foreground">Mã vận đơn: VN2025001234569</p>
                </div>
                <span className="text-xs text-muted-foreground">10 phút trước</span>
              </div>

              <div className="flex items-center gap-4 p-3 rounded-lg bg-muted">
                <div className="h-10 w-10 rounded-full bg-chart-1 flex items-center justify-center">
                  <Truck className="h-5 w-5 text-white" />
                </div>
                <div className="flex-1">
                  <p className="font-medium">Đã phân công shipper Phạm Văn D</p>
                  <p className="text-sm text-muted-foreground">Mã vận đơn: VN2025001234568</p>
                </div>
                <span className="text-xs text-muted-foreground">1 giờ trước</span>
              </div>

              <div className="flex items-center gap-4 p-3 rounded-lg bg-muted">
                <div className="h-10 w-10 rounded-full bg-chart-2 flex items-center justify-center">
                  <PackageCheck className="h-5 w-5 text-white" />
                </div>
                <div className="flex-1">
                  <p className="font-medium">Giao hàng thành công</p>
                  <p className="text-sm text-muted-foreground">Mã vận đơn: VN2025001234567</p>
                </div>
                <span className="text-xs text-muted-foreground">2 giờ trước</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}
