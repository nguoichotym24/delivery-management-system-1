"use client"

import type { ReactNode } from "react"
import { useEffect } from "react"
import { useAuth, type UserRole } from "@/lib/auth"
import { useRouter, usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import { ThemeToggle } from "@/components/theme-toggle"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  Package,
  LogOut,
  ShoppingCart,
  Warehouse,
  Truck,
  Settings,
  BarChart3,
  FileText,
  History,
  Search,
  Users,
  PackageCheck,
  ClipboardList,
  AlertCircle,
} from "lucide-react"
import Link from "next/link"
import { cn } from "@/lib/utils"

interface MenuItem {
  label: string
  href: string
  icon: ReactNode
}

const menuByRole: Record<UserRole, MenuItem[]> = {
  customer: [
    { label: "Theo dõi đơn hàng", href: "/dashboard/customer", icon: <Search className="h-4 w-4" /> },
    { label: "Lịch sử mua hàng", href: "/dashboard/customer/history", icon: <History className="h-4 w-4" /> },
  ],
  seller: [
    { label: "Tổng quan", href: "/dashboard/seller", icon: <BarChart3 className="h-4 w-4" /> },
    { label: "Tạo đơn hàng", href: "/dashboard/seller/create", icon: <FileText className="h-4 w-4" /> },
    { label: "Danh sách đơn hàng", href: "/dashboard/seller/orders", icon: <ShoppingCart className="h-4 w-4" /> },
  ],
  warehouse: [
    { label: "Tổng quan", href: "/dashboard/warehouse", icon: <BarChart3 className="h-4 w-4" /> },
    { label: "Nhận hàng", href: "/dashboard/warehouse/receive", icon: <PackageCheck className="h-4 w-4" /> },
    { label: "Phân công Shipper", href: "/dashboard/warehouse/assign", icon: <ClipboardList className="h-4 w-4" /> },
    { label: "Hàng trong kho", href: "/dashboard/warehouse/inventory", icon: <Warehouse className="h-4 w-4" /> },
  ],
  shipper: [
    { label: "Đơn hàng của tôi", href: "/dashboard/shipper", icon: <Truck className="h-4 w-4" /> },
    { label: "Lịch sử giao hàng", href: "/dashboard/shipper/history", icon: <History className="h-4 w-4" /> },
  ],
  admin: [
    { label: "Tổng quan", href: "/dashboard/admin", icon: <BarChart3 className="h-4 w-4" /> },
    { label: "Quản lý người dùng", href: "/dashboard/admin/users", icon: <Users className="h-4 w-4" /> },
    {
      label: "Đơn đăng ký chờ xác thực",
      href: "/dashboard/admin/pending-registrations",
      icon: <AlertCircle className="h-4 w-4" />,
    },
    { label: "Quản lý đơn hàng", href: "/dashboard/admin/orders", icon: <ShoppingCart className="h-4 w-4" /> },
    { label: "Cấu hình hệ thống", href: "/dashboard/admin/settings", icon: <Settings className="h-4 w-4" /> },
  ],
}

const roleLabels: Record<UserRole, string> = {
  customer: "Khách hàng",
  seller: "Người bán",
  warehouse: "Kho vận chuyển",
  shipper: "Người giao hàng",
  admin: "Quản trị viên",
}

export function DashboardLayout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth()
  const pathname = usePathname()
  const router = useRouter()

  useEffect(() => {
    if (!user) {
      router.replace("/auth/login")
    }
  }, [user, router])

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center text-muted-foreground">
        Đang đăng xuất...
      </div>
    )
  }

  const menuItems = menuByRole[user.role]

  const getUserInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2)
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Navbar */}
      <header className="sticky top-0 z-50 w-full border-b bg-card backdrop-blur-sm bg-card/80">
        <div className="flex h-16 items-center px-4 md:px-6">
          <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
              <Package className="h-4 w-4 text-white" />
            </div>
            <span className="font-bold text-lg">DeliveryHub</span>
          </Link>

          <div className="ml-auto flex items-center gap-4">
            <ThemeToggle />
            <div className="flex items-center gap-3">
              <Avatar className="h-9 w-9">
                <AvatarImage src={user.avatar || "/placeholder.svg"} alt={user.name} />
                <AvatarFallback className="bg-primary text-white text-xs">{getUserInitials(user.name)}</AvatarFallback>
              </Avatar>
              <div className="text-sm hidden sm:block">
                <p className="font-medium">{user.name}</p>
                <p className="text-xs text-muted-foreground">{roleLabels[user.role]}</p>
              </div>
            </div>
            <Button variant="ghost" size="icon" onClick={logout} className="hover:bg-destructive/10">
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside className="hidden md:flex w-64 flex-col border-r bg-card min-h-[calc(100vh-4rem)]">
          <nav className="flex-1 space-y-1 p-4">
            {menuItems.map((item) => {
              const isActive = pathname === item.href
              return (
                <Link key={item.href} href={item.href}>
                  <Button
                    variant={isActive ? "secondary" : "ghost"}
                    className={cn(
                      "w-full justify-start gap-2 transition-all",
                      isActive && "bg-primary text-white hover:bg-primary/90 hover:text-white",
                    )}
                  >
                    {item.icon}
                    {item.label}
                  </Button>
                </Link>
              )
            })}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  )
}
