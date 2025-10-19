"use client"

import { useEffect, useState } from "react"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import { Package, Eye } from "lucide-react"
import Link from "next/link"
import { AdvancedSearchFilter } from "@/components/advanced-search-filter"

interface Order {
  id: string
  trackingNumber: string
  customerName: string
  customerEmail: string
  productName: string
  productValue: number
  status: string
  warehouseName: string
  shipperName: string | null
  createdAt: string
}

const statusLabels: Record<string, string> = {
  pending: "Chờ xử lý",
  warehouse_received: "Đã nhận tại kho",
  assigned_shipper: "Đã phân công shipper",
  in_transit: "Đang giao hàng",
  delivered: "Đã giao hàng",
  failed: "Giao thất bại",
}

const statusColors: Record<string, string> = {
  pending: "bg-chart-4",
  warehouse_received: "bg-chart-3",
  assigned_shipper: "bg-chart-2",
  in_transit: "bg-chart-1",
  delivered: "bg-chart-2",
  failed: "bg-destructive",
}

export default function AdminOrdersPage() {
  const { toast } = useToast()
  const [orders, setOrders] = useState<Order[]>([])
  const [filteredOrders, setFilteredOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await fetch("/orders.json")
        const data = await response.json()
        setOrders(data)
        setFilteredOrders(data)
      } catch (error) {
        console.error("Error fetching orders:", error)
        toast({
          title: "Lỗi",
          description: "Không thể tải danh sách đơn hàng",
          variant: "destructive",
        })
      } finally {
        setLoading(false)
      }
    }

    fetchOrders()
  }, [toast])

  const handleFilter = (filters: any) => {
    let filtered = orders

    if (filters.searchTerm) {
      const term = filters.searchTerm.toLowerCase()
      filtered = filtered.filter(
        (o) =>
          o.trackingNumber.toLowerCase().includes(term) ||
          o.customerName.toLowerCase().includes(term) ||
          o.customerEmail.toLowerCase().includes(term),
      )
    }

    if (filters.status) {
      filtered = filtered.filter((o) => o.status === filters.status)
    }

    if (filters.warehouse) {
      filtered = filtered.filter((o) => o.warehouseName === filters.warehouse)
    }

    if (filters.shipper) {
      filtered = filtered.filter((o) => o.shipperName === filters.shipper)
    }

    if (filters.dateFrom) {
      filtered = filtered.filter((o) => new Date(o.createdAt) >= new Date(filters.dateFrom))
    }

    if (filters.dateTo) {
      filtered = filtered.filter((o) => new Date(o.createdAt) <= new Date(filters.dateTo))
    }

    if (filters.priceFrom) {
      filtered = filtered.filter((o) => o.productValue >= Number.parseFloat(filters.priceFrom))
    }

    if (filters.priceTo) {
      filtered = filtered.filter((o) => o.productValue <= Number.parseFloat(filters.priceTo))
    }

    setFilteredOrders(filtered)
    toast({
      title: "Bộ lọc đã áp dụng",
      description: `Tìm thấy ${filtered.length} đơn hàng`,
    })
  }

  const handleReset = () => {
    setFilteredOrders(orders)
    toast({
      title: "Đã xóa bộ lọc",
      description: "Hiển thị tất cả đơn hàng",
    })
  }

  const statusOptions = Object.entries(statusLabels).map(([value, label]) => ({
    value,
    label,
  }))

  const warehouseOptions = Array.from(new Set(orders.map((o) => o.warehouseName))).map((name) => ({
    value: name,
    label: name,
  }))

  const shipperOptions = Array.from(
    new Set(orders.filter((o) => o.shipperName).map((o) => o.shipperName as string)),
  ).map((name) => ({
    value: name,
    label: name,
  }))

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-chart-1 mx-auto"></div>
            <p className="mt-4 text-muted-foreground">Đang tải danh sách đơn hàng...</p>
          </div>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Quản lý đơn hàng</h1>
          <p className="text-muted-foreground">Xem và quản lý tất cả đơn hàng trong hệ thống</p>
        </div>

        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Tổng đơn hàng</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{orders.length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Đang xử lý</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{orders.filter((o) => o.status === "pending").length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Đang giao</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{orders.filter((o) => o.status === "in_transit").length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Đã giao</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{orders.filter((o) => o.status === "delivered").length}</div>
            </CardContent>
          </Card>
        </div>

        <AdvancedSearchFilter
          onFilter={handleFilter}
          onReset={handleReset}
          statusOptions={statusOptions}
          warehouseOptions={warehouseOptions}
          shipperOptions={shipperOptions}
        />

        <Card>
          <CardHeader>
            <CardTitle>Danh sách đơn hàng</CardTitle>
            <CardDescription>Tổng cộng {filteredOrders.length} đơn hàng</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {filteredOrders.map((order) => (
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
                    <p className="text-sm text-muted-foreground">{order.customerName}</p>
                    <p className="text-sm text-muted-foreground">{order.productValue.toLocaleString("vi-VN")} ₫</p>
                  </div>
                  <Link href={`/dashboard/admin/orders/${order.id}`}>
                    <Button variant="outline" size="sm">
                      <Eye className="h-4 w-4 mr-2" />
                      Chi tiết
                    </Button>
                  </Link>
                </div>
              ))}

              {filteredOrders.length === 0 && (
                <div className="text-center py-12">
                  <Package className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">Không tìm thấy đơn hàng nào</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}
