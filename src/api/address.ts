import request from '../utils/request'

export interface Address {
  id: number
  userId: number
  receiver: string
  phone: string
  province: string
  city: string
  district: string
  detail: string
  isDefault: number
}

export interface CreateAddressData {
  receiver: string
  phone: string
  province: string
  city: string
  district: string
  detail: string
  isDefault?: number
}

export function listAddresses(): Promise<Address[]> {
  return request.get('/consumer/addresses')
}

export function createAddress(data: CreateAddressData): Promise<Address> {
  return request.post('/consumer/addresses', data)
}

export function updateAddress(id: number, data: CreateAddressData): Promise<string> {
  return request.put(`/consumer/addresses/${id}`, data)
}

export function deleteAddress(id: number): Promise<string> {
  return request.delete(`/consumer/addresses/${id}`)
}

export function setDefaultAddress(id: number): Promise<string> {
  return request.put(`/consumer/addresses/${id}/default`)
}