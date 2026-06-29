import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/Login.vue')
  },
  {
    path: '/',
    name: 'ProductList',
    component: () => import('../views/consumer/ProductList.vue')
  },
  {
    path: '/product/:id',
    name: 'ProductDetail',
    component: () => import('../views/consumer/ProductDetail.vue')
  },
  {
    path: '/cart',
    name: 'Cart',
    component: () => import('../views/consumer/Cart.vue')
  },
  {
    path: '/checkout',
    name: 'Checkout',
    component: () => import('../views/consumer/Checkout.vue')
  },
  {
    path: '/consumer/orders',
    name: 'ConsumerOrders',
    component: () => import('../views/consumer/MyOrders.vue')
  },
  {
    path: '/farmer/products',
    name: 'FarmerProducts',
    component: () => import('../views/farmer/ProductManagement.vue')
  },
  {
    path: '/farmer/orders',
    name: 'FarmerOrders',
    component: () => import('../views/farmer/OrderList.vue')
  },
  {
    path: '/farmer/cert',
    name: 'FarmerCert',
    component: () => import('../views/farmer/Certification.vue')
  },
  {
    path: '/admin/cert-review',
    name: 'AdminCertReview',
    component: () => import('../views/admin/CertReview.vue')
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, _from, next) => {
  const token = localStorage.getItem('token')
  const role = localStorage.getItem('role')

  const publicPaths = ['/login', '/admin/cert-review']

  if (publicPaths.includes(to.path)) {
    next()
    return
  }

  if (!token) {
    next('/login')
    return
  }

  if (to.path.startsWith('/farmer') && role !== 'FARMER') {
    next('/')
    return
  }

  next()
})

export default router