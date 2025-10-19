"use client"

import type React from "react"

import Link from "next/link"
import { useEffect, useState } from "react"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, UserPlus, Edit, Trash2, AlertCircle } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { createUserAction, updateUserAction, deleteUserAction } from "@/app/actions/users"

interface User {
  id: string
  name: string
  email: string
  role: string
  phone: string
  address?: string
}

const roleLabels: Record<string, string> = {
  all: "Tất cả",
  customer: "Khách hàng",
  seller: "Người bán",
  warehouse: "Kho vận chuyển",
  shipper: "Người giao hàng",
  admin: "Quản trị viên",
}

const roleColors: Record<string, string> = {
  customer: "bg-chart-1",
  seller: "bg-chart-2",
  warehouse: "bg-chart-3",
  shipper: "bg-chart-4",
  admin: "bg-chart-5",
}

export default function AdminUsersPage() {
  const { toast } = useToast()
  const [users, setUsers] = useState<User[]>([])
  const [filteredUsers, setFilteredUsers] = useState<User[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [roleFilter, setRoleFilter] = useState("all")
  const [showDialog, setShowDialog] = useState(false)
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; userId: string | null }>({
    open: false,
    userId: null,
  })
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "customer",
    phone: "",
    address: "",
  })
  const [submitting, setSubmitting] = useState(false)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const [customersRes, sellersRes, shippersRes, warehouseRes, adminRes] = await Promise.all([
          fetch("/customers.json"),
          fetch("/sellers.json"),
          fetch("/shippers.json"),
          fetch("/warehouses.json"),
          fetch("/admin.json"),
        ])

        const customers = await customersRes.json()
        const sellers = await sellersRes.json()
        const shippers = await shippersRes.json()
        const warehouses = await warehouseRes.json()
        const admins = await adminRes.json()

        const allUsers = [
          ...customers.map((u: any) => ({ ...u, role: "customer" })),
          ...sellers.map((u: any) => ({ ...u, role: "seller" })),
          ...shippers.map((u: any) => ({ ...u, role: "shipper" })),
          ...warehouses.map((u: any) => ({ ...u, role: "warehouse" })),
          ...admins.map((u: any) => ({ ...u, role: "admin" })),
        ]

        setUsers(allUsers)
        setFilteredUsers(allUsers)
      } catch (error) {
        console.error("Error fetching users:", error)
        toast({
          title: "Lỗi",
          description: "Không thể tải danh sách người dùng",
          variant: "destructive",
        })
      }
    }

    fetchUsers()
  }, [toast])

  useEffect(() => {
    let filtered = users

    if (roleFilter !== "all") {
      filtered = filtered.filter((user) => user.role === roleFilter)
    }

    if (searchTerm) {
      filtered = filtered.filter(
        (user) =>
          user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
          user.phone.includes(searchTerm),
      )
    }

    setFilteredUsers(filtered)
  }, [searchTerm, roleFilter, users])

  const openCreateDialog = () => {
    setEditingUser(null)
    setFormData({
      name: "",
      email: "",
      password: "",
      role: "customer",
      phone: "",
      address: "",
    })
    setShowDialog(true)
  }

  const openEditDialog = (user: User) => {
    setEditingUser(user)
    setFormData({
      name: user.name,
      email: user.email,
      password: "",
      role: user.role,
      phone: user.phone,
      address: user.address || "",
    })
    setShowDialog(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)

    try {
      if (editingUser) {
        // Update user
        const updates: any = {
          name: formData.name,
          role: formData.role,
          phone: formData.phone,
          address: formData.address,
        }
        if (formData.password) {
          updates.password = formData.password
        }

        const result = await updateUserAction(editingUser.id, updates)

        if (result.success) {
          setUsers((prev) => prev.map((u) => (u.id === editingUser.id ? { ...u, ...updates } : u)))
          toast({
            title: "Cập nhật thành công",
            description: "Thông tin người dùng đã được cập nhật",
          })
        } else {
          toast({
            title: "Lỗi",
            description: result.error || "Không thể cập nhật người dùng",
            variant: "destructive",
          })
        }
      } else {
        // Create user
        const result = await createUserAction({
          ...formData,
          createdAt: new Date().toISOString(),
        })

        if (result.success && result.data) {
          setUsers((prev) => [...prev, result.data])
          toast({
            title: "Tạo người dùng thành công",
            description: "Người dùng mới đã được thêm vào hệ thống",
          })
        } else {
          toast({
            title: "Lỗi",
            description: result.error || "Không thể tạo người dùng",
            variant: "destructive",
          })
        }
      }

      setShowDialog(false)
    } catch (error) {
      toast({
        title: "Lỗi",
        description: "Đã xảy ra lỗi khi xử lý yêu cầu",
        variant: "destructive",
      })
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteDialog.userId) return

    setDeleting(true)

    try {
      const result = await deleteUserAction(deleteDialog.userId)

      if (result.success) {
        setUsers((prev) => prev.filter((u) => u.id !== deleteDialog.userId))
        toast({
          title: "Xóa người dùng thành công",
          description: "Người dùng đã được xóa khỏi hệ thống",
        })
      } else {
        toast({
          title: "Lỗi",
          description: result.error || "Không thể xóa người dùng",
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Lỗi",
        description: "Đã xảy ra lỗi khi xóa người dùng",
        variant: "destructive",
      })
    } finally {
      setDeleting(false)
      setDeleteDialog({ open: false, userId: null })
    }
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Quản lý người dùng</h1>
            <p className="text-muted-foreground">Quản lý tất cả người dùng trong hệ thống</p>
          </div>
          <div className="flex gap-2">
            <Link href="/dashboard/admin/pending-registrations">
              <Button variant="outline">
                <AlertCircle className="h-4 w-4 mr-2" />
                Đơn đăng ký chờ xác thực
              </Button>
            </Link>
            <Button onClick={openCreateDialog}>
              <UserPlus className="h-4 w-4 mr-2" />
              Thêm người dùng
            </Button>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-5">
          {Object.entries(roleLabels)
            .filter(([key]) => key !== "all")
            .map(([role, label]) => {
              const count = users.filter((u) => u.role === role).length
              return (
                <Card key={role}>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium">{label}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{count}</div>
                  </CardContent>
                </Card>
              )
            })}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Danh sách người dùng</CardTitle>
            <CardDescription>Tổng cộng {filteredUsers.length} người dùng</CardDescription>
            <div className="flex flex-col md:flex-row gap-4 mt-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Tìm kiếm theo tên, email, số điện thoại..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <Select value={roleFilter} onValueChange={setRoleFilter}>
                <SelectTrigger className="w-full md:w-[200px]">
                  <SelectValue placeholder="Lọc theo vai trò" />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(roleLabels).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {filteredUsers.map((user) => (
                <div
                  key={`${user.role}-${user.id}-${user.email}`}
                  className="flex flex-col md:flex-row md:items-center justify-between p-4 rounded-lg border gap-3"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="font-medium">{user.name}</p>
                      <Badge className={roleColors[user.role]}>{roleLabels[user.role]}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{user.email}</p>
                    <p className="text-sm text-muted-foreground">{user.phone}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => openEditDialog(user)}>
                      <Edit className="h-4 w-4 mr-2" />
                      Sửa
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setDeleteDialog({ open: true, userId: user.id })}
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      Xóa
                    </Button>
                  </div>
                </div>
              ))}

              {filteredUsers.length === 0 && (
                <div className="text-center py-12">
                  <p className="text-muted-foreground">Không tìm thấy người dùng nào</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Create/Edit Dialog */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editingUser ? "Chỉnh sửa người dùng" : "Thêm người dùng mới"}</DialogTitle>
            <DialogDescription>
              {editingUser ? "Cập nhật thông tin người dùng" : "Nhập thông tin người dùng mới"}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Họ và tên *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email *</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
                disabled={!!editingUser}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Mật khẩu {!editingUser && "*"}</Label>
              <Input
                id="password"
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required={!editingUser}
                placeholder={editingUser ? "Để trống nếu không đổi" : ""}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="role">Vai trò *</Label>
              <Select value={formData.role} onValueChange={(value) => setFormData({ ...formData, role: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(roleLabels)
                    .filter(([key]) => key !== "all")
                    .map(([value, label]) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Số điện thoại *</Label>
              <Input
                id="phone"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="address">Địa chỉ</Label>
              <Input
                id="address"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowDialog(false)}>
                Hủy
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? "Đang xử lý..." : editingUser ? "Cập nhật" : "Tạo mới"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialog.open} onOpenChange={(open) => setDeleteDialog({ open, userId: null })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Xác nhận xóa người dùng</DialogTitle>
            <DialogDescription>
              Bạn có chắc chắn muốn xóa người dùng này? Hành động này không thể hoàn tác.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialog({ open: false, userId: null })}>
              Hủy
            </Button>
            <Button variant="destructive" onClick={handleDelete} disabled={deleting}>
              {deleting ? "Đang xóa..." : "Xác nhận xóa"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  )
}
