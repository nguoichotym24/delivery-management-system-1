"use client"

import type React from "react"

import { useState } from "react"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Search, Package } from "lucide-react"
import { useRouter } from "next/navigation"

export default function CustomerDashboardPage() {
  const [trackingNumber, setTrackingNumber] = useState("")
  const router = useRouter()

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (trackingNumber.trim()) {
      router.push(`/dashboard/customer/track/${trackingNumber}`)
    }
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Theo dõi đơn hàng</h1>
          <p className="text-muted-foreground">Nhập mã vận đơn để theo dõi đơn hàng của bạn</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Tra cứu đơn hàng</CardTitle>
            <CardDescription>Nhập mã vận đơn để xem chi tiết và trạng thái đơn hàng</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSearch} className="flex gap-2">
              <Input
                placeholder="Nhập mã vận đơn (VD: VN2025001234567)"
                value={trackingNumber}
                onChange={(e) => setTrackingNumber(e.target.value)}
                className="flex-1"
              />
              <Button type="submit">
                <Search className="h-4 w-4 mr-2" />
                Tra cứu
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Tổng đơn hàng</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">3</div>
              <p className="text-xs text-muted-foreground">Tất cả đơn hàng của bạn</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Đang giao</CardTitle>
              <Package className="h-4 w-4 text-chart-2" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">1</div>
              <p className="text-xs text-muted-foreground">Đơn hàng đang được giao</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Đã giao</CardTitle>
              <Package className="h-4 w-4 text-chart-2" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">1</div>
              <p className="text-xs text-muted-foreground">Đơn hàng đã giao thành công</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Mã vận đơn mẫu</CardTitle>
            <CardDescription>Sử dụng các mã sau để xem demo</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between p-2 rounded-lg bg-muted">
                <span className="font-mono">VN2025001234567</span>
                <span className="text-xs text-chart-2">Đã giao</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-muted">
                <span className="font-mono">VN2025001234568</span>
                <span className="text-xs text-chart-3">Đang giao</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-muted">
                <span className="font-mono">VN2025001234569</span>
                <span className="text-xs text-chart-4">Đã nhận tại kho</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}
