import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { User } from '@/types'
import { getCurrentUser } from '@/mock/data'

export const useUserStore = defineStore('user', () => {
  // State
  const user = ref<User | null>(getCurrentUser())
  
  // Getters
  const isLoggedIn = computed(() => !!user.value)
  const isAdmin = computed(() => user.value?.role === 'admin')
  const permissions = computed(() => user.value?.permissions || [])
  
  // Actions
  const setUser = (userData: User | null) => {
    user.value = userData
  }
  
  const hasPermission = (permission: string) => {
    if (!user.value) return false
    if (user.value.permissions.includes('*')) return true
    return user.value.permissions.includes(permission)
  }
  
  const logout = () => {
    user.value = null
  }
  
  return {
    user,
    isLoggedIn,
    isAdmin,
    permissions,
    setUser,
    hasPermission,
    logout
  }
})
