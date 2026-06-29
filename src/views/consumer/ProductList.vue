<script setup lang="ts">import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { listProducts, type Product } from '../../api/product';
import { useUser } from '../../composables/useUser';
import { useCart } from '../../composables/useCart';
const router = useRouter();
const { isLoggedIn, role, logout } = useUser();
const { addItem } = useCart();
const products = ref<Product[]>([]);
const total = ref(0);
const page = ref(1);
const size = ref(10);
const loading = ref(false);
const selectedOrigin = ref('');
const origins = ['', '山东', '河南', '河北', '四川', '云南', '浙江', '江苏', '广东'];
const fetchProducts = async () => {
 loading.value = true;
 try {
 const result = await listProducts(page.value, size.value, selectedOrigin.value || undefined);
 products.value = result.records;
 total.value = result.total;
 }
 catch (error) {
 console.error(error);
 }
 finally {
 loading.value = false;
 }
};
onMounted(() => {
 fetchProducts();
});
const handleOriginChange = () => {
 page.value = 1;
 fetchProducts();
};
const handleViewDetail = (id: number) => {
 router.push(`/product/${id}`);
};
const handleAddToCart = (product: Product) => {
 if (!isLoggedIn.value) {
 router.push('/login');
 return;
 }
 if (role.value !== 'CONSUMER') {
 alert('只有消费者可以购买商品');
 return;
 }
 addItem({
 productId: product.id,
 productName: product.name,
 price: product.price,
 mainImage: product.mainImage
 });
};
const handleLogout = () => {
 logout();
 router.push('/login');
};
const goToCart = () => {
 router.push('/cart');
};
const goToOrders = () => {
 router.push('/consumer/orders');
};
</script>

<template>
  <div class="consumer-container">
    <div class="header">
      <div class="logo" @click="router.push('/')">农产品直销系统</div>
      <div class="nav">
        <el-button @click="router.push('/')">首页</el-button>
        <el-button @click="goToCart">购物车</el-button>
        <el-button @click="goToOrders">我的订单</el-button>
      </div>
      <div class="user">
        <template v-if="isLoggedIn">
          <el-dropdown>
            <span class="el-dropdown-link">
              {{ role === 'FARMER' ? '农户中心' : '用户中心' }}
              <el-icon class="el-icon--right"><ArrowDown /></el-icon>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item v-if="role === 'FARMER'" @click="router.push('/farmer/products')">农户管理</el-dropdown-item>
                <el-dropdown-item @click="goToOrders">我的订单</el-dropdown-item>
                <el-dropdown-item divided @click="handleLogout">退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </template>
        <el-button v-else type="primary" @click="router.push('/login')">登录/注册</el-button>
      </div>
    </div>
    
    <div class="content">
      <div class="filters">
        <el-select v-model="selectedOrigin" placeholder="选择产地" @change="handleOriginChange">
          <el-option v-for="o in origins" :key="o" :label="o || '全部'" :value="o" />
        </el-select>
      </div>
      
      <div class="product-grid">
        <el-card
          v-for="product in products"
          :key="product.id"
          class="product-card"
          :loading="loading"
        >
          <div class="product-image" @click="handleViewDetail(product.id)">
            <img :src="product.mainImage || 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=fresh%20organic%20vegetables%20farm%20produce&image_size=square'" alt="商品图片" />
          </div>
          <div class="product-info">
            <h3 @click="handleViewDetail(product.id)">{{ product.name }}</h3>
            <p class="origin">{{ product.origin }}</p>
            <p class="price">¥{{ product.price }}</p>
            <p class="stock">库存：{{ product.quantity }}</p>
          </div>
          <el-button type="primary" @click="handleAddToCart(product)" :disabled="product.quantity <= 0">
            {{ product.quantity <= 0 ? '已售罄' : '加入购物车' }}
          </el-button>
        </el-card>
      </div>
      
      <el-pagination
        v-model:current-page="page"
        v-model:page-size="size"
        :total="total"
        style="text-align: center; margin-top: 30px"
      />
    </div>
  </div>
</template>

<style scoped>
.consumer-container {
  min-height: 100vh;
  background: #f5f5f5;
}

.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 15px 30px;
  background: white;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.header .logo {
  font-size: 24px;
  font-weight: bold;
  color: #667eea;
  cursor: pointer;
}

.header .nav {
  display: flex;
  gap: 20px;
}

.header .user {
  display: flex;
  align-items: center;
}

.content {
  padding: 30px;
}

.filters {
  margin-bottom: 20px;
}

.product-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 20px;
}

.product-card {
  cursor: pointer;
  transition: transform 0.2s;
}

.product-card:hover {
  transform: translateY(-5px);
}

.product-image {
  height: 200px;
  overflow: hidden;
  margin-bottom: 15px;
}

.product-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.product-info h3 {
  margin: 0 0 10px;
  font-size: 16px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.product-info .origin {
  margin: 0 0 10px;
  color: #999;
  font-size: 14px;
}

.product-info .price {
  margin: 0 0 5px;
  font-size: 20px;
  font-weight: bold;
  color: #e74c3c;
}

.product-info .stock {
  margin: 0;
  color: #999;
  font-size: 14px;
}

.product-card :deep(.el-button) {
  width: 100%;
  margin-top: 15px;
}
</style>