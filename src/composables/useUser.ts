import { ref, computed } from 'vue'
import type { LoginResult } from '../api/auth'

const userId = ref<number | null>(null)
const role = ref<string>('')
const token = ref<string>('')

export function useUser() {
  const isLoggedIn = computed(() => !!token.value)
  const isFarmer = computed(() => role.value === 'FARMER')
  const isConsumer = computed(() => role.value === 'CONSUMER')

  const login = (data: LoginResult) => {
    token.value = data.token
    userId.value = data.userId
    role.value = data.role
    localStorage.setItem('token', data.token)
    localStorage.setItem('userId', data.userId.toString())
    localStorage.setItem('role', data.role)
  }

  const logout = () => {
    token.value = ''
    userId.value = null
    role.value = ''
    localStorage.removeItem('token')
    localStorage.removeItem('userId')
    localStorage.removeItem('role')
  }

  const loadUser = () => {
    const savedToken = localStorage.getItem('token')
    const savedUserId = localStorage.getItem('userId')
    const savedRole = localStorage.getItem('role')
    if (savedToken && savedUserId && savedRole) {
      token.value = savedToken
      userId.value = parseInt(savedUserId)
      role.value = savedRole
    }
  }

  return {
    userId,
    role,
    token,
    isLoggedIn,
    isFarmer,
    isConsumer,
    login,
    logout,
    loadUser
  }
}