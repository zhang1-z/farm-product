import request from '../utils/request'

export interface Product {
  id: number
  farmerId: number
  name: string
  price: number
  origin: string
  mainImage: string
  certification: string
  quantity: number
  lockedQty: number
  status: string
  createdAt: string
  farmerName?: string
}

export interface ProductCreateData {
  name: string
  price: number
  origin: string
  mainImage?: string
  certification?: string
  quantity: number
}

export interface ProductUpdateStockData {
  quantity: number
}

export interface ProductUpdateStatusData {
  status: 'ON_SALE' | 'OFF_SHELF'
}

export interface ProductListResult {
  records: Product[]
  total: number
  size: number
  current: number
}

export function listProducts(page = 1, size = 10, origin?: string): Promise<ProductListResult> {
  return request.get('/products', {
    params: { page, size, origin }
  })
}

export function getProduct(id: number): Promise<Product> {
  return request.get(`/products/${id}`)
}

export function createProduct(data: ProductCreateData): Promise<Product> {
  return request.post('/farmer/products', data)
}

export function updateStock(id: number, data: ProductUpdateStockData): Promise<string> {
  return request.put(`/farmer/products/${id}/stock`, data)
}

export function updateStatus(id: number, data: ProductUpdateStatusData): Promise<string> {
  return request.put(`/farmer/products/${id}/status`, data)
}

export function listMyProducts(page = 1, size = 10): Promise<ProductListResult> {
  return request.get('/farmer/products', {
    params: { page, size }
  })
}