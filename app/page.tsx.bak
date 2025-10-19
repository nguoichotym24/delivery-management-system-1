"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export default function HomePage() {
  const { user, isLoading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!isLoading && user) {
      router.push(`/dashboard/${user.role}`)
    }
  }, [user, isLoading, router])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-chart-1 mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Đang tải...</p>
        </div>
      </div>
    )
  }

  if (user) {
    return null
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      {/* Navigation */}
      <nav className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-chart-1 flex items-center justify-center">
              <span className="text-white font-bold text-sm">DH</span>
            </div>
            <span className="font-bold text-lg">DeliveryHub</span>
          </div>
          <div className="flex gap-4">
            <Link href="/auth/login">
              <Button variant="ghost">Đăng nhập</Button>
            </Link>
            <Link href="/auth/signup">
              <Button>Đăng ký</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <h1 className="text-5xl font-bold tracking-tight mb-6">
          Nền tảng quản lý giao hàng <span className="text-chart-1">toàn diện</span>
        </h1>
        <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
          Kết nối người bán, shipper, và khách hàng trong một hệ thống thống nhất. Quản lý đơn hàng, theo dõi giao hàng,
          và tối ưu hóa doanh thu một cách dễ dàng.
        </p>
        <div className="flex gap-4 justify-center">
          <Link href="/auth/signup">
            <Button size="lg" className="px-8">
              Bắt đầu miễn phí
            </Button>
          </Link>
          <Button size="lg" variant="outline" className="px-8 bg-transparent">
            Xem demo
          </Button>
        </div>
      </section>

      {/* Features Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <h2 className="text-3xl font-bold text-center mb-12">Tính năng chính</h2>
        <div className="grid md:grid-cols-3 gap-8">
          <div className="p-6 rounded-lg border bg-card hover:shadow-lg transition-shadow">
            <div className="w-12 h-12 rounded-lg bg-chart-1/10 flex items-center justify-center mb-4">
              <span className="text-2xl">📦</span>
            </div>
            <h3 className="font-bold mb-2">Quản lý đơn hàng</h3>
            <p className="text-muted-foreground">
              Tạo, theo dõi và quản lý tất cả đơn hàng từ một bảng điều khiển tập trung
            </p>
          </div>

          <div className="p-6 rounded-lg border bg-card hover:shadow-lg transition-shadow">
            <div className="w-12 h-12 rounded-lg bg-chart-2/10 flex items-center justify-center mb-4">
              <span className="text-2xl">🗺️</span>
            </div>
            <h3 className="font-bold mb-2">Theo dõi thời gian thực</h3>
            <p className="text-muted-foreground">
              Xem vị trí giao hàng trực tiếp trên bản đồ và cập nhật trạng thái tức thì
            </p>
          </div>

          <div className="p-6 rounded-lg border bg-card hover:shadow-lg transition-shadow">
            <div className="w-12 h-12 rounded-lg bg-chart-3/10 flex items-center justify-center mb-4">
              <span className="text-2xl">💰</span>
            </div>
            <h3 className="font-bold mb-2">Quản lý doanh thu</h3>
            <p className="text-muted-foreground">Theo dõi doanh thu, hoa hồng và lợi nhuận với báo cáo chi tiết</p>
          </div>

          <div className="p-6 rounded-lg border bg-card hover:shadow-lg transition-shadow">
            <div className="w-12 h-12 rounded-lg bg-chart-4/10 flex items-center justify-center mb-4">
              <span className="text-2xl">👥</span>
            </div>
            <h3 className="font-bold mb-2">Quản lý người dùng</h3>
            <p className="text-muted-foreground">
              Tạo và quản lý tài khoản cho khách hàng, người bán, shipper và admin
            </p>
          </div>

          <div className="p-6 rounded-lg border bg-card hover:shadow-lg transition-shadow">
            <div className="w-12 h-12 rounded-lg bg-chart-1/10 flex items-center justify-center mb-4">
              <span className="text-2xl">⚙️</span>
            </div>
            <h3 className="font-bold mb-2">Cấu hình linh hoạt</h3>
            <p className="text-muted-foreground">Tùy chỉnh phí vận chuyển, hoa hồng, kho vận chuyển và nhiều hơn nữa</p>
          </div>

          <div className="p-6 rounded-lg border bg-card hover:shadow-lg transition-shadow">
            <div className="w-12 h-12 rounded-lg bg-chart-2/10 flex items-center justify-center mb-4">
              <span className="text-2xl">🔍</span>
            </div>
            <h3 className="font-bold mb-2">Tìm kiếm nâng cao</h3>
            <p className="text-muted-foreground">Lọc và tìm kiếm đơn hàng theo nhiều tiêu chí khác nhau</p>
          </div>
        </div>
      </section>

      {/* User Roles Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 bg-muted/50 rounded-lg">
        <h2 className="text-3xl font-bold text-center mb-12">Dành cho ai?</h2>
        <div className="grid md:grid-cols-4 gap-6">
          <div className="p-6 rounded-lg bg-background border">
            <h3 className="font-bold mb-3">Khách hàng</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>✓ Theo dõi đơn hàng</li>
              <li>✓ Xem lịch sử giao hàng</li>
              <li>✓ Nhận thông báo cập nhật</li>
            </ul>
          </div>

          <div className="p-6 rounded-lg bg-background border">
            <h3 className="font-bold mb-3">Người bán</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>✓ Tạo đơn hàng</li>
              <li>✓ Quản lý sản phẩm</li>
              <li>✓ Xem báo cáo doanh thu</li>
            </ul>
          </div>

          <div className="p-6 rounded-lg bg-background border">
            <h3 className="font-bold mb-3">Shipper</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>✓ Nhận đơn hàng</li>
              <li>✓ Cập nhật trạng thái</li>
              <li>✓ Theo dõi thu nhập</li>
            </ul>
          </div>

          <div className="p-6 rounded-lg bg-background border">
            <h3 className="font-bold mb-3">Admin</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>✓ Quản lý toàn bộ hệ thống</li>
              <li>✓ Cấu hình thiết lập</li>
              <li>✓ Xem báo cáo tổng hợp</li>
            </ul>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <h2 className="text-3xl font-bold mb-6">Sẵn sàng bắt đầu?</h2>
        <p className="text-lg text-muted-foreground mb-8">
          Tham gia hàng nghìn người dùng đang sử dụng DeliveryHub để quản lý giao hàng
        </p>
        <Link href="/auth/signup">
          <Button size="lg" className="px-8">
            Đăng ký ngay
          </Button>
        </Link>
      </section>

      {/* Footer */}
      <footer className="border-t bg-muted/50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-sm text-muted-foreground">
          <p>&copy; 2025 DeliveryHub. Tất cả quyền được bảo lưu.</p>
        </div>
      </footer>
    </div>
  )
}
