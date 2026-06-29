import { ref, computed, watch } from 'vue'

export interface CartItem {
  productId: number
  productName: string
  price: number
  quantity: number
  mainImage: string
}

const cartItems = ref<CartItem[]>([])

const loadCart = () => {
  const saved = localStorage.getItem('cart')
  if (saved) {
    try {
      cartItems.value = JSON.parse(saved)
    } catch {
      cartItems.value = []
    }
  }
}

loadCart()

watch(
  cartItems,
  (items) => {
    localStorage.setItem('cart', JSON.stringify(items))
  },
  { deep: true }
)

export function useCart() {
  const totalItems = computed(() =>
    cartItems.value.reduce((sum, item) => sum + item.quantity, 0)
  )

  const totalPrice = computed(() =>
    cartItems.value.reduce((sum, item) => sum + item.price * item.quantity, 0)
  )

  const addItem = (item: Omit<CartItem, 'quantity'>) => {
    const existing = cartItems.value.find((i) => i.productId === item.productId)
    if (existing) {
      existing.quantity++
    } else {
      cartItems.value.push({ ...item, quantity: 1 })
    }
  }

  const removeItem = (productId: number) => {
    const index = cartItems.value.findIndex((i) => i.productId === productId)
    if (index > -1) {
      cartItems.value.splice(index, 1)
    }
  }

  const updateQuantity = (productId: number, quantity: number) => {
    const item = cartItems.value.find((i) => i.productId === productId)
    if (item) {
      if (quantity <= 0) {
        removeItem(productId)
      } else {
        item.quantity = quantity
      }
    }
  }

  const clearCart = () => {
    cartItems.value = []
  }

  const getItemQuantity = (productId: number) => {
    const item = cartItems.value.find((i) => i.productId === productId)
    return item?.quantity || 0
  }

  return {
    cartItems,
    totalItems,
    totalPrice,
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
    getItemQuantity
  }
}