"use client"
import { useEffect, useState } from "react"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { AlertCircle, CheckCircle, XCircle } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import Link from "next/link"

interface PendingRegistration {
  id: string
  name: string
  email: string
  phone: string
  role: string
  storeName?: string
  address?: string
  status: "pending" | "approved" | "rejected"
  createdAt: string
}

export default function PendingRegistrationsPage() {
  const { toast } = useToast()
  const [registrations, setRegistrations] = useState<PendingRegistration[]>([])
  const [selectedReg, setSelectedReg] = useState<PendingRegistration | null>(null)
  const [actionDialog, setActionDialog] = useState<{ open: boolean; action: "approve" | "reject" | null }>({
    open: false,
    action: null,
  })
  const [processing, setProcessing] = useState(false)

  useEffect(() => {
    const fetchRegistrations = async () => {
      try {
        const response = await fetch("/pending-registrations.json")
        const data = await response.json()
        setRegistrations(data)
      } catch (error) {
        console.error("Error fetching registrations:", error)
      }
    }

    fetchRegistrations()
  }, [])

  const handleApprove = async () => {
    if (!selectedReg || !actionDialog.action) return

    setProcessing(true)

    try {
      // In a real app, this would create a user and update the registration status
      // For now, we'll just update the status
      const updatedReg = { ...selectedReg, status: "approved" as const }
      setRegistrations((prev) => prev.map((r) => (r.id === selectedReg.id ? updatedReg : r)))

      toast({
        title: "Phê duyệt thành công",
        description: `Tài khoản của ${selectedReg.name} đã được phê duyệt`,
      })

      setActionDialog({ open: false, action: null })
      setSelectedReg(null)
    } catch (error) {
      toast({
        title: "Lỗi",
        description: "Không thể phê duyệt đơn đăng ký",
        variant: "destructive",
      })
    } finally {
      setProcessing(false)
    }
  }

  const handleReject = async () => {
    if (!selectedReg || !actionDialog.action) return

    setProcessing(true)

    try {
      const updatedReg = { ...selectedReg, status: "rejected" as const }
      setRegistrations((prev) => prev.map((r) => (r.id === selectedReg.id ? updatedReg : r)))

      toast({
        title: "Từ chối thành công",
        description: `Đơn đăng ký của ${selectedReg.name} đã bị từ chối`,
      })

      setActionDialog({ open: false, action: null })
      setSelectedReg(null)
    } catch (error) {
      toast({
        title: "Lỗi",
        description: "Không thể từ chối đơn đăng ký",
        variant: "destructive",
      })
    } finally {
      setProcessing(false)
    }
  }

  const pendingRegs = registrations.filter((r) => r.status === "pending")
  const approvedRegs = registrations.filter((r) => r.status === "approved")
  const rejectedRegs = registrations.filter((r) => r.status === "rejected")

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Đơn đăng ký chờ xác thực</h1>
            <p className="text-muted-foreground">Quản lý các yêu cầu đăng ký tài khoản mới</p>
          </div>
          <Link href="/dashboard/admin/users">
            <Button variant="outline">Quay lại quản lý người dùng</Button>
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <AlertCircle className="h-4 w-4 text-chart-2" />
                Chờ xác thực
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{pendingRegs.length}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-chart-3" />
                Đã phê duyệt
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{approvedRegs.length}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <XCircle className="h-4 w-4 text-chart-2" />
                Bị từ chối
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{rejectedRegs.length}</div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Danh sách đơn đăng ký</CardTitle>
            <CardDescription>Tổng cộng {registrations.length} đơn đăng ký</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {registrations.map((reg) => (
                <div
                  key={reg.id}
                  className="flex flex-col md:flex-row md:items-center justify-between p-4 rounded-lg border gap-3"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="font-medium">{reg.name}</p>
                      <Badge
                        className={
                          reg.status === "pending"
                            ? "bg-chart-2"
                            : reg.status === "approved"
                              ? "bg-chart-3"
                              : "bg-destructive"
                        }
                      >
                        {reg.status === "pending"
                          ? "Chờ xác thực"
                          : reg.status === "approved"
                            ? "Đã phê duyệt"
                            : "Bị từ chối"}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{reg.email}</p>
                    <p className="text-sm text-muted-foreground">{reg.phone}</p>
                    <p className="text-sm text-muted-foreground">
                      Vai trò: {reg.role === "seller" ? "Người bán" : "Người giao hàng"}
                    </p>
                    {reg.storeName && <p className="text-sm text-muted-foreground">Cửa hàng: {reg.storeName}</p>}
                  </div>
                  {reg.status === "pending" && (
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => {
                          setSelectedReg(reg)
                          setActionDialog({ open: true, action: "approve" })
                        }}
                      >
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Phê duyệt
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setSelectedReg(reg)
                          setActionDialog({ open: true, action: "reject" })
                        }}
                      >
                        <XCircle className="h-4 w-4 mr-2" />
                        Từ chối
                      </Button>
                    </div>
                  )}
                </div>
              ))}

              {registrations.length === 0 && (
                <div className="text-center py-12">
                  <p className="text-muted-foreground">Không có đơn đăng ký nào</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Action Dialog */}
      <Dialog open={actionDialog.open} onOpenChange={(open) => setActionDialog({ open, action: null })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {actionDialog.action === "approve" ? "Phê duyệt đơn đăng ký" : "Từ chối đơn đăng ký"}
            </DialogTitle>
            <DialogDescription>
              {actionDialog.action === "approve"
                ? `Bạn có chắc chắn muốn phê duyệt tài khoản của ${selectedReg?.name}?`
                : `Bạn có chắc chắn muốn từ chối đơn đăng ký của ${selectedReg?.name}?`}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setActionDialog({ open: false, action: null })}>
              Hủy
            </Button>
            <Button
              onClick={actionDialog.action === "approve" ? handleApprove : handleReject}
              disabled={processing}
              className={actionDialog.action === "reject" ? "bg-destructive hover:bg-destructive/90" : ""}
            >
              {processing ? "Đang xử lý..." : actionDialog.action === "approve" ? "Phê duyệt" : "Từ chối"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  )
}
