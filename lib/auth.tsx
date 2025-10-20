"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import { useRouter } from "next/navigation"

export type UserRole = "customer" | "seller" | "warehouse" | "shipper" | "admin"

export interface User {
  id: string
  email: string
  name: string
  role: UserRole
  phone: string
  address?: string
  [key: string]: any
}

interface AuthContextType {
  user: User | null
  login: (email: string, password: string) => Promise<boolean>
  logout: () => void
  isLoading: boolean
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "/api-backend"

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    // Check if user is logged in from localStorage
    const storedUser = localStorage.getItem("user")
    if (storedUser) {
      setUser(JSON.parse(storedUser))
    }
    setIsLoading(false)
  }, [])

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      // Thử backend trước
      const resp = await fetch(`${API_BASE}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      })
      if (resp.ok) {
        const data = await resp.json()
        const { token, user } = data
        localStorage.setItem("token", token)
        setUser(user)
        localStorage.setItem("user", JSON.stringify(user))
        return true
      }
      // Backend trả lỗi (401/403/4xx/5xx) => không fallback để tránh đăng nhập giả
      return false
    } catch (error) {
      // Chỉ fallback khi lỗi mạng (không kết nối được backend)
      console.warn("Backend login unreachable, using static fallback")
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
          ...warehouses.map((u: any) => ({ ...u, role: "warehouse", name: u.manager })),
          ...admins.map((u: any) => ({ ...u, role: "admin" })),
        ]

        const foundUser = allUsers.find((u: any) => u.email === email && u.password === password)
        if (foundUser) {
          const { password: _, ...userWithoutPassword } = foundUser
          setUser(userWithoutPassword)
          localStorage.setItem("user", JSON.stringify(userWithoutPassword))
          return true
        }
        return false
      } catch (e) {
        console.error("Login fallback error:", e)
        return false
      }
    }
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem("user")
    localStorage.removeItem("token")
    router.push("/auth/login")
  }

  const refreshUser = async () => {
    try {
      const storedUser = localStorage.getItem("user")
      if (storedUser) {
        const userData = JSON.parse(storedUser)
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
          ...warehouses.map((u: any) => ({ ...u, role: "warehouse", name: u.manager })),
          ...admins.map((u: any) => ({ ...u, role: "admin" })),
        ]

        const updatedUser = allUsers.find((u: any) => u.id === userData.id)

        if (updatedUser) {
          const { password: _, ...userWithoutPassword } = updatedUser
          setUser(userWithoutPassword)
          localStorage.setItem("user", JSON.stringify(userWithoutPassword))
        }
      }
    } catch (error) {
      console.error("Error refreshing user:", error)
    }
  }

  return <AuthContext.Provider value={{ user, login, logout, isLoading, refreshUser }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
