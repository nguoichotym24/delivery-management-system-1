"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"

import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Eye, Search, Trash2 } from "lucide-react"

import { useAuth } from "@/lib/auth"
import { useToast } from "@/hooks/use-toast"
import { deleteOrderAction } from "@/app/actions/orders"
import { v2SellerOrdersEnriched, v2SellerReady } from "@/lib/api"

type OrderStatus =
  | "created"
  | "seller_ready"
  | "to_origin_wh"
  | "arrived_origin_wh"
  | "to_dest_wh"
  | "arrived_dest_wh"
  | "assigned_shipper"
  | "out_for_delivery"
  | "delivered"
  | "delivery_failed"
  | "returned"
  | "cancelled"

interface OrderItem {
  id: string
  trackingNumber: string
  customerName: string
  productName: string
  productValue: number
  status: OrderStatus
  createdAt: string
}

const statusLabels: Record<string, string> = {
  all: "Tất cả",
  created: "Mới tạo",
  seller_ready: "Sẵn sàng",
  to_origin_wh: "Đang đến kho người bán",
  arrived_origin_wh: "Đã đến kho người bán",
  to_dest_wh: "Đang đến kho khách",
  arrived_dest_wh: "Đã đến kho khách",
  assigned_shipper: "Đã phân shipper",
  out_for_delivery: "Đang giao",
  delivered: "Đã giao",
  delivery_failed: "Giao thất bại",
  returned: "Hoàn hàng",
  cancelled: "Đã hủy",
}

const statusColors: Record<string, string> = {
  created: "bg-muted",
  seller_ready: "bg-chart-1",
  to_origin_wh: "bg-chart-4",
  arrived_origin_wh: "bg-chart-3",
  to_dest_wh: "bg-chart-4",
  arrived_dest_wh: "bg-chart-3",
  assigned_shipper: "bg-chart-2",
  out_for_delivery: "bg-chart-1",
  delivered: "bg-chart-2",
  delivery_failed: "bg-destructive",
  returned: "bg-muted",
  cancelled: "bg-muted",
}

export default function SellerOrdersPage() {
  const { user } = useAuth()
  const { toast } = useToast()

  const [orders, setOrders] = useState<OrderItem[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; orderId: string | null }>({ open: false, orderId: null })
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        if (!user) return
        const data: any[] = await v2SellerOrdersEnriched({ sellerId: user.id })
        const mapped: OrderItem[] = data.map((o: any) => ({
          id: String(o.id),
          trackingNumber: o.trackingNumber,
          customerName: o.customerName || "",
          productName: o.productName || "",
          productValue: Number(o.productValue || 0),
          status: o.status,
          createdAt: o.createdAt,
        }))
        setOrders(mapped)
      } catch (error) {
        console.error("Error fetching seller orders:", error)
        toast({ title: "Lỗi", description: "Không tải được danh sách đơn hàng", variant: "destructive" })
      } finally {
        setLoading(false)
      }
    }
    fetchOrders()
  }, [user, toast])

  const filteredOrders = useMemo(() => {
    let list = orders
    if (statusFilter !== "all") list = list.filter((o) => o.status === statusFilter)
    if (searchTerm) {
      const t = searchTerm.toLowerCase()
      list = list.filter(
        (o) =>
          o.trackingNumber.toLowerCase().includes(t) ||
          o.customerName.toLowerCase().includes(t) ||
          o.productName.toLowerCase().includes(t),
      )
    }
    return list
  }, [orders, statusFilter, searchTerm])

  const handleDeleteOrder = async () => {
    if (!deleteDialog.orderId) return
    setDeleting(true)
    try {
      const result = await deleteOrderAction(deleteDialog.orderId)
      if (result.success) {
        setOrders((prev) => prev.filter((o) => o.id !== deleteDialog.orderId))
        toast({ title: "Xóa đơn hàng thành công" })
      } else {
        toast({ title: "Lỗi", description: result.error || "Không thể xóa đơn hàng", variant: "destructive" })
      }
    } catch (error) {
      toast({ title: "Lỗi", description: "Đã xảy ra lỗi khi xóa đơn", variant: "destructive" })
    } finally {
      setDeleting(false)
      setDeleteDialog({ open: false, orderId: null })
    }
  }

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-chart-1 mx-auto" />
            <p className="mt-4 text-muted-foreground">Đang tải danh sách đơn hàng...</p>
          </div>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Đơn hàng của bạn</h1>
            <p className="text-muted-foreground">Quản lý tất cả đơn hàng đã tạo</p>
          </div>
          <Link href="/dashboard/seller/create">
            <Button>Tạo đơn mới</Button>
          </Link>
        </div>

        <Card>
          <CardHeader>
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Tìm theo mã vận đơn, khách hàng, sản phẩm..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full md:w-[220px]">
                  <SelectValue placeholder="Lọc theo trạng thái" />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(statusLabels).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {filteredOrders.map((order) => (
                <div key={order.id} className="flex flex-col md:flex-row md:items-center justify-between p-4 rounded-lg border bg-card gap-4">
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-medium">{order.productName}</p>
                      <Badge className={statusColors[order.status]}>{statusLabels[order.status] ?? order.status}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">Mã vận đơn: {order.trackingNumber}</p>
                    <p className="text-sm text-muted-foreground">Khách hàng: {order.customerName}</p>
                    <p className="text-sm font-medium">{order.productValue.toLocaleString("vi-VN")} ₫</p>
                    <p className="text-xs text-muted-foreground">{new Date(order.createdAt).toLocaleDateString("vi-VN")}</p>
                  </div>
                  <div className="flex gap-2">
                    <Link href={`/dashboard/customer/track/${order.trackingNumber}`}>
                      <Button variant="outline" size="sm">
                        <Eye className="h-4 w-4 mr-2" />
                        Xem
                      </Button>
                    </Link>
                    {order.status === "created" && (
                      <Button
                        size="sm"
                        onClick={async () => {
                          try {
                            await v2SellerReady(order.id)
                            setOrders((prev) => prev.map((o) => (o.id === order.id ? { ...o, status: "seller_ready" } : o)))
                          } catch {
                            toast({ title: "Lỗi", description: "Không thể cập nhật trạng thái", variant: "destructive" })
                          }
                        }}
                      >
                        Sẵn sàng lấy hàng
                      </Button>
                    )}
                    {order.status === "created" && (
                      <Button variant="outline" size="sm" onClick={() => setDeleteDialog({ open: true, orderId: order.id })}>
                        <Trash2 className="h-4 w-4 mr-2" />
                        Xóa
                      </Button>
                    )}
                  </div>
                </div>
              ))}

              {filteredOrders.length === 0 && (
                <div className="text-center py-12">
                  <p className="text-muted-foreground">Không có đơn hàng phù hợp</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <Dialog open={deleteDialog.open} onOpenChange={(open) => setDeleteDialog({ open, orderId: null })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Xác nhận xóa đơn hàng</DialogTitle>
            <DialogDescription>Hành động này không thể hoàn tác.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialog({ open: false, orderId: null })}>Hủy</Button>
            <Button variant="destructive" onClick={handleDeleteOrder} disabled={deleting}>
              {deleting ? "Đang xóa..." : "Xác nhận xóa"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  )
}
