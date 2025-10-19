"use client"

import { useEffect, useState } from "react"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import { Package, User } from "lucide-react"
import { v2AssignShipper, v2ShippersByWarehouse, v2WarehouseOrdersEnriched } from "@/lib/api"

interface Order { id: string; trackingNumber: string; status: string; productName?: string; customerAddress?: string }

interface Shipper {
  id: string
  name: string
  phone?: string
}

export default function AssignShipperPage() {
  const { toast } = useToast()
  const [warehouseCode, setWarehouseCode] = useState("WH-HN")
  const [orders, setOrders] = useState<Order[]>([])
  const [shippers, setShippers] = useState<Shipper[]>([])
  const [assignments, setAssignments] = useState<Record<string, string>>({})
  const [assigning, setAssigning] = useState<string | null>(null)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [ordersData, shippersData] = await Promise.all([
          v2WarehouseOrdersEnriched(warehouseCode, { position: "destination", status: "arrived_dest_wh" }),
          v2ShippersByWarehouse(warehouseCode),
        ])
        const mappedOrders = (ordersData as any[]).map((o: any) => ({
          id: String(o.id),
          trackingNumber: o.trackingNumber,
          status: o.status,
          productName: o.productName || '',
          customerAddress: o.customerAddress || '',
        }))
        const mappedShippers = (shippersData as any[]).map((s: any) => ({
          id: String(s.id),
          name: s.name,
          phone: s.phone,
        }))
        setOrders(mappedOrders)
        setShippers(mappedShippers)
      } catch (error) {
        console.error("Error fetching data:", error)
      }
    }
    fetchData()
  }, [warehouseCode])

  const handleAssign = async (orderId: string) => {
    const shipperId = assignments[orderId]
    if (!shipperId) {
      toast({ title: "Lỗi", description: "Vui lòng chọn shipper", variant: "destructive" })
      return
    }

    setAssigning(orderId)
    try {
      await v2AssignShipper(Number(orderId), Number(shipperId))
      toast({ title: "Thành công", description: "Đã phân công shipper" })
      setOrders((prev) => prev.filter((o) => o.id !== orderId))
      setAssignments((prev) => {
        const next = { ...prev }
        delete next[orderId]
        return next
      })
    } catch (error) {
      toast({ title: "Lỗi", description: "Không thể phân công shipper", variant: "destructive" })
    } finally {
      setAssigning(null)
    }
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Phân công Shipper</h1>
          <p className="text-muted-foreground">Chọn shipper cho đơn hàng đã về kho đích</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Mã kho</CardTitle>
            <CardDescription>Kho đích để phân công</CardDescription>
          </CardHeader>
          <CardContent>
            <input
              className="w-full border rounded px-3 py-2"
              value={warehouseCode}
              onChange={(e) => setWarehouseCode((e.target as HTMLInputElement).value)}
            />
          </CardContent>
        </Card>

        <div className="grid gap-6 md:grid-cols-3">
          {shippers.map((shipper) => (
            <Card key={shipper.id}>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-chart-1 flex items-center justify-center">
                    <User className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <CardTitle className="text-base">{shipper.name}</CardTitle>
                    <CardDescription>{shipper.phone}</CardDescription>
                  </div>
                </div>
              </CardHeader>
            </Card>
          ))}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Đơn hàng chờ phân công</CardTitle>
            <CardDescription>{orders.length} đơn hàng cần phân công shipper</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {orders.map((order) => (
                <div key={order.id} className="flex flex-col md:flex-row md:items-center gap-4 p-4 rounded-lg border">
                  <div className="flex items-start gap-3 flex-1">
                    <Package className="h-5 w-5 text-muted-foreground mt-0.5" />
                    <div className="flex-1">
                      <p className="font-medium">Mã: {order.trackingNumber}</p>
                      <p className="text-sm text-muted-foreground">Trạng thái: {order.status}</p>
                    </div>
                  </div>

                  <div className="flex gap-2 md:w-auto w-full">
                    <Select
                      value={assignments[order.id]}
                      onValueChange={(value) => setAssignments({ ...assignments, [order.id]: value })}
                    >
                      <SelectTrigger className="md:w-[200px] w-full">
                        <SelectValue placeholder="Chọn shipper" />
                      </SelectTrigger>
                      <SelectContent>
                        {shippers.map((shipper) => (
                          <SelectItem key={shipper.id} value={shipper.id}>
                            {shipper.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Button onClick={() => handleAssign(order.id)} disabled={assigning === order.id}>
                      {assigning === order.id ? "Đang xử lý..." : "Phân công"}
                    </Button>
                  </div>
                </div>
              ))}

              {orders.length === 0 && (
                <div className="text-center py-12">
                  <p className="text-muted-foreground">Không có đơn hàng cần phân công</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}





