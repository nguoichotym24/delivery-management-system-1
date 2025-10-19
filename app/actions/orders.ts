"use server"

import { revalidatePath } from "next/cache"
import { getOrderById, createOrder, updateOrder, deleteOrder } from "@/lib/data-manager"
import type { Order, OrderStatus } from "@/types"

export async function createOrderAction(data: Omit<Order, "id">) {
  try {
    const order = await createOrder(data)
    revalidatePath("/dashboard/seller")
    return { success: true, data: order }
  } catch (error) {
    return { success: false, error: "Failed to create order" }
  }
}

export async function updateOrderAction(id: string, updates: Partial<Order>) {
  try {
    const order = await updateOrder(id, updates)
    if (!order) {
      return { success: false, error: "Order not found" }
    }
    revalidatePath("/dashboard")
    return { success: true, data: order }
  } catch (error) {
    return { success: false, error: "Failed to update order" }
  }
}

export async function updateOrderStatusAction(id: string, status: OrderStatus, note?: string, updatedBy?: string) {
  try {
    const order = await getOrderById(id)
    if (!order) {
      return { success: false, error: "Order not found" }
    }

    const statusHistory = [
      ...order.statusHistory,
      {
        status,
        timestamp: new Date().toISOString(),
        note,
        updatedBy: updatedBy || "System",
      },
    ]

    const updated = await updateOrder(id, {
      status,
      statusHistory,
      updatedAt: new Date().toISOString(),
    })

    revalidatePath("/dashboard")
    return { success: true, data: updated }
  } catch (error) {
    return { success: false, error: "Failed to update order status" }
  }
}

export async function deleteOrderAction(id: string) {
  try {
    const success = await deleteOrder(id)
    if (!success) {
      return { success: false, error: "Order not found" }
    }
    revalidatePath("/dashboard")
    return { success: true }
  } catch (error) {
    return { success: false, error: "Failed to delete order" }
  }
}

export async function assignShipperAction(orderId: string, shipperId: string, shipperName: string) {
  try {
    const order = await updateOrder(orderId, {
      shipperId,
      shipperName,
      status: "assigned_shipper",
      updatedAt: new Date().toISOString(),
    })

    if (!order) {
      return { success: false, error: "Order not found" }
    }

    revalidatePath("/dashboard/warehouse")
    return { success: true, data: order }
  } catch (error) {
    return { success: false, error: "Failed to assign shipper" }
  }
}
