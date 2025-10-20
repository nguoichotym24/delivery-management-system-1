"use client"

import { useEffect, useState } from "react"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Package, User, Phone, MapPin, CheckCircle2 } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { useParams } from "next/navigation"
import Image from "next/image"
import { DeliveryMap } from "@/components/delivery-map"
import { v2OrderDetail, v2OrderHistory } from "@/lib/api"

interface Order {
  id: string
  trackingNumber: string
  customerName: string
  customerPhone: string
  customerAddress: string
  sellerName: string
  sellerStoreName: string
  sellerPhone: string
  productName: string
  productValue: number
  weight: number
  status: string
  warehouseName: string
  shipperName: string | null
  shipperPhone: string | null
  images: string[]
  videos: string[]
  createdAt: string
  updatedAt: string
  statusHistory: Array<{
    status: string
    timestamp: string
    note?: string
  }>
}

const statusLabels: Record<string, string> = {
  created: 'Mới tạo',
  seller_ready: 'Người bán sẵn sàng',
  to_origin_wh: 'Đang đến kho người bán',
  arrived_origin_wh: 'Đã đến kho người bán',
  to_dest_wh: 'Đang đến kho khách',
  arrived_dest_wh: 'Đã đến kho khách',
  assigned_shipper: 'Đã phân công shipper',
  out_for_delivery: 'Đang giao hàng',
  delivered: 'Đã giao hàng',
  delivery_failed: 'Giao thất bại',
  returned: 'Hoàn hàng',
  cancelled: 'Đã hủy',
}

const statusColors: Record<string, string> = {
  pending: "bg-chart-4",
  warehouse_received: "bg-chart-3",
  assigned_shipper: "bg-chart-2",
  in_transit: "bg-chart-1",
  delivered: "bg-chart-2",
  failed: "bg-destructive",
}

