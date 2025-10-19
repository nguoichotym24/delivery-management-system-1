"use client"

import { useEffect, useState } from "react"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Package, TrendingUp, DollarSign, Clock } from "lucide-react"
import { useAuth } from "@/lib/auth"
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"

const chartData = [
  { month: "T1", orders: 45, revenue: 125000000 },
  { month: "T2", orders: 52, revenue: 145000000 },
  { month: "T3", orders: 48, revenue: 135000000 },
  { month: "T4", orders: 61, revenue: 168000000 },
  { month: "T5", orders: 55, revenue: 152000000 },
  { month: "T6", orders: 67, revenue: 185000000 },
]

const chartConfig = {
  orders: {
    label: "Đơn hàng",
    color: "#33CCFF",
  },
  revenue: {
    label: "Doanh thu",
    color: "#FF6B35",
  },
}

export default function SellerDashboardPage() {
  const { user } = useAuth()
  const [stats, setStats] = useState({
    totalOrders: 0,
    pendingOrders: 0,
    deliveredOrders: 0,
    totalRevenue: 0,
  })

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch("/orders.json")
        const orders = await response.json()
        const sellerOrders = orders.filter((o: any) => o.sellerId === user?.id)

        setStats({
          totalOrders: sellerOrders.length,
          pendingOrders: sellerOrders.filter((o: any) => o.status === "pending").length,
          deliveredOrders: sellerOrders.filter((o: any) => o.status === "delivered").length,
          totalRevenue: sellerOrders.reduce((sum: number, o: any) => sum + o.productValue, 0),
        })
      } catch (error) {
        console.error("Error fetching stats:", error)
      }
    }

    fetchStats()
  }, [user])

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="animate-in fade-in slide-in-from-top-4 duration-700">
          <h1 className="text-3xl font-bold tracking-tight">Tổng quan</h1>
          <p className="text-muted-foreground">Xem thống kê và hiệu suất bán hàng của bạn</p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card className="animate-in fade-in slide-in-from-bottom-4 duration-700 hover:shadow-lg transition-all hover:-translate-y-1">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Tổng đơn hàng</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalOrders}</div>
              <p className="text-xs text-muted-foreground">Tất cả đơn hàng</p>
            </CardContent>
          </Card>

          <Card
            className="animate-in fade-in slide-in-from-bottom-4 duration-700 hover:shadow-lg transition-all hover:-translate-y-1"
            style={{ animationDelay: "100ms" }}
          >
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Chờ xử lý</CardTitle>
              <Clock className="h-4 w-4 text-chart-4" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.pendingOrders}</div>
              <p className="text-xs text-muted-foreground">Đơn hàng chờ gửi kho</p>
            </CardContent>
          </Card>

          <Card
            className="animate-in fade-in slide-in-from-bottom-4 duration-700 hover:shadow-lg transition-all hover:-translate-y-1"
            style={{ animationDelay: "200ms" }}
          >
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Đã giao</CardTitle>
              <TrendingUp className="h-4 w-4 text-chart-2" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.deliveredOrders}</div>
              <p className="text-xs text-muted-foreground">Giao hàng thành công</p>
            </CardContent>
          </Card>

          <Card
            className="animate-in fade-in slide-in-from-bottom-4 duration-700 hover:shadow-lg transition-all hover:-translate-y-1"
            style={{ animationDelay: "300ms" }}
          >
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Doanh thu</CardTitle>
              <DollarSign className="h-4 w-4 text-chart-2" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{(stats.totalRevenue / 1000000).toFixed(1)}M</div>
              <p className="text-xs text-muted-foreground">Tổng giá trị đơn hàng</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <Card className="animate-in fade-in slide-in-from-left-8 duration-700" style={{ animationDelay: "400ms" }}>
            <CardHeader>
              <CardTitle>Đơn hàng theo tháng</CardTitle>
              <CardDescription>Số lượng đơn hàng 6 tháng gần đây</CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer config={chartConfig} className="h-[300px] w-full">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="month" tickLine={false} axisLine={false} />
                  <YAxis tickLine={false} axisLine={false} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="orders" fill="#33CCFF" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ChartContainer>
            </CardContent>
          </Card>

          <Card className="animate-in fade-in slide-in-from-right-8 duration-700" style={{ animationDelay: "400ms" }}>
            <CardHeader>
              <CardTitle>Doanh thu theo tháng</CardTitle>
              <CardDescription>Doanh thu 6 tháng gần đây (triệu đồng)</CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer config={chartConfig} className="h-[300px] w-full">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="month" tickLine={false} axisLine={false} />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(value) => `${(value / 1000000).toFixed(0)}M`}
                  />
                  <ChartTooltip
                    content={
                      <ChartTooltipContent formatter={(value) => `${(Number(value) / 1000000).toFixed(1)}M ₫`} />
                    }
                  />
                  <Bar dataKey="revenue" fill="#FF6B35" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ChartContainer>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  )
}
