"use client"

import { useEffect, useState } from "react"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import { useAuth } from "@/lib/auth"
import { Package, MapPin, Phone, CheckCircle2, XCircle, Upload, TrendingUp } from "lucide-react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { updateOrderStatusAction } from "@/app/actions/orders"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"

interface Order {
  id: string
  trackingNumber: string
  productName: string
  customerName: string
  customerPhone: string
  customerAddress: string
  status: string
  productValue: number
}

const statusLabels: Record<string, string> = {
  assigned_shipper: "Đã phân công",
  in_transit: "Đang giao hàng",
  delivered: "Đã giao hàng",
  failed: "Giao thất bại",
}

const statusColors: Record<string, string> = {
  assigned_shipper: "bg-chart-2",
  in_transit: "bg-chart-1",
  delivered: "bg-chart-2",
  failed: "bg-destructive",
}

export default function ShipperDashboardPage() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [orders, setOrders] = useState<Order[]>([])
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [showUpdateDialog, setShowUpdateDialog] = useState(false)
  const [newStatus, setNewStatus] = useState("")
  const [note, setNote] = useState("")
  const [updating, setUpdating] = useState(false)

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await fetch("/orders.json")
        const allOrders = await response.json()
        const shipperOrders = allOrders.filter(
          (o: any) => o.shipperId === user?.id && (o.status === "assigned_shipper" || o.status === "in_transit"),
        )
        setOrders(shipperOrders)
      } catch (error) {
        console.error("Error fetching orders:", error)
      }
    }

    fetchOrders()
  }, [user])

  const totalDelivered = orders.filter((o) => o.status === "delivered").length
  const totalFailed = orders.filter((o) => o.status === "failed").length
  const totalRevenue = orders.filter((o) => o.status === "delivered").reduce((sum, o) => sum + o.productValue * 0.05, 0) // 5% commission per delivery
  const systemFee = totalRevenue * 0.25 // System takes 25%
  const shipperEarnings = totalRevenue * 0.75 // Shipper gets 75%

  const revenueData = [
    {
      name: "Tổng doanh thu",
      value: totalRevenue,
    },
    {
      name: "Khấu trừ hệ thống (25%)",
      value: systemFee,
    },
    {
      name: "Thu nhập shipper (75%)",
      value: shipperEarnings,
    },
  ]

  const handleUpdateStatus = async () => {
    if (!selectedOrder || !newStatus) return

    setUpdating(true)

    try {
      const result = await updateOrderStatusAction(selectedOrder.id, newStatus as any, note, user?.name)

      if (result.success) {
        toast({
          title: "Cập nhật thành công!",
          description: `Đã cập nhật trạng thái đơn hàng ${selectedOrder.trackingNumber}`,
        })

        // Remove from list if delivered or failed
        if (newStatus === "delivered" || newStatus === "failed") {
          setOrders((prev) => prev.filter((o) => o.id !== selectedOrder.id))
        } else {
          setOrders((prev) => prev.map((o) => (o.id === selectedOrder.id ? { ...o, status: newStatus } : o)))
        }
      } else {
        toast({
          title: "Lỗi",
          description: result.error || "Không thể cập nhật trạng thái",
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Lỗi",
        description: "Đã xảy ra lỗi khi cập nhật trạng thái",
        variant: "destructive",
      })
    } finally {
      setUpdating(false)
      setShowUpdateDialog(false)
      setSelectedOrder(null)
      setNewStatus("")
      setNote("")
    }
  }

  const openUpdateDialog = (order: Order) => {
    setSelectedOrder(order)
    setNewStatus(order.status)
    setShowUpdateDialog(true)
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Bảng điều khiển Shipper</h1>
          <p className="text-muted-foreground">Quản lý đơn hàng và theo dõi doanh thu</p>
        </div>

        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Chờ giao</CardTitle>
              <Package className="h-4 w-4 text-chart-2" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{orders.filter((o) => o.status === "assigned_shipper").length}</div>
              <p className="text-xs text-muted-foreground">Đơn hàng chờ giao</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Đang giao</CardTitle>
              <Package className="h-4 w-4 text-chart-1" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{orders.filter((o) => o.status === "in_transit").length}</div>
              <p className="text-xs text-muted-foreground">Đang trên đường giao</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Đã giao</CardTitle>
              <CheckCircle2 className="h-4 w-4 text-chart-3" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalDelivered}</div>
              <p className="text-xs text-muted-foreground">Đơn hàng thành công</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Thu nhập</CardTitle>
              <TrendingUp className="h-4 w-4 text-chart-1" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {shipperEarnings.toLocaleString("vi-VN", { maximumFractionDigits: 0 })} ₫
              </div>
              <p className="text-xs text-muted-foreground">Thu nhập ròng</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Thống kê doanh thu</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-3 mb-6">
              <div className="p-4 rounded-lg bg-muted/50">
                <p className="text-sm text-muted-foreground mb-1">Tổng doanh thu</p>
                <p className="text-2xl font-bold">
                  {totalRevenue.toLocaleString("vi-VN", { maximumFractionDigits: 0 })} ₫
                </p>
              </div>
              <div className="p-4 rounded-lg bg-destructive/10">
                <p className="text-sm text-muted-foreground mb-1">Khấu trừ hệ thống (25%)</p>
                <p className="text-2xl font-bold">
                  {systemFee.toLocaleString("vi-VN", { maximumFractionDigits: 0 })} ₫
                </p>
              </div>
              <div className="p-4 rounded-lg bg-chart-3/10">
                <p className="text-sm text-muted-foreground mb-1">Thu nhập shipper (75%)</p>
                <p className="text-2xl font-bold text-chart-3">
                  {shipperEarnings.toLocaleString("vi-VN", { maximumFractionDigits: 0 })} ₫
                </p>
              </div>
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip formatter={(value) => `${value.toLocaleString("vi-VN", { maximumFractionDigits: 0 })} ₫`} />
                <Bar dataKey="value" fill="#33CCFF" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Danh sách đơn hàng</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {orders.map((order) => (
                <div key={order.id} className="p-4 rounded-lg border space-y-3">
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <p className="font-medium">{order.productName}</p>
                        <Badge className={statusColors[order.status]}>{statusLabels[order.status]}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">Mã: {order.trackingNumber}</p>
                    </div>
                  </div>

                  <div className="space-y-2 text-sm">
                    <div className="flex items-start gap-2">
                      <MapPin className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="font-medium">{order.customerName}</p>
                        <p className="text-muted-foreground">{order.customerAddress}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="h-4 w-4 text-muted-foreground" />
                      <p className="text-muted-foreground">{order.customerPhone}</p>
                    </div>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1 bg-transparent"
                      onClick={() => openUpdateDialog(order)}
                    >
                      Cập nhật trạng thái
                    </Button>
                  </div>
                </div>
              ))}

              {orders.length === 0 && (
                <div className="text-center py-12">
                  <p className="text-muted-foreground">Bạn chưa có đơn hàng nào được phân công</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <Dialog open={showUpdateDialog} onOpenChange={setShowUpdateDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cập nhật trạng thái đơn hàng</DialogTitle>
            <DialogDescription>Chọn trạng thái mới cho đơn hàng {selectedOrder?.trackingNumber}</DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Trạng thái</Label>
              <Select value={newStatus} onValueChange={setNewStatus}>
                <SelectTrigger>
                  <SelectValue placeholder="Chọn trạng thái" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="in_transit">
                    <div className="flex items-center gap-2">
                      <Package className="h-4 w-4" />
                      Đang giao hàng
                    </div>
                  </SelectItem>
                  <SelectItem value="delivered">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4" />
                      Đã giao hàng
                    </div>
                  </SelectItem>
                  <SelectItem value="failed">
                    <div className="flex items-center gap-2">
                      <XCircle className="h-4 w-4" />
                      Giao thất bại
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Ghi chú</Label>
              <Textarea
                placeholder="Nhập ghi chú về trạng thái đơn hàng..."
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={3}
              />
            </div>

            {newStatus === "delivered" && (
              <div className="space-y-2">
                <Label>Tải lên ảnh xác nhận</Label>
                <div className="border-2 border-dashed rounded-lg p-6 text-center">
                  <Upload className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">Tải lên ảnh/video xác nhận giao hàng</p>
                  <Button type="button" variant="outline" size="sm" className="mt-2 bg-transparent">
                    Chọn file
                  </Button>
                </div>
              </div>
            )}

            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setShowUpdateDialog(false)}>
                Hủy
              </Button>
              <Button onClick={handleUpdateStatus} disabled={updating}>
                {updating ? "Đang cập nhật..." : "Xác nhận"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  )
}
