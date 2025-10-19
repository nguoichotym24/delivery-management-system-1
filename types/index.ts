// Type definitions for the application

export type UserRole = "customer" | "seller" | "warehouse" | "shipper" | "admin"

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "warehouse_received"
  | "assigned_shipper"
  | "in_transit"
  | "delivered"
  | "cancelled"
  | "returned"

export interface User {
  id: string
  email: string
  password: string
  name: string
  role: UserRole
  phone?: string
  address?: string
  avatar?: string
  createdAt: string
}

export interface Order {
  id: string
  trackingNumber: string
  customerId: string
  customerName: string
  customerPhone: string
  customerAddress: string
  sellerId: string
  sellerName: string
  shipperId?: string
  shipperName?: string
  status: OrderStatus
  items: OrderItem[]
  totalAmount: number
  shippingFee: number
  notes?: string
  proofImages?: string[]
  proofVideos?: string[]
  statusHistory: StatusHistory[]
  createdAt: string
  updatedAt: string
}

export interface OrderItem {
  id: string
  name: string
  quantity: number
  price: number
  image?: string
}

export interface StatusHistory {
  status: OrderStatus
  timestamp: string
  note?: string
  updatedBy: string
}
