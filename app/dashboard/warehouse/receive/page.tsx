"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { Scan, Package } from "lucide-react"
import { useAuth } from "@/lib/auth"
import { updateOrderStatusAction } from "@/app/actions/orders"

interface Order {
  id: string
  trackingNumber: string
  productName: string
  customerName: string
  status: string
}

export default function ReceiveOrderPage() {
  const { toast } = useToast()
  const { user } = useAuth()
  const [trackingNumber, setTrackingNumber] = useState("")
  const [isProcessing, setIsProcessing] = useState(false)
  const [pendingOrders, setPendingOrders] = useState<Order[]>([])

  useEffect(() => {
    const fetchPendingOrders = async () => {
      try {
        const response = await fetch("/orders.json")
        const orders = await response.json()
        const pending = orders.filter((o: any) => o.status === "pending")
        setPendingOrders(pending)
      } catch (error) {
        console.error("Error fetching orders:", error)
      }
    }

    fetchPendingOrders()
  }, [])

  const handleReceive = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsProcessing(true)

    try {
      const order = pendingOrders.find((o) => o.trackingNumber === trackingNumber)

      if (!order) {
        toast({
          title: "Lỗi",
          description: "Không tìm thấy đơn hàng với mã vận đơn này",
          variant: "destructive",
        })
        setIsProcessing(false)
        return
      }

      const result = await updateOrderStatusAction(order.id, "warehouse_received", "Đã nhận hàng tại kho", user?.name)

      if (result.success) {
        toast({
          title: "Nhận hàng thành công!",
          description: `Đã nhận đơn hàng ${trackingNumber} vào kho`,
        })
        setPendingOrders((prev) => prev.filter((o) => o.id !== order.id))
        setTrackingNumber("")
      } else {
        toast({
          title: "Lỗi",
          description: result.error || "Không thể nhận hàng",
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Lỗi",
        description: "Đã xảy ra lỗi khi nhận hàng",
        variant: "destructive",
      })
    } finally {
      setIsProcessing(false)
    }
  }

  const handleQuickReceive = async (order: Order) => {
    setIsProcessing(true)

    try {
      const result = await updateOrderStatusAction(order.id, "warehouse_received", "Đã nhận hàng tại kho", user?.name)

      if (result.success) {
        toast({
          title: "Nhận hàng thành công!",
          description: `Đã nhận đơn hàng ${order.trackingNumber} vào kho`,
        })
        setPendingOrders((prev) => prev.filter((o) => o.id !== order.id))
      } else {
        toast({
          title: "Lỗi",
          description: result.error || "Không thể nhận hàng",
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Lỗi",
        description: "Đã xảy ra lỗi khi nhận hàng",
        variant: "destructive",
      })
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Nhận hàng</h1>
          <p className="text-muted-foreground">Quét mã vận đơn hoặc nhập thủ công để nhận hàng vào kho</p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Nhận hàng vào kho</CardTitle>
              <CardDescription>Nhập mã vận đơn để xác nhận nhận hàng</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleReceive} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="trackingNumber">Mã vận đơn</Label>
                  <div className="flex gap-2">
                    <Input
                      id="trackingNumber"
                      placeholder="VN2025001234567"
                      value={trackingNumber}
                      onChange={(e) => setTrackingNumber(e.target.value)}
                      required
                    />
                    <Button type="button" variant="outline" size="icon">
                      <Scan className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                <Button type="submit" className="w-full" disabled={isProcessing}>
                  {isProcessing ? "Đang xử lý..." : "Xác nhận nhận hàng"}
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Hướng dẫn</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="h-6 w-6 rounded-full bg-chart-1 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                  1
                </div>
                <div>
                  <p className="font-medium">Quét mã vận đơn</p>
                  <p className="text-sm text-muted-foreground">Sử dụng máy quét hoặc nhập thủ công</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="h-6 w-6 rounded-full bg-chart-1 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                  2
                </div>
                <div>
                  <p className="font-medium">Kiểm tra hàng hóa</p>
                  <p className="text-sm text-muted-foreground">Đảm bảo hàng hóa nguyên vẹn</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="h-6 w-6 rounded-full bg-chart-1 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                  3
                </div>
                <div>
                  <p className="font-medium">Xác nhận nhận hàng</p>
                  <p className="text-sm text-muted-foreground">Hệ thống sẽ cập nhật trạng thái</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Đơn hàng chờ nhận</CardTitle>
            <CardDescription>Danh sách đơn hàng đang chờ nhận vào kho ({pendingOrders.length})</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {pendingOrders.map((order) => (
                <div key={order.id} className="flex items-center justify-between p-3 rounded-lg border">
                  <div className="flex items-center gap-3">
                    <Package className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="font-medium">{order.trackingNumber}</p>
                      <p className="text-sm text-muted-foreground">{order.productName}</p>
                      <p className="text-xs text-muted-foreground">Khách hàng: {order.customerName}</p>
                    </div>
                  </div>
                  <Button size="sm" variant="outline" onClick={() => handleQuickReceive(order)} disabled={isProcessing}>
                    Nhận hàng
                  </Button>
                </div>
              ))}

              {pendingOrders.length === 0 && (
                <div className="text-center py-8">
                  <p className="text-muted-foreground">Không có đơn hàng nào chờ nhận</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}
