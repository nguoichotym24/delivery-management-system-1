// Data management utilities for CRUD operations
import type { Order, User } from "@/types"

// Helper to read data from public JSON files
async function readData<T>(filename: string): Promise<T[]> {
  try {
    const response = await fetch(`/${filename}`, { cache: "no-store" })
    if (!response.ok) throw new Error(`Failed to fetch ${filename}`)
    return await response.json()
  } catch (error) {
    console.error(`Error reading ${filename}:`, error)
    return []
  }
}

// Helper to write data (simulated - in production, use a real database)
async function writeData<T>(filename: string, data: T[]): Promise<void> {
  // In a real app, this would make an API call to save data
  // For now, we'll store in localStorage as a simulation
  if (typeof window !== "undefined") {
    localStorage.setItem(filename, JSON.stringify(data))
  }
}

// Get data with localStorage fallback
async function getData<T>(filename: string): Promise<T[]> {
  if (typeof window !== "undefined") {
    const cached = localStorage.getItem(filename)
    if (cached) {
      return JSON.parse(cached)
    }
  }
  return await readData<T>(filename)
}

// Orders CRUD
export async function getOrders(): Promise<Order[]> {
  return await getData<Order>("orders.json")
}

export async function getOrderById(id: string): Promise<Order | null> {
  const orders = await getOrders()
  return orders.find((o) => o.id === id) || null
}

export async function createOrder(order: Omit<Order, "id">): Promise<Order> {
  const orders = await getOrders()
  const newOrder: Order = {
    ...order,
    id: `ORD${Date.now()}`,
  }
  orders.push(newOrder)
  await writeData("orders.json", orders)
  return newOrder
}

export async function updateOrder(id: string, updates: Partial<Order>): Promise<Order | null> {
  const orders = await getOrders()
  const index = orders.findIndex((o) => o.id === id)
  if (index === -1) return null

  orders[index] = { ...orders[index], ...updates }
  await writeData("orders.json", orders)
  return orders[index]
}

export async function deleteOrder(id: string): Promise<boolean> {
  const orders = await getOrders()
  const filtered = orders.filter((o) => o.id !== id)
  if (filtered.length === orders.length) return false

  await writeData("orders.json", filtered)
  return true
}

export async function getUsers(): Promise<User[]> {
  const [customers, sellers, shippers, warehouses, admins] = await Promise.all([
    getData<any>("customers.json"),
    getData<any>("sellers.json"),
    getData<any>("shippers.json"),
    getData<any>("warehouses.json"),
    getData<any>("admin.json"),
  ])

  return [
    ...customers.map((u: any) => ({ ...u, role: "customer" })),
    ...sellers.map((u: any) => ({ ...u, role: "seller" })),
    ...shippers.map((u: any) => ({ ...u, role: "shipper" })),
    ...warehouses.map((u: any) => ({ ...u, role: "warehouse", name: u.manager })),
    ...admins.map((u: any) => ({ ...u, role: "admin" })),
  ]
}

export async function getUserById(id: string): Promise<User | null> {
  const users = await getUsers()
  return users.find((u) => u.id === id) || null
}

export async function createUser(user: Omit<User, "id">): Promise<User> {
  const newUser: User = {
    ...user,
    id: `USER${Date.now()}`,
  }

  const role = user.role || "customer"
  const filename = `${role}s.json`

  const data = await getData<any>(filename)
  data.push(newUser)
  await writeData(filename, data)

  return newUser
}

export async function updateUser(id: string, updates: Partial<User>): Promise<User | null> {
  const users = await getUsers()
  const userIndex = users.findIndex((u) => u.id === id)
  if (userIndex === -1) return null

  const updatedUser = { ...users[userIndex], ...updates }
  const role = updatedUser.role || "customer"
  const filename = `${role}s.json`

  const data = await getData<any>(filename)
  const index = data.findIndex((u: any) => u.id === id)
  if (index !== -1) {
    data[index] = updatedUser
    await writeData(filename, data)
  }

  return updatedUser
}

export async function deleteUser(id: string): Promise<boolean> {
  const users = await getUsers()
  const user = users.find((u) => u.id === id)
  if (!user) return false

  const role = user.role || "customer"
  const filename = `${role}s.json`

  const data = await getData<any>(filename)
  const filtered = data.filter((u: any) => u.id !== id)
  if (filtered.length === data.length) return false

  await writeData(filename, filtered)
  return true
}
