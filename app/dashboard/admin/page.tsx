"use client"

import { useEffect, useState } from "react"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Package, Users, TrendingUp, DollarSign } from "lucide-react"
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Line, LineChart } from "recharts"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"

const orderChartData = [
  { month: "T1", total: 145, delivered: 120, failed: 5, pending: 20 },
  { month: "T2", total: 162, delivered: 140, failed: 7, pending: 15 },
  { month: "T3", total: 158, delivered: 135, failed: 8, pending: 15 },
  { month: "T4", total: 181, delivered: 160, failed: 6, pending: 15 },
  { month: "T5", total: 175, delivered: 155, failed: 5, pending: 15 },
  { month: "T6", total: 197, delivered: 175, failed: 7, pending: 15 },
]

const revenueChartData = [
  { month: "T1", revenue: 425000000 },
  { month: "T2", revenue: 485000000 },
  { month: "T3", revenue: 465000000 },
  { month: "T4", revenue: 545000000 },
  { month: "T5", revenue: 525000000 },
  { month: "T6", revenue: 595000000 },
]

const chartConfig = {
  total: {
    label: "Tổng đơn",
    color: "#33CCFF",
  },
  delivered: {
    label: "Đã giao",
    color: "#10B981",
  },
  failed: {
    label: "Thất bại",
    color: "#EF4444",
  },
  pending: {
    label: "Chờ xử lý",
    color: "#F59E0B",
  },
  revenue: {
    label: "Doanh thu",
    color: "#8B5CF6",
  },
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState({
    totalOrders: 0,
    totalUsers: 0,
    totalRevenue: 0,
    successRate: 0,
  })

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [ordersRes, customersRes, sellersRes, shippersRes, warehouseRes, adminRes] = await Promise.all([
          fetch("/orders.json"),
          fetch("/customers.json"),
          fetch("/sellers.json"),
          fetch("/shippers.json"),
          fetch("/warehouses.json"),
          fetch("/admin.json"),
        ])

        const orders = await ordersRes.json()
        const customers = await customersRes.json()
        const sellers = await sellersRes.json()
        const shippers = await shippersRes.json()
        const warehouses = await warehouseRes.json()
        const admins = await adminRes.json()

        const totalUsers = customers.length + sellers.length + shippers.length + warehouses.length + admins.length
        const delivered = orders.filter((o: any) => o.status === "delivered").length
        const total = orders.length

        setStats({
          totalOrders: total,
          totalUsers: totalUsers,
          totalRevenue: orders.reduce((sum: number, o: any) => sum + o.productValue, 0),
          successRate: total > 0 ? Math.round((delivered / total) * 100) : 0,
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
        <div className="animate-in fade-in slide-in-from-top-4 duration-700">
          <h1 className="text-3xl font-bold tracking-tight">Tổng quan hệ thống</h1>
          <p className="text-muted-foreground">Theo dõi hiệu suất và thống kê toàn hệ thống</p>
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
              <CardTitle className="text-sm font-medium">Người dùng</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalUsers}</div>
              <p className="text-xs text-muted-foreground">Tổng người dùng</p>
            </CardContent>
          </Card>

          <Card
            className="animate-in fade-in slide-in-from-bottom-4 duration-700 hover:shadow-lg transition-all hover:-translate-y-1"
            style={{ animationDelay: "200ms" }}
          >
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Doanh thu</CardTitle>
              <DollarSign className="h-4 w-4 text-chart-2" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{(stats.totalRevenue / 1000000).toFixed(0)}M</div>
              <p className="text-xs text-muted-foreground">Tổng giá trị đơn hàng</p>
            </CardContent>
          </Card>

          <Card
            className="animate-in fade-in slide-in-from-bottom-4 duration-700 hover:shadow-lg transition-all hover:-translate-y-1"
            style={{ animationDelay: "300ms" }}
          >
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Tỷ lệ thành công</CardTitle>
              <TrendingUp className="h-4 w-4 text-chart-2" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.successRate}%</div>
              <p className="text-xs text-muted-foreground">Giao hàng thành công</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <Card className="animate-in fade-in slide-in-from-left-8 duration-700" style={{ animationDelay: "400ms" }}>
            <CardHeader>
              <CardTitle>Thống kê đơn hàng</CardTitle>
              <CardDescription>Phân tích đơn hàng theo trạng thái 6 tháng gần đây</CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer config={chartConfig} className="h-[300px] w-full">
                <BarChart data={orderChartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="month" tickLine={false} axisLine={false} />
                  <YAxis tickLine={false} axisLine={false} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="delivered" fill="#10B981" radius={[4, 4, 0, 0]} stackId="a" />
                  <Bar dataKey="failed" fill="#EF4444" radius={[4, 4, 0, 0]} stackId="a" />
                  <Bar dataKey="pending" fill="#F59E0B" radius={[4, 4, 0, 0]} stackId="a" />
                </BarChart>
              </ChartContainer>
            </CardContent>
          </Card>

          <Card className="animate-in fade-in slide-in-from-right-8 duration-700" style={{ animationDelay: "400ms" }}>
            <CardHeader>
              <CardTitle>Doanh thu theo tháng</CardTitle>
              <CardDescription>Xu hướng doanh thu 6 tháng gần đây</CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer config={chartConfig} className="h-[300px] w-full">
                <LineChart data={revenueChartData}>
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
                  <Line type="monotone" dataKey="revenue" stroke="#8B5CF6" strokeWidth={2} dot={{ fill: "#8B5CF6" }} />
                </LineChart>
              </ChartContainer>
            </CardContent>
          </Card>
        </div>

        <Card className="animate-in fade-in slide-in-from-bottom-8 duration-700" style={{ animationDelay: "500ms" }}>
          <CardHeader>
            <CardTitle>Hoạt động gần đây</CardTitle>
            <CardDescription>Các sự kiện quan trọng trong hệ thống</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center gap-4 hover:bg-muted/50 p-2 rounded-lg transition-colors">
                <div className="h-2 w-2 rounded-full bg-chart-2 animate-pulse"></div>
                <div className="flex-1">
                  <p className="text-sm font-medium">Người dùng mới đăng ký</p>
                  <p className="text-xs text-muted-foreground">Seller: Cửa hàng thời trang XYZ</p>
                </div>
                <span className="text-xs text-muted-foreground">5 phút trước</span>
              </div>

              <div className="flex items-center gap-4 hover:bg-muted/50 p-2 rounded-lg transition-colors">
                <div className="h-2 w-2 rounded-full bg-chart-1"></div>
                <div className="flex-1">
                  <p className="text-sm font-medium">Đơn hàng mới được tạo</p>
                  <p className="text-xs text-muted-foreground">VN2025001234572 - Laptop MacBook Pro</p>
                </div>
                <span className="text-xs text-muted-foreground">15 phút trước</span>
              </div>

              <div className="flex items-center gap-4 hover:bg-muted/50 p-2 rounded-lg transition-colors">
                <div className="h-2 w-2 rounded-full bg-chart-2"></div>
                <div className="flex-1">
                  <p className="text-sm font-medium">Giao hàng thành công</p>
                  <p className="text-xs text-muted-foreground">VN2025001234567 - Điện thoại Samsung</p>
                </div>
                <span className="text-xs text-muted-foreground">1 giờ trước</span>
              </div>

              <div className="flex items-center gap-4 hover:bg-muted/50 p-2 rounded-lg transition-colors">
                <div className="h-2 w-2 rounded-full bg-chart-3"></div>
                <div className="flex-1">
                  <p className="text-sm font-medium">Shipper mới được thêm</p>
                  <p className="text-xs text-muted-foreground">Nguyễn Văn F - Xe máy</p>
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
