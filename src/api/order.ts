import request from '../utils/request'

export interface OrderItem {
  id: number
  orderId: number
  productId: number
  productName: string
  price: number
  quantity: number
}

export interface OrderMain {
  id: number
  orderNo: string
  userId: number
  farmerId: number
  addressSnapshot: string
  totalAmount: number
  status: string
  trackingNumber: string
  createdAt: string
  items?: OrderItem[]
}

export interface OrderListResult {
  records: OrderMain[]
  total: number
  size: number
  current: number
}

export interface CreateOrderData {
  addressId: number
  items: { productId: number; quantity: number }[]
}

export interface ShipOrderData {
  trackingNumber: string
}

export function listConsumerOrders(page = 1, size = 10): Promise<OrderListResult> {
  return request.get('/consumer/orders', {
    params: { page, size }
  })
}

export function getConsumerOrder(id: number): Promise<OrderMain> {
  return request.get(`/consumer/orders/${id}`)
}

export function createOrder(data: CreateOrderData): Promise<OrderMain> {
  return request.post('/consumer/orders', data)
}

export function cancelOrder(id: number): Promise<string> {
  return request.put(`/consumer/orders/${id}/cancel`)
}

export function completeOrder(id: number): Promise<string> {
  return request.put(`/consumer/orders/${id}/complete`)
}

export function listFarmerOrders(page = 1, size = 10): Promise<OrderListResult> {
  return request.get('/farmer/orders', {
    params: { page, size }
  })
}

export function shipOrder(id: number, data: ShipOrderData): Promise<string> {
  return request.put(`/farmer/orders/${id}/ship`, data)
}