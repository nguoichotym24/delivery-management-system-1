"use client"

import { useEffect, useState } from "react"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import { v2WarehouseOrdersEnriched, v2WarehouseTransfer } from "@/lib/api"

interface OrderItem {
  id: string
  trackingNumber: string
  productName?: string
  customerAddress?: string
  status: string
}

export default function TransferPage() {
  const { toast } = useToast()
  const [warehouseCode, setWarehouseCode] = useState("WH-HCM")
  const [toWarehouseCode, setToWarehouseCode] = useState("WH-HN")
  const [orders, setOrders] = useState<OrderItem[]>([])
  const [loading, setLoading] = useState(false)
  const [transferring, setTransferring] = useState<string | null>(null)

  async function load() {
    setLoading(true)
    try {
      const data: any[] = await v2WarehouseOrdersEnriched(warehouseCode, { position: "current", status: "arrived_origin_wh" })
      const mapped = data.map((o: any) => ({
        id: String(o.id),
        trackingNumber: o.trackingNumber,
        productName: o.productName || "",
        customerAddress: o.customerAddress || "",
        status: o.status,
      }))
      setOrders(mapped)
    } catch (e) {
      toast({ title: "Error", description: "Cannot load transferable orders", variant: "destructive" })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [warehouseCode])

  async function handleTransfer(orderId: string) {
    setTransferring(orderId)
    try {
      await v2WarehouseTransfer(Number(orderId), toWarehouseCode)
      toast({ title: "Transfer started", description: `Đang chuyển ${orderId} đến ${toWarehouseCode}` })
      setOrders((prev) => prev.filter((o) => o.id !== orderId))
    } catch (e) {
      toast({ title: "Error", description: "Cannot start transfer", variant: "destructive" })
    } finally {
      setTransferring(null)
    }
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Chuyển đơn sang kho đích</h1>
          <p className="text-muted-foreground">Chọn kho hiện tại và nhập mã kho đích để tạo chuyến chuyển</p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Kho hiện tại</CardTitle>
              <CardDescription>Mã kho đang giữ hàng</CardDescription>
            </CardHeader>
            <CardContent>
              <Input value={warehouseCode} onChange={(e) => setWarehouseCode(e.target.value)} />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Kho đích</CardTitle>
              <CardDescription>Mã kho nhận hàng</CardDescription>
            </CardHeader>
            <CardContent>
              <Input value={toWarehouseCode} onChange={(e) => setToWarehouseCode(e.target.value)} />
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Đơn chờ chuyển</CardTitle>
            <CardDescription>{orders.length} đơn ở kho {warehouseCode} trạng thái “Đã đến kho người bán”</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {orders.map((o) => (
                <div key={o.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <p className="font-medium">{o.trackingNumber}</p>
                    <p className="text-sm text-muted-foreground">{o.productName}</p>
                    <p className="text-xs text-muted-foreground">{o.customerAddress}</p>
                  </div>
                  <Button onClick={() => handleTransfer(o.id)} disabled={!!transferring}>
                    {transferring === o.id ? 'Đang chuyển...' : `Chuyển → ${toWarehouseCode}`}
                  </Button>
                </div>
              ))}
              {orders.length === 0 && !loading && (
                <p className="text-sm text-muted-foreground">Không có đơn phù hợp</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}

