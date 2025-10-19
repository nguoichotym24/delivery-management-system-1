"use client"

import type React from "react"

import { useState } from "react"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/hooks/use-toast"
import { useRouter } from "next/navigation"
import { Upload } from "lucide-react"
import { useAuth } from "@/lib/auth"
import { createOrderAction } from "@/app/actions/orders"

export default function CreateOrderPage() {
  const { toast } = useToast()
  const router = useRouter()
  const { user } = useAuth()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formData, setFormData] = useState({
    customerName: "",
    customerPhone: "",
    customerAddress: "",
    productName: "",
    productValue: "",
    weight: "",
    notes: "",
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return

    setIsSubmitting(true)

    try {
      const trackingNumber = `VN2025${Date.now().toString().slice(-9)}`

      const orderData = {
        trackingNumber,
        customerId: "CUST001",
        customerName: formData.customerName,
        customerPhone: formData.customerPhone,
        customerAddress: formData.customerAddress,
        sellerId: user.id,
        sellerName: user.name,
        status: "pending" as const,
        items: [
          {
            id: "ITEM001",
            name: formData.productName,
            quantity: 1,
            price: Number.parseFloat(formData.productValue),
          },
        ],
        totalAmount: Number.parseFloat(formData.productValue),
        shippingFee: 30000,
        notes: formData.notes,
        statusHistory: [
          {
            status: "pending" as const,
            timestamp: new Date().toISOString(),
            note: "Đơn hàng đã được tạo",
            updatedBy: user.name,
          },
        ],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }

      const result = await createOrderAction(orderData)

      if (result.success) {
        toast({
          title: "Tạo đơn hàng thành công!",
          description: `Mã vận đơn: ${trackingNumber}`,
        })
        router.push("/dashboard/seller/orders")
      } else {
        toast({
          title: "Lỗi",
          description: result.error || "Không thể tạo đơn hàng",
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Lỗi",
        description: "Đã xảy ra lỗi khi tạo đơn hàng",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Tạo đơn hàng mới</h1>
          <p className="text-muted-foreground">Nhập thông tin đơn hàng để tạo vận đơn</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Thông tin khách hàng</CardTitle>
                <CardDescription>Nhập thông tin người nhận hàng</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="customerName">Tên khách hàng *</Label>
                  <Input
                    id="customerName"
                    name="customerName"
                    placeholder="Nguyễn Văn A"
                    value={formData.customerName}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="customerPhone">Số điện thoại *</Label>
                  <Input
                    id="customerPhone"
                    name="customerPhone"
                    placeholder="0901234567"
                    value={formData.customerPhone}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="customerAddress">Địa chỉ giao hàng *</Label>
                  <Textarea
                    id="customerAddress"
                    name="customerAddress"
                    placeholder="123 Đường ABC, Quận 1, TP.HCM"
                    value={formData.customerAddress}
                    onChange={handleChange}
                    required
                    rows={3}
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Thông tin sản phẩm</CardTitle>
                <CardDescription>Nhập chi tiết sản phẩm gửi đi</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="productName">Tên sản phẩm *</Label>
                  <Input
                    id="productName"
                    name="productName"
                    placeholder="Điện thoại Samsung Galaxy S24"
                    value={formData.productName}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="productValue">Giá trị (VNĐ) *</Label>
                  <Input
                    id="productValue"
                    name="productValue"
                    type="number"
                    placeholder="15000000"
                    value={formData.productValue}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="weight">Khối lượng (kg) *</Label>
                  <Input
                    id="weight"
                    name="weight"
                    type="number"
                    step="0.1"
                    placeholder="0.5"
                    value={formData.weight}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="notes">Ghi chú</Label>
                  <Textarea
                    id="notes"
                    name="notes"
                    placeholder="Ghi chú thêm về đơn hàng..."
                    value={formData.notes}
                    onChange={handleChange}
                    rows={2}
                  />
                </div>
              </CardContent>
            </Card>

            <Card className="md:col-span-2">
              <CardHeader>
                <CardTitle>Hình ảnh & Video</CardTitle>
                <CardDescription>Tải lên hình ảnh hoặc video sản phẩm (tùy chọn)</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="border-2 border-dashed rounded-lg p-8 text-center">
                  <Upload className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-sm text-muted-foreground mb-2">Kéo thả file hoặc click để chọn</p>
                  <p className="text-xs text-muted-foreground">Hỗ trợ: JPG, PNG, MP4 (tối đa 10MB)</p>
                  <Button type="button" variant="outline" className="mt-4 bg-transparent">
                    Chọn file
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="flex justify-end gap-4 mt-6">
            <Button type="button" variant="outline" onClick={() => router.back()}>
              Hủy
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Đang tạo..." : "Tạo đơn hàng"}
            </Button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  )
}
