"use server"

import { revalidatePath } from "next/cache"
import { getUsers, createUser, updateUser, deleteUser } from "@/lib/data-manager"
import type { User } from "@/types"

export async function createUserAction(data: Omit<User, "id">) {
  try {
    const users = await getUsers()
    const exists = users.find((u) => u.email === data.email)
    if (exists) {
      return { success: false, error: "Email already exists" }
    }

    const user = await createUser(data)
    revalidatePath("/dashboard/admin/users")
    return { success: true, data: user }
  } catch (error) {
    return { success: false, error: "Failed to create user" }
  }
}

export async function updateUserAction(id: string, updates: Partial<User>) {
  try {
    const user = await updateUser(id, updates)
    if (!user) {
      return { success: false, error: "User not found" }
    }
    revalidatePath("/dashboard")
    return { success: true, data: user }
  } catch (error) {
    return { success: false, error: "Failed to update user" }
  }
}

export async function deleteUserAction(id: string) {
  try {
    const success = await deleteUser(id)
    if (!success) {
      return { success: false, error: "User not found" }
    }
    revalidatePath("/dashboard/admin/users")
    return { success: true }
  } catch (error) {
    return { success: false, error: "Failed to delete user" }
  }
}
