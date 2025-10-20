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
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { createUserAction, updateUserAction, deleteUserAction } from "@/app/actions/users"
import { listUsers, adminCreateUser, adminUpdateUser, adminDeleteUser, listWarehousesRef, listProvincesRef } from "@/lib/api"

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
  warehouse: "Kho",
  shipper: "Shipper",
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
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; userId: string | null }>({ open: false, userId: null })
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "customer",
    phone: "",
    address: "",
    // role-specific
    warehouseId: "",
    position: "",
    homeWarehouseId: "",
    active: true,
    provinceId: "",
    storeName: "",
  })
  const [provinces, setProvinces] = useState<Array<{ id: number; code: string; name: string }>>([])
  const [warehouses, setWarehouses] = useState<Array<{ id: number; code: string; name: string }>>([])
  const [provinceFilter, setProvinceFilter] = useState<string>('all')
  const [warehouseFilter, setWarehouseFilter] = useState<string>('all')
  
  const [formErrors, setFormErrors] = useState<{ email?: string; password?: string }>({})
const [submitting, setSubmitting] = useState(false)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        // Chỉ fetch khi đã đăng nhập (có token) và là admin
        const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null
        const storedUser = typeof window !== 'undefined' ? localStorage.getItem('user') : null
        const role = storedUser ? (JSON.parse(storedUser).role as string) : undefined
        if (!token || role !== 'admin') return

        const roleParam = roleFilter !== 'all' ? roleFilter : undefined
        const allUsers: any[] = await listUsers({
          role: roleParam,
          provinceId: provinceFilter !== 'all' ? provinceFilter : undefined,
          warehouseId: warehouseFilter !== 'all' ? warehouseFilter : undefined,
        })
        const normalized = allUsers.map((u: any) => ({
          id: String(u.id ?? u.uuid ?? u.email),
          name: u.name,
          email: u.email,
          role: u.role,
          phone: u.phone || "",
          address: u.address || "",
        }))
        setUsers(normalized)
        setFilteredUsers(normalized)
      } catch (error) {
        console.error("Error fetching users", error)
        toast({ title: "Error", description: "Cannot load users", variant: "destructive" })
      }
    }
    fetchUsers()
  }, [toast, roleFilter, provinceFilter, warehouseFilter])

  // preload reference data for filters
  useEffect(() => {
    (async () => {
      try {
        if (warehouses.length === 0) {
          const ws = await listWarehousesRef()
          setWarehouses(ws)
        }
        if (provinces.length === 0) {
          const ps = await listProvincesRef()
          setProvinces(ps)
        }
      } catch {}
    })()
  }, [])

  useEffect(() => {
    let filtered = users
    if (roleFilter !== "all") filtered = filtered.filter((u) => u.role === roleFilter)
    if (searchTerm) {
      const term = searchTerm.toLowerCase()
      filtered = filtered.filter((u) => u.name.toLowerCase().includes(term) || u.email.toLowerCase().includes(term) || (u.phone || "").includes(searchTerm))
    }
    setFilteredUsers(filtered)
  }, [users, roleFilter, searchTerm])

  function openCreateDialog() {
    setEditingUser(null)
    setFormData({
      name: "",
      email: "",
      password: "",
      role: "customer",
      phone: "",
      address: "",
      warehouseId: "",
      position: "",
      homeWarehouseId: "",
      active: true,
      provinceId: "",
      storeName: "",
    })
    setFormErrors({})
    setShowDialog(true)
    // load reference data when opening dialog
    void preloadReferences()
  }

  function openEditDialog(user: User) {
    setEditingUser(user)
    setFormData({
      name: user.name,
      email: user.email,
      password: "",
      role: user.role,
      phone: user.phone,
      address: user.address || "",
      warehouseId: "",
      position: "",
      homeWarehouseId: "",
      active: true,
      provinceId: "",
      storeName: "",
    })
    setFormErrors({})
    setShowDialog(true)
    void preloadReferences()
  }

  async function preloadReferences() {
    try {
      if (warehouses.length === 0) {
        const ws = await listWarehousesRef()
        setWarehouses(ws)
      }
      if (provinces.length === 0) {
        const ps = await listProvincesRef()
        setProvinces(ps)
      }
    } catch (e) {
      // ignore silently; form can still accept manual ids
    }
  }

    function validateForm() {
    const errors: { email?: string; password?: string } = {}
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(formData.email)) {
      errors.email = 'Invalid email format'
    }
    if (!editingUser) {
      if (!formData.password || formData.password.length < 8) {
        errors.password = 'Password must be at least 8 characters'
      }
    }
    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }
