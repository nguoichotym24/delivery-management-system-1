"use client"

import { useEffect, useMemo, useState } from "react"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { useToast } from "@/hooks/use-toast"
import { useAuth } from "@/lib/auth"
import {
  v2WarehouseOrdersEnriched,
  v2WarehouseReceive,
  v2WarehouseTransfer,
  v2ShippersByWarehouse,
  v2AssignShipper,
  listWarehousesRef,
} from "@/lib/api"
import { ArrowLeftRight, CheckCircle2, Truck } from "lucide-react"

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
  productName: string | null
  productValue: number
  status: OrderStatus
  createdAt: string
}

const statusLabels: Record<string, string> = {
  created: "Mới tạo",
  seller_ready: "Đã chuẩn bị xong",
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

export default function WarehouseOrdersPage() {
  const { user } = useAuth()
  const { toast } = useToast()

  const [warehouseCode, setWarehouseCode] = useState<string | null>(null)
  const [warehouses, setWarehouses] = useState<Array<{ id: number; code: string; name: string }>>([])
  const [orders, setOrders] = useState<OrderItem[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  // Mặc định chỉ hiển thị các đơn đã sẵn sàng (sau khi seller bấm)
  const [statusFilter, setStatusFilter] = useState<string>("seller_ready")
  const [positionFilter, setPositionFilter] = useState<"origin" | "current" | "destination">("current")
  const [viewMode, setViewMode] = useState<'all' | 'in_transit'>('all')
// Dialog states
  const [transferDialog, setTransferDialog] = useState<{ open: boolean; orderId: string | null; toCode: string | null }>({ open: false, orderId: null, toCode: null })
  const [assignDialog, setAssignDialog] = useState<{ open: boolean; orderId: string | null; shipperId: string | null }>({ open: false, orderId: null, shipperId: null })
  const [shippers, setShippers] = useState<Array<{ id: number; name: string; phone?: string }>>([])
  const [acting, setActing] = useState(false)

  // Resolve warehouse code from user.warehouseId
  useEffect(() => {
    const init = async () => {
      try {
        const ws = await listWarehousesRef()
        setWarehouses(ws)
        const wid = (user as any)?.warehouseId
        if (wid) {
          const found = ws.find((w) => String(w.id) === String(wid))
          if (found) setWarehouseCode(found.code)
        }
      } catch (e) {
        // ignore
      }
    }
    init()
  }, [user])

  // Fetch orders for warehouse
useEffect(() => {
  const fetchOrders = async () => {
    if (!warehouseCode) return
    setLoading(true)
    try {
      let list: any[] = []
      if (viewMode === "in_transit") {
        const originList = await v2WarehouseOrdersEnriched(warehouseCode, { position: "origin", status: "to_dest_wh" })
        const destList = await v2WarehouseOrdersEnriched(warehouseCode, { position: "destination", status: "to_origin_wh" })
        list = [...originList, ...destList]
      } else {
        const data: any[] = await v2WarehouseOrdersEnriched(warehouseCode, { position: positionFilter, status: statusFilter !== "all" ? statusFilter : undefined })
        list = data
      }
      const mapped: OrderItem[] = list.map((o: any) => ({
        id: String(o.id),
        trackingNumber: o.trackingNumber,
        customerName: o.customerName || "",
        productName: o.productName || null,
        productValue: Number(o.totalAmount || 0),
        status: o.status,
        createdAt: o.createdAt,
      }))
      setOrders(mapped)
    } catch (error) {
      console.error("Error loading warehouse orders:", error)
      toast({ title: "Lỗi", description: "Không tải được danh sách đơn kho", variant: "destructive" })
    } finally {
      setLoading(false)
    }
  }
  fetchOrders()
}, [warehouseCode, statusFilter, positionFilter, viewMode, toast])
  const filtered = useMemo(() => {
    if (!searchTerm) return orders
    const t = searchTerm.toLowerCase()
    return orders.filter(
      (o) =>
        o.trackingNumber.toLowerCase().includes(t) ||
        (o.customerName || "").toLowerCase().includes(t) ||
        (o.productName || "").toLowerCase().includes(t)
    )
  }, [orders, searchTerm])

  const isReceivable = (status: OrderStatus) => {
    if (status === 'seller_ready') return true
    if (status === 'to_dest_wh' && positionFilter === 'destination') return true
    if (status === 'to_origin_wh' && positionFilter === 'origin') return true
    return false
  }

  // Actions
  const handleReceive = async (trackingNumber: string) => {
    if (!warehouseCode) return
    setActing(true)
    try {
      await v2WarehouseReceive(trackingNumber, warehouseCode)
      toast({ title: "Đã tiếp nhận đơn" })
      // refresh
      const data: any[] = await v2WarehouseOrdersEnriched(warehouseCode, { position: positionFilter, status: statusFilter !== "all" ? statusFilter : undefined })
      const mapped: OrderItem[] = data.map((o: any) => ({
        id: String(o.id),
        trackingNumber: o.trackingNumber,
        customerName: o.customerName || "",
        productName: o.productName || null,
        productValue: Number(o.totalAmount || 0),
        status: o.status,
        createdAt: o.createdAt,
      }))
      setOrders(mapped)
    } catch (e) {
      toast({ title: "Lỗi", description: "Không thể tiếp nhận", variant: "destructive" })
    } finally {
      setActing(false)
    }
  }

  const openTransfer = (orderId: string) => setTransferDialog({ open: true, orderId, toCode: null })
  const confirmTransfer = async () => {
    if (!transferDialog.orderId || !transferDialog.toCode) return
    setActing(true)
    try {
      await v2WarehouseTransfer(Number(transferDialog.orderId), transferDialog.toCode)
      toast({ title: "Đã tạo chuyển kho" })
      setTransferDialog({ open: false, orderId: null, toCode: null })
      // Sau khi chuyển, đơn đổi sang trạng thái 'Đang đến ...'.
      // Để người dùng thấy ngay, chuyển bộ lọc sang trạng thái tương ứng.
      setStatusFilter('to_dest_wh')
      setPositionFilter('origin')
      // refresh
      if (warehouseCode) {
        const data: any[] = await v2WarehouseOrdersEnriched(warehouseCode, { position: positionFilter, status: statusFilter !== "all" ? statusFilter : undefined })
        const mapped: OrderItem[] = data.map((o: any) => ({
          id: String(o.id),
          trackingNumber: o.trackingNumber,
          customerName: o.customerName || "",
          productName: o.productName || null,
          productValue: Number(o.totalAmount || 0),
          status: o.status,
          createdAt: o.createdAt,
        }))
        setOrders(mapped)
      }
    } catch (e) {
      toast({ title: "Lỗi", description: "Không thể chuyển kho", variant: "destructive" })
    } finally {
      setActing(false)
    }
  }

  const openAssign = async (orderId: string) => {
    if (!warehouseCode) return
    try {
      const list = await v2ShippersByWarehouse(warehouseCode)
      setShippers(list as any[])
      setAssignDialog({ open: true, orderId, shipperId: null })
    } catch {
      toast({ title: "Lỗi", description: "Không tải được danh sách shipper", variant: "destructive" })
    }
  }
  const confirmAssign = async () => {
    if (!assignDialog.orderId || !assignDialog.shipperId) return
    setActing(true)
    try {
      await v2AssignShipper(Number(assignDialog.orderId), Number(assignDialog.shipperId))
      toast({ title: "Đã gán shipper" })
      setAssignDialog({ open: false, orderId: null, shipperId: null })
      // refresh
      if (warehouseCode) {
        const data: any[] = await v2WarehouseOrdersEnriched(warehouseCode, { position: positionFilter, status: statusFilter !== "all" ? statusFilter : undefined })
        const mapped: OrderItem[] = data.map((o: any) => ({
          id: String(o.id),
          trackingNumber: o.trackingNumber,
          customerName: o.customerName || "",
          productName: o.productName || null,
          productValue: Number(o.totalAmount || 0),
          status: o.status,
          createdAt: o.createdAt,
        }))
        setOrders(mapped)
      }
    } catch (e) {
      toast({ title: "Lỗi", description: "Không thể gán shipper", variant: "destructive" })
    } finally {
      setActing(false)
    }
  }

  if (!user || !user.role || user.role !== "warehouse") {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <p className="text-muted-foreground">Bạn không có quyền xem trang này.</p>
        </div>
      </DashboardLayout>
    )
  }

  if (!warehouseCode) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <p className="text-muted-foreground">Chưa xác định kho làm việc của bạn.</p>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Đơn hàng tại kho {warehouseCode}</h1>
            <p className="text-muted-foreground">Quản lý tiếp nhận, chuyển kho và gán shipper</p>
          </div>
        </div>

        <Card>
          <CardHeader>
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Input
                    placeholder="Tìm theo mã vận đơn, khách hàng, sản phẩm..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant={viewMode === "all" ? "default" : "outline"} onClick={() => setViewMode("all")}>Tất cả</Button>
                <Button variant={viewMode === "in_transit" ? "default" : "outline"} onClick={() => setViewMode("in_transit")}>Đang vận chuyển</Button>
              </div>
              <Select value={positionFilter} onValueChange={(v: any) => setPositionFilter(v)}>
                <SelectTrigger className="w-full md:w-[200px]"><SelectValue placeholder="Vị trí" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="origin">Kho người bán</SelectItem>
                  <SelectItem value="current">Đang ở kho</SelectItem>
                  <SelectItem value="destination">Kho khách hàng</SelectItem>
                </SelectContent>
              </Select>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full md:w-[220px]"><SelectValue placeholder="Trạng thái" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tất cả</SelectItem>
                  {Object.keys(statusLabels).map((s) => (
                    <SelectItem key={s} value={s}>{statusLabels[s]}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-12 text-muted-foreground">Đang tải...</div>
            ) : (
              <div className="space-y-4">
                {filtered.map((order) => (
                  <div key={order.id} className="flex flex-col md:flex-row md:items-center justify-between p-4 rounded-lg border bg-card gap-4">
                    <div className="space-y-1 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="font-medium">{order.productName || "(Chưa có tên sản phẩm)"}</p>
                        <Badge className={statusColors[order.status]}>{statusLabels[order.status] ?? order.status}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">Mã vận đơn: {order.trackingNumber}</p>
                      <p className="text-sm text-muted-foreground">Khách hàng: {order.customerName}</p>
                      <p className="text-sm font-medium">{order.productValue.toLocaleString("vi-VN")} ₫</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Button
                        size="sm"
                        disabled={acting || !isReceivable(order.status)}
                        onClick={() => handleReceive(order.trackingNumber)}
                      >
                        <CheckCircle2 className="h-4 w-4 mr-2" />
                        Tiếp nhận
                      </Button>
                      <Button size="sm" variant="outline" disabled={acting} onClick={() => openTransfer(order.id)}>
                        <ArrowLeftRight className="h-4 w-4 mr-2" />
                        Chuyển kho
                      </Button>
                      <Button size="sm" variant="outline" disabled={acting} onClick={() => openAssign(order.id)}>
                        <Truck className="h-4 w-4 mr-2" />
                        Gán shipper
                      </Button>
                    </div>
                  </div>
                ))}

                {filtered.length === 0 && (
                  <div className="text-center py-12 text-muted-foreground">Không có đơn phù hợp</div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Transfer dialog */}
      <Dialog open={transferDialog.open} onOpenChange={(open) => setTransferDialog({ open, orderId: open ? transferDialog.orderId : null, toCode: open ? transferDialog.toCode : null })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Chuyển đơn sang kho</DialogTitle>
            <DialogDescription>Chọn kho đích để chuyển đơn hàng.</DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Select value={transferDialog.toCode || ""} onValueChange={(v) => setTransferDialog((d) => ({ ...d, toCode: v }))}>
              <SelectTrigger><SelectValue placeholder="Chọn kho đích" /></SelectTrigger>
              <SelectContent>
                {warehouses.map((w) => (
                  <SelectItem key={w.code} value={w.code}>{w.code} - {w.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setTransferDialog({ open: false, orderId: null, toCode: null })}>Hủy</Button>
            <Button onClick={confirmTransfer} disabled={acting || !transferDialog.toCode}>Xác nhận</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Assign shipper dialog */}
      <Dialog open={assignDialog.open} onOpenChange={(open) => setAssignDialog({ open, orderId: open ? assignDialog.orderId : null, shipperId: open ? assignDialog.shipperId : null })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Gán shipper</DialogTitle>
            <DialogDescription>Chọn shipper để giao đơn.</DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Select value={assignDialog.shipperId || ""} onValueChange={(v) => setAssignDialog((d) => ({ ...d, shipperId: v }))}>
              <SelectTrigger><SelectValue placeholder="Chọn shipper" /></SelectTrigger>
              <SelectContent>
                {shippers.map((s) => (
                  <SelectItem key={s.id} value={String(s.id)}>{s.name} {s.phone ? `- ${s.phone}` : ""}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAssignDialog({ open: false, orderId: null, shipperId: null })}>Hủy</Button>
            <Button onClick={confirmAssign} disabled={acting || !assignDialog.shipperId}>Xác nhận</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  )
}
