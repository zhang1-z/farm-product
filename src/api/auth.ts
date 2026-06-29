import request from '../utils/request'

export interface LoginData {
  phone: string
  password: string
}

export interface RegisterData {
  phone: string
  password: string
  role: 'FARMER' | 'CONSUMER'
}

export interface LoginResult {
  token: string
  userId: number
  role: string
}

export function login(data: LoginData): Promise<LoginResult> {
  return request.post('/auth/login', data)
}

export function register(data: RegisterData): Promise<LoginResult> {
  return request.post('/auth/register', data)
}