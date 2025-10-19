export type UserRole = 'customer' | 'seller' | 'warehouse' | 'shipper' | 'admin'
export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'warehouse_received'
  | 'assigned_shipper'
  | 'in_transit'
  | 'delivered'
  | 'cancelled'
  | 'returned'

export interface JwtUser {
  id: number
  uuid: string
  role: UserRole
  name: string
  email: string
  warehouseId?: number | null
}

