import request from '../utils/request'

export interface FarmerCert {
  id: number
  userId: number
  realName: string
  idCard: string
  landProof: string
  status: string
  createdAt: string
}

export interface ApplyCertData {
  realName: string
  idCard: string
  landProof?: string
}

export function applyCert(data: ApplyCertData): Promise<FarmerCert> {
  return request.post('/farmer/cert/apply', data)
}

export function getCert(): Promise<FarmerCert> {
  return request.get('/farmer/cert')
}