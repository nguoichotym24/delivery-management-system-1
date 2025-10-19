"use client"

import { useEffect, useState } from "react"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Search } from "lucide-react"

interface Order {
  id: string
  trackingNumber: string
  productName: string
  customerName: string
  status: string
  createdAt: string
}

const statusLabels: Record<string, string> = {
  warehouse_received: "Đã nhận tại kho",
  assigned_shipper: "Đã phân công shipper",
  in_transit: "Đang giao hàng",
}

const statusColors: Record<string, string> = {
  warehouse_received: "bg-chart-3",
  assigned_shipper: "bg-chart-2",
  in_transit: "bg-chart-1",
}

export default function InventoryPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [filteredOrders, setFilteredOrders] = useState<Order[]>([])
  const [searchTerm, setSearchTerm] = useState("")

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await fetch("/orders.json")
        const allOrders = await response.json()
        const inventoryOrders = allOrders.filter(
          (o: any) => o.status === "warehouse_received" || o.status === "assigned_shipper" || o.status === "in_transit",
        )
        setOrders(inventoryOrders)
        setFilteredOrders(inventoryOrders)
      } catch (error) {
        console.error("Error fetching orders:", error)
      }
    }

    fetchOrders()
  }, [])

  useEffect(() => {
    if (searchTerm) {
      const filtered = orders.filter(
        (order) =>
          order.trackingNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
          order.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          order.customerName.toLowerCase().includes(searchTerm.toLowerCase()),
      )
      setFilteredOrders(filtered)
    } else {
      setFilteredOrders(orders)
    }
  }, [searchTerm, orders])

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Hàng trong kho</h1>
          <p className="text-muted-foreground">Theo dõi tất cả hàng hóa đang trong kho và đang giao</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Tìm kiếm hàng hóa</CardTitle>
            <CardDescription>Tổng cộng {filteredOrders.length} đơn hàng</CardDescription>
            <div className="relative mt-4">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Tìm kiếm theo mã vận đơn, sản phẩm, khách hàng..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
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
                    <p className="text-sm text-muted-foreground">Khách hàng: {order.customerName}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {new Date(order.createdAt).toLocaleDateString("vi-VN")}
                    </p>
                  </div>
                </div>
              ))}

              {filteredOrders.length === 0 && (
                <div className="text-center py-12">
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
