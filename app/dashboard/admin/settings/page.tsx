"use client"

import type React from "react"

import { useState } from "react"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { useToast } from "@/hooks/use-toast"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Bell, Zap, DollarSign, MapPin } from "lucide-react"

export default function AdminSettingsPage() {
  const { toast } = useToast()
  const [settings, setSettings] = useState({
    baseShippingFee: "30000",
    perKmFee: "5000",
    insuranceFee: "2",
    systemCommission: "25",
    shipperCommission: "75",
    enableSMS: true,
    enableEmail: true,
    autoAssignShipper: false,
    maxDeliveryDistance: "50",
    maxDeliveryTime: "24",
    warehouseLocations: "Quận 1, Quận 3, Quận 5, Quận 7",
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setSettings({
      ...settings,
      [e.target.name]: e.target.value,
    })
  }

  const handleSwitchChange = (name: string, checked: boolean) => {
    setSettings({
      ...settings,
      [name]: checked,
    })
  }

  const handleSave = () => {
    toast({
      title: "Lưu cấu hình thành công!",
      description: "Các thay đổi đã được áp dụng cho toàn bộ hệ thống",
    })
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Cấu hình hệ thống</h1>
          <p className="text-muted-foreground">Quản lý các thiết lập và cấu hình hệ thống DeliveryHub</p>
        </div>

        <Tabs defaultValue="shipping" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="shipping" className="flex items-center gap-2">
              <DollarSign className="h-4 w-4" />
              <span className="hidden sm:inline">Phí vận chuyển</span>
            </TabsTrigger>
            <TabsTrigger value="commission" className="flex items-center gap-2">
              <Zap className="h-4 w-4" />
              <span className="hidden sm:inline">Hoa hồng</span>
            </TabsTrigger>
            <TabsTrigger value="notification" className="flex items-center gap-2">
              <Bell className="h-4 w-4" />
              <span className="hidden sm:inline">Thông báo</span>
            </TabsTrigger>
            <TabsTrigger value="warehouse" className="flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              <span className="hidden sm:inline">Kho</span>
            </TabsTrigger>
          </TabsList>

          {/* Shipping Fees Tab */}
          <TabsContent value="shipping" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Phí vận chuyển</CardTitle>
                <CardDescription>Cấu hình phí giao hàng, bảo hiểm và khoảng cách</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="baseShippingFee">Phí giao hàng cơ bản (VNĐ)</Label>
                    <Input
                      id="baseShippingFee"
                      name="baseShippingFee"
                      type="number"
                      value={settings.baseShippingFee}
                      onChange={handleChange}
                      placeholder="30000"
                    />
                    <p className="text-xs text-muted-foreground">Phí cơ bản cho mỗi đơn hàng</p>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="perKmFee">Phí mỗi km (VNĐ)</Label>
                    <Input
                      id="perKmFee"
                      name="perKmFee"
                      type="number"
                      value={settings.perKmFee}
                      onChange={handleChange}
                      placeholder="5000"
                    />
                    <p className="text-xs text-muted-foreground">Phí tính theo khoảng cách</p>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="insuranceFee">Phí bảo hiểm (%)</Label>
                    <Input
                      id="insuranceFee"
                      name="insuranceFee"
                      type="number"
                      step="0.1"
                      value={settings.insuranceFee}
                      onChange={handleChange}
                      placeholder="2"
                    />
                    <p className="text-xs text-muted-foreground">Phí bảo hiểm theo giá trị hàng</p>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="maxDeliveryDistance">Khoảng cách giao hàng tối đa (km)</Label>
                    <Input
                      id="maxDeliveryDistance"
                      name="maxDeliveryDistance"
                      type="number"
                      value={settings.maxDeliveryDistance}
                      onChange={handleChange}
                      placeholder="50"
                    />
                    <p className="text-xs text-muted-foreground">Giới hạn khoảng cách giao hàng</p>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="maxDeliveryTime">Thời gian giao hàng tối đa (giờ)</Label>
                    <Input
                      id="maxDeliveryTime"
                      name="maxDeliveryTime"
                      type="number"
                      value={settings.maxDeliveryTime}
                      onChange={handleChange}
                      placeholder="24"
                    />
                    <p className="text-xs text-muted-foreground">Thời gian giao hàng dự kiến</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Commission Tab */}
          <TabsContent value="commission" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Phân chia hoa hồng</CardTitle>
                <CardDescription>Cấu hình tỷ lệ hoa hồng giữa hệ thống và shipper</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="systemCommission">Hoa hồng hệ thống (%)</Label>
                    <Input
                      id="systemCommission"
                      name="systemCommission"
                      type="number"
                      value={settings.systemCommission}
                      onChange={handleChange}
                      placeholder="25"
                    />
                    <p className="text-xs text-muted-foreground">Tỷ lệ hoa hồng cho hệ thống</p>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="shipperCommission">Hoa hồng Shipper (%)</Label>
                    <Input
                      id="shipperCommission"
                      name="shipperCommission"
                      type="number"
                      value={settings.shipperCommission}
                      onChange={handleChange}
                      placeholder="75"
                    />
                    <p className="text-xs text-muted-foreground">Tỷ lệ hoa hồng cho shipper</p>
                  </div>
                </div>
                <div className="p-4 rounded-lg bg-muted/50">
                  <p className="text-sm font-medium mb-2">Ví dụ tính toán:</p>
                  <p className="text-sm text-muted-foreground">
                    Nếu doanh thu là 100,000 VNĐ: Hệ thống nhận{" "}
                    {(100000 * (Number.parseInt(settings.systemCommission) / 100)).toLocaleString("vi-VN")} VNĐ, Shipper
                    nhận {(100000 * (Number.parseInt(settings.shipperCommission) / 100)).toLocaleString("vi-VN")} VNĐ
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Notification Tab */}
          <TabsContent value="notification" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Cấu hình thông báo</CardTitle>
                <CardDescription>Quản lý các kênh thông báo cho khách hàng</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-4 rounded-lg border">
                  <div className="space-y-0.5">
                    <Label>Thông báo SMS</Label>
                    <p className="text-sm text-muted-foreground">Gửi SMS cập nhật trạng thái đơn hàng</p>
                  </div>
                  <Switch
                    checked={settings.enableSMS}
                    onCheckedChange={(checked) => handleSwitchChange("enableSMS", checked)}
                  />
                </div>
                <div className="flex items-center justify-between p-4 rounded-lg border">
                  <div className="space-y-0.5">
                    <Label>Thông báo Email</Label>
                    <p className="text-sm text-muted-foreground">Gửi email xác nhận và cập nhật</p>
                  </div>
                  <Switch
                    checked={settings.enableEmail}
                    onCheckedChange={(checked) => handleSwitchChange("enableEmail", checked)}
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Warehouse Tab */}
          <TabsContent value="warehouse" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Quản lý kho vận chuyển</CardTitle>
                <CardDescription>Cấu hình các kho vận chuyển và tự động hóa</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="warehouseLocations">Danh sách kho vận chuyển</Label>
                  <textarea
                    id="warehouseLocations"
                    name="warehouseLocations"
                    value={settings.warehouseLocations}
                    onChange={handleChange}
                    placeholder="Nhập danh sách kho, cách nhau bằng dấu phẩy"
                    className="w-full p-2 rounded-md border border-input bg-background text-foreground"
                    rows={4}
                  />
                  <p className="text-xs text-muted-foreground">Nhập tên các kho, cách nhau bằng dấu phẩy</p>
                </div>
                <div className="flex items-center justify-between p-4 rounded-lg border">
                  <div className="space-y-0.5">
                    <Label>Tự động phân công Shipper</Label>
                    <p className="text-sm text-muted-foreground">Phân công shipper gần nhất tự động</p>
                  </div>
                  <Switch
                    checked={settings.autoAssignShipper}
                    onCheckedChange={(checked) => handleSwitchChange("autoAssignShipper", checked)}
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <Card>
          <CardHeader>
            <CardTitle>Thông tin hệ thống</CardTitle>
            <CardDescription>Thông tin phiên bản và cấu hình hiện tại</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-4">
              <div className="p-4 rounded-lg bg-muted/50">
                <p className="text-xs text-muted-foreground mb-1">Phiên bản</p>
                <p className="font-medium">v1.0.0</p>
              </div>
              <div className="p-4 rounded-lg bg-muted/50">
                <p className="text-xs text-muted-foreground mb-1">Môi trường</p>
                <p className="font-medium">Production</p>
              </div>
              <div className="p-4 rounded-lg bg-muted/50">
                <p className="text-xs text-muted-foreground mb-1">Cơ sở dữ liệu</p>
                <p className="font-medium">PostgreSQL</p>
              </div>
              <div className="p-4 rounded-lg bg-muted/50">
                <p className="text-xs text-muted-foreground mb-1">Cập nhật lần cuối</p>
                <p className="font-medium">07/01/2025</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end gap-2">
          <Button variant="outline">Hủy</Button>
          <Button onClick={handleSave}>Lưu cấu hình</Button>
        </div>
      </div>
    </DashboardLayout>
  )
}