export default function TrackOrderPage() {
  const params = useParams()
  const trackingNumber = params.trackingNumber as string
  const [order, setOrder] = useState<Order | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const detail: any = await v2OrderDetail({ trackingNumber })
        if (detail) {
          let historyItems: Array<{ status: string; timestamp: string; note?: string }> = []
          try {
            const h = await v2OrderHistory(detail.id)
            if (Array.isArray(h)) historyItems = h
          } catch {}

          const mapped: Order = {
            id: String(detail.id),
            trackingNumber: detail.trackingNumber,
            customerName: detail.customerName || "",
            customerPhone: detail.customerPhone || "",
            customerAddress: detail.customerAddress || "",
            sellerName: detail.sellerName || "",
            sellerStoreName: "",
            sellerPhone: "",
            productName: detail.productName || "",
            productValue: Number(detail.totalAmount || 0),
            weight: 0,
            status: detail.status,
            warehouseName: "",
            shipperName: null,
            shipperPhone: null,
            images: [],
            videos: [],
            createdAt: detail.createdAt,
            updatedAt: detail.updatedAt,
            statusHistory: Array.isArray(historyItems) ? historyItems : [],
          }
          setOrder(mapped)
        } else {
          setOrder(null)
        }
      } catch (error) {
        console.error("Error fetching order:", error)
        setOrder(null)
      } finally {
        setLoading(false)
      }
    }
    fetchOrder()
  }, [trackingNumber])

  const mockRoutes = [
    { name: "Cửa hàng", lat: 10.7769, lng: 106.7009, status: "completed" as const },
    { name: "Kho Quận 1", lat: 10.7758, lng: 106.7018, status: "completed" as const },
    { name: "Kho Quận 3", lat: 10.7897, lng: 106.6932, status: "current" as const },
    { name: "Khách hàng", lat: 10.8109, lng: 106.6747, status: "pending" as const },
  ]

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-chart-1 mx-auto" />
            <p className="mt-4 text-muted-foreground">Đang tải thông tin đơn hàng...</p>
          </div>
        </div>
      </DashboardLayout>
    )
  }

  if (!order) {
    return (
      <DashboardLayout>
        <div className="space-y-6">
          <Link href="/dashboard/customer">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Quay lại
            </Button>
          </Link>
          <Card>
            <CardContent className="flex flex-col items-center justify-center min-h-[400px] text-center">
              <Package className="h-16 w-16 text-muted-foreground mb-4" />
              <h2 className="text-2xl font-bold mb-2">Không tìm thấy đơn hàng</h2>
              <p className="text-muted-foreground">Mã vận đơn {trackingNumber} không tồn tại trong hệ thống</p>
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Link href="/dashboard/customer">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Quay lại
            </Button>
          </Link>
          <Badge className={statusColors[order.status]}>{statusLabels[order.status] ?? order.status}</Badge>
        </div>

        <div>
          <h1 className="text-3xl font-bold tracking-tight">Chi tiết đơn hàng</h1>
          <p className="text-muted-foreground">Mã vận đơn: {order.trackingNumber}</p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Thông tin sản phẩm</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground">Tên sản phẩm</p>
                <p className="font-medium">{order.productName}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Giá trị</p>
                <p className="font-medium">{order.productValue.toLocaleString("vi-VN")} ₫</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Khối lượng</p>
                <p className="font-medium">{order.weight} kg</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Thông tin người bán</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start gap-2">
                <User className="h-4 w-4 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-sm text-muted-foreground">Tên cửa hàng</p>
                  <p className="font-medium">{order.sellerStoreName}</p>
                  <p className="text-sm">{order.sellerName}</p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Phone className="h-4 w-4 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-sm text-muted-foreground">Số điện thoại</p>
                  <p className="font-medium">{order.sellerPhone}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Thông tin giao hàng</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start gap-2">
                <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-sm text-muted-foreground">Địa chỉ giao hàng</p>
                  <p className="font-medium">{order.customerAddress}</p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Phone className="h-4 w-4 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-sm text-muted-foreground">Số điện thoại</p>
                  <p className="font-medium">{order.customerPhone}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Thông tin vận chuyển</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground">Kho vận chuyển</p>
                <p className="font-medium">{order.warehouseName}</p>
              </div>
              {order.shipperName && (
                <>
                  <div>
                    <p className="text-sm text-muted-foreground">Người giao hàng</p>
                    <p className="font-medium">{order.shipperName}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Số điện thoại shipper</p>
                    <p className="font-medium">{order.shipperPhone}</p>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Lịch sử trạng thái</CardTitle>
            <CardDescription>Theo dõi hành trình đơn hàng của bạn</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {(Array.isArray(order.statusHistory) ? order.statusHistory : []).map((history, index) => (
                <div key={index} className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <div
                      className={`h-8 w-8 rounded-full flex items-center justify-center ${
                        index === order.statusHistory.length - 1 ? "bg-chart-1" : "bg-muted"
                      }`}
                    >
                      <CheckCircle2
                        className={`h-4 w-4 ${index === order.statusHistory.length - 1 ? "text-white" : "text-muted-foreground"}`}
                      />
                    </div>
                    {index < order.statusHistory.length - 1 && <div className="w-0.5 h-12 bg-border"></div>}
                  </div>
                  <div className="flex-1 pb-8">
                    <p className="font-medium">{statusLabels[history.status] ?? history.status}</p>
                    <p className="text-sm text-muted-foreground">{history.note}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {new Date(history.timestamp).toLocaleString("vi-VN")}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Bản đồ theo dõi giao hàng</CardTitle>
          </CardHeader>
          <CardContent>
            <DeliveryMap routes={mockRoutes} />
            <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-chart-1"></div>
                <span className="text-sm">Đã hoàn thành</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-chart-2"></div>
                <span className="text-sm">Đang giao</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-muted"></div>
                <span className="text-sm">Chờ xử lý</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {order.images.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Hình ảnh đơn hàng</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {order.images.map((image, index) => (
                  <div key={index} className="relative aspect-square rounded-lg overflow-hidden bg-muted">
                    <Image
                      src={image || "/placeholder.svg"}
                      alt={`Order image ${index + 1}`}
                      fill
                      className="object-cover"
                    />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  )
}

