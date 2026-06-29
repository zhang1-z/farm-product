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

export interface CertListResult {
  records: FarmerCert[]
  total: number
  size: number
  current: number
}

export interface UpdateCertStatusData {
  status: 'APPROVED' | 'REJECTED'
}

export function listFarmerCerts(page = 1, size = 10, status?: string): Promise<CertListResult> {
  return request.get('/admin/certs', {
    params: { page, size, status }
  })
}

export function updateCertStatus(id: number, data: UpdateCertStatusData): Promise<string> {
  return request.put(`/admin/certs/${id}/status`, data)
}