async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!validateForm()) return
    setSubmitting(true)
    try {
      const basePayload: any = {
        name: formData.name,
        role: formData.role,
        phone: formData.phone || undefined,
        address: formData.address || undefined,
      }
      // attach role-specific fields
      if (formData.role === 'warehouse' && formData.warehouseId) {
        basePayload.warehouseId = Number(formData.warehouseId)
        basePayload.position = formData.position || undefined
      }
      if (formData.role === 'shipper' && formData.homeWarehouseId) {
        basePayload.homeWarehouseId = Number(formData.homeWarehouseId)
        basePayload.active = formData.active ?? true
      }
      if (formData.role === 'seller' && formData.provinceId) {
        basePayload.provinceId = Number(formData.provinceId)
        basePayload.storeName = formData.storeName || undefined
      }
      if (formData.role === 'customer' && formData.provinceId) {
        basePayload.provinceId = Number(formData.provinceId)
      }

      if (editingUser) {
        await adminUpdateUser(editingUser.id, basePayload)
        toast({ title: "Updated" })
      } else {
        await adminCreateUser({
          ...basePayload,
          email: formData.email,
          password: formData.password,
        })
        toast({ title: "Created" })
      }
    } catch (err) {
      toast({ title: "Error", description: "Action failed", variant: "destructive" })
    } finally {
      setSubmitting(false)
      setShowDialog(false)
    }
  }

  async function handleDelete() {
    if (!deleteDialog.userId) return
    setDeleting(true)
    try {
      await adminDeleteUser(deleteDialog.userId);
        toast({ title: "Deleted" })
    } catch (err) {
      toast({ title: "Error", description: "Delete failed", variant: "destructive" })
    } finally {
      setDeleting(false)
      setDeleteDialog({ open: false, userId: null })
    }
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Guard UI nếu chưa đăng nhập hoặc không phải admin */}
        {(() => {
          const storedUser = typeof window !== 'undefined' ? localStorage.getItem('user') : null
          const role = storedUser ? (JSON.parse(storedUser).role as string) : undefined
          if (!storedUser) {
            return (
              <div className="text-center py-12">
                <p className="text-muted-foreground">Vui lòng đăng nhập bằng tài khoản admin để xem danh sách người dùng.</p>
              </div>
            )
          }
          if (role !== 'admin') {
            return (
              <div className="text-center py-12">
                <p className="text-muted-foreground">Bạn không có quyền truy cập trang này.</p>
              </div>
            )
          }
          return null
        })()}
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
              Tạo người dùng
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
            <CardDescription>Tổng số {filteredUsers.length} người dùng</CardDescription>
            <div className="flex flex-col md:flex-row gap-4 mt-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input placeholder="Tìm theo tên, email, số điện thoại..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10" />
                </div>
              </div>
              <Select value={roleFilter} onValueChange={setRoleFilter}>
                <SelectTrigger className="w-full md:w-[200px]">
                  <SelectValue placeholder="Vai trò (tất cả)" />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(roleLabels).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={provinceFilter} onValueChange={setProvinceFilter}>
                <SelectTrigger className="w-full md:w-[220px]">
                  <SelectValue placeholder="Tỉnh/Thành (tất cả)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tất cả</SelectItem>
                  {provinces.map((p) => (
                    <SelectItem key={p.id} value={String(p.id)}>{p.code} - {p.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={warehouseFilter} onValueChange={setWarehouseFilter}>
                <SelectTrigger className="w-full md:w-[220px]">
                  <SelectValue placeholder="Kho (tất cả)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tất cả</SelectItem>
                  {warehouses.map((w) => (
                    <SelectItem key={w.id} value={String(w.id)}>{w.code} - {w.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {filteredUsers.map((user) => (
                <div key={`${user.role}-${user.id}-${user.email}`} className="flex flex-col md:flex-row md:items-center justify-between p-4 rounded-lg border gap-3">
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
                    <Button variant="outline" size="sm" onClick={() => setDeleteDialog({ open: true, userId: user.id })}>
                      <Trash2 className="h-4 w-4 mr-2" />
                      Xóa
                    </Button>
                  </div>
                </div>
              ))}

              {filteredUsers.length === 0 && (
                <div className="text-center py-12">
                  <p className="text-muted-foreground">No users found</p>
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
            <DialogTitle>{editingUser ? "Chỉnh sửa người dùng" : "Tạo người dùng"}</DialogTitle>
            <DialogDescription>{editingUser ? "Update user information" : "Enter new user information"}</DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input id="name" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
              {formErrors.email && <p className="text-xs text-destructive">{formErrors.email}</p>}
            </div>
            {!editingUser && (
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                />
                {formErrors.password && <p className="text-xs text-destructive">{formErrors.password}</p>}
              </div>
            )}
            <div className="space-y-2">
              <Label>Role</Label>
              <Select value={formData.role} onValueChange={(value) => setFormData({ ...formData, role: value })}>
                <SelectTrigger><SelectValue placeholder="Select role" /></SelectTrigger>
                <SelectContent>
                  {Object.keys(roleLabels).filter((k) => k !== "all").map((role) => (
                    <SelectItem key={role} value={role}>{roleLabels[role]}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone</Label>
              <Input id="phone" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="address">Address</Label>
              <Input id="address" value={formData.address} onChange={(e) => setFormData({ ...formData, address: e.target.value })} />
            </div>
            {/* Role-specific fields */}
            {formData.role === 'warehouse' && (
              <>
                <div className="space-y-2">
                  <Label>Warehouse</Label>
                  <Select value={String(formData.warehouseId || '')} onValueChange={(v) => setFormData({ ...formData, warehouseId: v })}>
                    <SelectTrigger><SelectValue placeholder="Select warehouse" /></SelectTrigger>
                    <SelectContent>
                      {warehouses.map((w) => (
                        <SelectItem key={w.id} value={String(w.id)}>{w.code} - {w.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="position">Position</Label>
                  <Input id="position" value={formData.position} onChange={(e) => setFormData({ ...formData, position: e.target.value })} placeholder="e.g. Manager" />
                </div>
              </>
            )}
            {formData.role === 'shipper' && (
              <>
                <div className="space-y-2">
                  <Label>Home Warehouse</Label>
                  <Select value={String(formData.homeWarehouseId || '')} onValueChange={(v) => setFormData({ ...formData, homeWarehouseId: v })}>
                    <SelectTrigger><SelectValue placeholder="Select home warehouse" /></SelectTrigger>
                    <SelectContent>
                      {warehouses.map((w) => (
                        <SelectItem key={w.id} value={String(w.id)}>{w.code} - {w.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </>
            )}
            {(formData.role === 'seller' || formData.role === 'customer') && (
              <>
                <div className="space-y-2">
                  <Label>Province</Label>
                  <Select value={String(formData.provinceId || '')} onValueChange={(v) => setFormData({ ...formData, provinceId: v })}>
                    <SelectTrigger><SelectValue placeholder="Select province" /></SelectTrigger>
                    <SelectContent>
                      {provinces.map((p) => (
                        <SelectItem key={p.id} value={String(p.id)}>{p.code} - {p.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                {formData.role === 'seller' && (
                  <div className="space-y-2">
                    <Label htmlFor="storeName">Store Name</Label>
                    <Input id="storeName" value={formData.storeName} onChange={(e) => setFormData({ ...formData, storeName: e.target.value })} placeholder="e.g. ABC Electronics" />
                  </div>
                )}
              </>
            )}
            <DialogFooter>
              <Button type="submit" disabled={submitting}>{editingUser ? "Update" : "Create"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={deleteDialog.open} onOpenChange={(open) => setDeleteDialog({ open, userId: deleteDialog.userId })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Xóa người dùng</DialogTitle>
            <DialogDescription>Hành động này không thể hoàn tác.</DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setDeleteDialog({ open: false, userId: null })}>Cancel</Button>
            <Button variant="destructive" onClick={handleDelete} disabled={deleting}>Delete</Button>
          </div>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  )
}











