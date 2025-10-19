"use client"

import { useEffect, useState } from "react"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Eye, X } from "lucide-react"
import Link from "next/link"
import { useAuth } from "@/lib/auth"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useToast } from "@/hooks/use-toast"
import { updateOrderStatusAction } from "@/app/actions/orders"

interface Order {
  id: string
  trackingNumber: string
  productName: string
  productValue: number
  status: string
  createdAt: string
  updatedAt: string
}

const statusLabels: Record<string, string> = {
  pending: "Chờ xử lý",
  warehouse_received: "Đã nhận tại kho",
  assigned_shipper: "Đã phân công shipper",
  in_transit: "Đang giao hàng",
  delivered: "Đã giao hàng",
  failed: "Giao thất bại",
  cancelled: "Đã hủy",
}

const statusColors: Record<string, string> = {
  pending: "bg-chart-4",
  warehouse_received: "bg-chart-3",
  assigned_shipper: "bg-chart-2",
  in_transit: "bg-chart-1",
  delivered: "bg-chart-2",
  failed: "bg-destructive",
  cancelled: "bg-destructive",
}

export default function CustomerHistoryPage() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [cancelDialog, setCancelDialog] = useState<{ open: boolean; orderId: string | null }>({
    open: false,
    orderId: null,
  })
  const [cancelling, setCancelling] = useState(false)

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await fetch("/orders.json")
        const allOrders = await response.json()
        const userOrders = allOrders.filter((o: any) => o.customerId === user?.id)
        setOrders(userOrders)
      } catch (error) {
        console.error("Error fetching orders:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchOrders()
  }, [user])

  const handleCancelOrder = async () => {
    if (!cancelDialog.orderId) return

    setCancelling(true)
    try {
      const result = await updateOrderStatusAction(
        cancelDialog.orderId,
        "cancelled",
        "Khách hàng yêu cầu hủy đơn",
        user?.name,
      )

      if (result.success) {
        setOrders((prev) =>
          prev.map((order) => (order.id === cancelDialog.orderId ? { ...order, status: "cancelled" } : order)),
        )
        toast({
          title: "Hủy đơn thành công",
          description: "Đơn hàng đã được hủy",
        })
      } else {
        toast({
          title: "Lỗi",
          description: result.error || "Không thể hủy đơn hàng",
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Lỗi",
        description: "Đã xảy ra lỗi khi hủy đơn hàng",
        variant: "destructive",
      })
    } finally {
      setCancelling(false)
      setCancelDialog({ open: false, orderId: null })
    }
  }

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-chart-1 mx-auto"></div>
            <p className="mt-4 text-muted-foreground">Đang tải lịch sử đơn hàng...</p>
          </div>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Lịch sử mua hàng</h1>
          <p className="text-muted-foreground">Xem tất cả đơn hàng của bạn</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Danh sách đơn hàng</CardTitle>
            <CardDescription>Tổng cộng {orders.length} đơn hàng</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="flex flex-col md:flex-row md:items-center justify-between p-4 rounded-lg border bg-card gap-4"
                >
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-medium">{order.productName}</p>
                      <Badge className={statusColors[order.status]}>{statusLabels[order.status]}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">Mã vận đơn: {order.trackingNumber}</p>
                    <p className="text-sm text-muted-foreground">
                      Ngày tạo: {new Date(order.createdAt).toLocaleDateString("vi-VN")}
                    </p>
                    <p className="text-sm font-medium">{order.productValue.toLocaleString("vi-VN")} ₫</p>
                  </div>
                  <div className="flex gap-2">
                    <Link href={`/dashboard/customer/track/${order.trackingNumber}`}>
                      <Button variant="outline" size="sm">
                        <Eye className="h-4 w-4 mr-2" />
                        Xem chi tiết
                      </Button>
                    </Link>
                    {(order.status === "pending" || order.status === "warehouse_received") && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setCancelDialog({ open: true, orderId: order.id })}
                      >
                        <X className="h-4 w-4 mr-2" />
                        Hủy đơn
                      </Button>
                    )}
                  </div>
                </div>
              ))}

              {orders.length === 0 && (
                <div className="text-center py-12">
                  <p className="text-muted-foreground">Bạn chưa có đơn hàng nào</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <Dialog open={cancelDialog.open} onOpenChange={(open) => setCancelDialog({ open, orderId: null })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Xác nhận hủy đơn hàng</DialogTitle>
            <DialogDescription>
              Bạn có chắc chắn muốn hủy đơn hàng này? Hành động này không thể hoàn tác.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCancelDialog({ open: false, orderId: null })}>
              Không
            </Button>
            <Button variant="destructive" onClick={handleCancelOrder} disabled={cancelling}>
              {cancelling ? "Đang hủy..." : "Xác nhận hủy"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  )
}
