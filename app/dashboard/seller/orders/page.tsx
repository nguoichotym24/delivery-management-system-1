"use client"

import { useEffect, useState } from "react"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Eye, Search, Trash2 } from "lucide-react"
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
import { deleteOrderAction } from "@/app/actions/orders"

interface Order {
  id: string
  trackingNumber: string
  customerName: string
  productName: string
  productValue: number
  status: string
  createdAt: string
}

const statusLabels: Record<string, string> = {
  all: "Tất cả",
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

export default function SellerOrdersPage() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [orders, setOrders] = useState<Order[]>([])
  const [filteredOrders, setFilteredOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; orderId: string | null }>({
    open: false,
    orderId: null,
  })
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await fetch("/orders.json")
        const allOrders = await response.json()
        const sellerOrders = allOrders.filter((o: any) => o.sellerId === user?.id)
        setOrders(sellerOrders)
        setFilteredOrders(sellerOrders)
      } catch (error) {
        console.error("Error fetching orders:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchOrders()
  }, [user])

  useEffect(() => {
    let filtered = orders

    if (statusFilter !== "all") {
      filtered = filtered.filter((order) => order.status === statusFilter)
    }

    if (searchTerm) {
      filtered = filtered.filter(
        (order) =>
          order.trackingNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
          order.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          order.productName.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    }

    setFilteredOrders(filtered)
  }, [searchTerm, statusFilter, orders])

  const handleDeleteOrder = async () => {
    if (!deleteDialog.orderId) return

    setDeleting(true)
    try {
      const result = await deleteOrderAction(deleteDialog.orderId)

      if (result.success) {
        setOrders((prev) => prev.filter((order) => order.id !== deleteDialog.orderId))
        toast({
          title: "Xóa đơn hàng thành công",
          description: "Đơn hàng đã được xóa khỏi hệ thống",
        })
      } else {
        toast({
          title: "Lỗi",
          description: result.error || "Không thể xóa đơn hàng",
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Lỗi",
        description: "Đã xảy ra lỗi khi xóa đơn hàng",
        variant: "destructive",
      })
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
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Danh sách đơn hàng</h1>
            <p className="text-muted-foreground">Quản lý tất cả đơn hàng của bạn</p>
          </div>
          <Link href="/dashboard/seller/create">
            <Button>Tạo đơn hàng mới</Button>
          </Link>
        </div>

        <Card>
          <CardHeader>
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Tìm kiếm theo mã vận đơn, tên khách hàng, sản phẩm..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full md:w-[200px]">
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
                    <p className="text-sm text-muted-foreground">Khách hàng: {order.customerName}</p>
                    <p className="text-sm font-medium">{order.productValue.toLocaleString("vi-VN")} ₫</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(order.createdAt).toLocaleDateString("vi-VN")}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Link href={`/dashboard/customer/track/${order.trackingNumber}`}>
                      <Button variant="outline" size="sm">
                        <Eye className="h-4 w-4 mr-2" />
                        Xem
                      </Button>
                    </Link>
                    {order.status === "pending" && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setDeleteDialog({ open: true, orderId: order.id })}
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Xóa
                      </Button>
                    )}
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

      <Dialog open={deleteDialog.open} onOpenChange={(open) => setDeleteDialog({ open, orderId: null })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Xác nhận xóa đơn hàng</DialogTitle>
            <DialogDescription>
              Bạn có chắc chắn muốn xóa đơn hàng này? Hành động này không thể hoàn tác.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialog({ open: false, orderId: null })}>
              Hủy
            </Button>
            <Button variant="destructive" onClick={handleDeleteOrder} disabled={deleting}>
              {deleting ? "Đang xóa..." : "Xác nhận xóa"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  )
}
