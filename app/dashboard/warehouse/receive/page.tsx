"use client"

import { useEffect, useState } from "react"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { Scan, Package } from "lucide-react"
import { v2WarehouseReceive, v2WarehouseOrdersEnriched } from "@/lib/api"

interface Order {
  id: string
  trackingNumber: string
  status: string
  productName?: string
  customerAddress?: string
}

export default function ReceiveOrderPage() {
  const { toast } = useToast()
  const [trackingNumber, setTrackingNumber] = useState("")
  const [warehouseCode, setWarehouseCode] = useState("WH-HCM")
  const [isProcessing, setIsProcessing] = useState(false)
  const [pendingOrders, setPendingOrders] = useState<Order[]>([])

  useEffect(() => {
    const loadIncoming = async () => {
      try {
        const destIncoming = await v2WarehouseOrdersEnriched(warehouseCode, { position: "destination", status: "to_dest_wh" })
        const originIncoming = await v2WarehouseOrdersEnriched(warehouseCode, { position: "origin", status: "to_origin_wh" })
        const items = ([...(destIncoming as any[]), ...(originIncoming as any[])] as any[]).map((o: any) => ({
          id: String(o.id),
          trackingNumber: o.trackingNumber,
          status: o.status,
          productName: o.productName || "",
          customerAddress: o.customerAddress || "",
        }))
        setPendingOrders(items)
      } catch (error) {
        console.error("Error fetching orders:", error)
      }
    }
    loadIncoming()
  }, [warehouseCode])

  const receiveByTracking = async (tn: string) => {
    await v2WarehouseReceive(tn, warehouseCode)
    toast({ title: "Thành công", description: `Đã nhận ${tn} vào kho ${warehouseCode}` })
    setPendingOrders((prev) => prev.filter((o) => o.trackingNumber !== tn))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!trackingNumber) return
    setIsProcessing(true)
    try {
      await receiveByTracking(trackingNumber)
      setTrackingNumber("")
    } catch (error) {
      toast({ title: "Lỗi", description: "Không thể nhận hàng", variant: "destructive" })
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Nhận hàng</h1>
          <p className="text-muted-foreground">Quét/nhập mã vận đơn để nhận hàng vào kho</p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Nhận hàng vào kho</CardTitle>
              <CardDescription>Nhập mã vận đơn và mã kho</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="trackingNumber">Mã vận đơn</Label>
                  <div className="flex gap-2">
                    <Input id="trackingNumber" placeholder="TRK2001" value={trackingNumber} onChange={(e) => setTrackingNumber(e.target.value)} required />
                    <Button type="button" variant="outline" size="icon">
                      <Scan className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="warehouseCode">Mã kho</Label>
                  <Input id="warehouseCode" placeholder="WH-HCM" value={warehouseCode} onChange={(e) => setWarehouseCode(e.target.value)} required />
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
            <CardContent className="space-y-4 text-sm text-muted-foreground">
              <p>1) Quét mã vận đơn hoặc nhập tay</p>
              <p>2) Kiểm tra kiện hàng</p>
              <p>3) Xác nhận nhận hàng</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Đơn hàng đang đến kho</CardTitle>
            <CardDescription>Danh sách cần nhận vào kho ({pendingOrders.length})</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {pendingOrders.map((order) => (
                <div key={order.id} className="flex items-center justify-between p-3 rounded-lg border">
                  <div className="flex items-center gap-3">
                    <Package className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="font-medium">{order.trackingNumber}</p>
                      <p className="text-sm text-muted-foreground">{order.productName || ""}</p>
                      <p className="text-xs text-muted-foreground">{order.customerAddress || order.status}</p>
                    </div>
                  </div>
                  <Button size="sm" variant="outline" onClick={() => receiveByTracking(order.trackingNumber)} disabled={isProcessing}>
                    Nhận hàng
                  </Button>
                </div>
              ))}

              {pendingOrders.length === 0 && (
                <div className="text-center py-8">
                  <p className="text-muted-foreground">Không có đơn hàng cần nhận</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}


