<script setup lang="ts">import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { getProduct, type Product } from '../../api/product';
import { useUser } from '../../composables/useUser';
import { useCart } from '../../composables/useCart';
import { ElMessage } from 'element-plus';
const route = useRoute();
const router = useRouter();
const { isLoggedIn, role } = useUser();
const { addItem } = useCart();
const product = ref<Product | null>(null);
const loading = ref(false);
const quantity = ref(1);
const fetchProduct = async () => {
 loading.value = true;
 try {
 product.value = await getProduct(Number(route.params.id));
 }
 catch (error) {
 console.error(error);
 }
 finally {
 loading.value = false;
 }
};
onMounted(() => {
 fetchProduct();
});
const handleAddToCart = () => {
 if (!isLoggedIn.value) {
 router.push('/login');
 return;
 }
 if (role.value !== 'CONSUMER') {
 ElMessage.error('只有消费者可以购买商品');
 return;
 }
 if (!product.value)
 return;
 for (let i = 0; i < quantity.value; i++) {
 addItem({
 productId: product.value.id,
 productName: product.value.name,
 price: product.value.price,
 mainImage: product.value.mainImage
 });
 }
 ElMessage.success('已加入购物车');
};
const handleBuyNow = () => {
 handleAddToCart();
 router.push('/checkout');
};
</script>

<template>
  <div class="consumer-container" v-if="product">
    <div class="header">
      <div class="logo" @click="router.push('/')">农产品直销系统</div>
      <div class="nav">
        <el-button @click="router.push('/')">首页</el-button>
        <el-button @click="router.push('/cart')">购物车</el-button>
        <el-button @click="router.push('/consumer/orders')">我的订单</el-button>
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
                <el-dropdown-item @click="router.push('/consumer/orders')">我的订单</el-dropdown-item>
                <el-dropdown-item divided @click="router.push('/login')">退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </template>
        <el-button v-else type="primary" @click="router.push('/login')">登录/注册</el-button>
      </div>
    </div>
    
    <div class="content" :loading="loading">
      <el-card>
        <div class="product-detail">
          <div class="product-image">
            <img :src="product.mainImage || 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=fresh%20organic%20vegetables%20farm%20produce&image_size=square'" alt="商品图片" />
          </div>
          <div class="product-info">
            <h1>{{ product.name }}</h1>
            <p class="origin">产地：{{ product.origin }}</p>
            <p class="farmer">农户：{{ product.farmerName || '未知' }}</p>
            <p class="price">¥{{ product.price }}</p>
            <p class="stock">库存：{{ product.quantity }}件</p>
            <p class="certification" v-if="product.certification">认证：{{ product.certification }}</p>
            
            <div class="quantity-select">
              <span>购买数量：</span>
              <el-input-number v-model="quantity" :min="1" :max="product.quantity" />
            </div>
            
            <div class="actions">
              <el-button type="primary" size="large" @click="handleAddToCart" :disabled="product.quantity <= 0">加入购物车</el-button>
              <el-button type="success" size="large" @click="handleBuyNow" :disabled="product.quantity <= 0">立即购买</el-button>
            </div>
          </div>
        </div>
      </el-card>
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

.product-detail {
  display: flex;
  gap: 50px;
}

.product-image {
  width: 400px;
  height: 400px;
  overflow: hidden;
  border-radius: 8px;
}

.product-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.product-info {
  flex: 1;
}

.product-info h1 {
  margin: 0 0 20px;
  font-size: 28px;
}

.product-info .origin,
.product-info .farmer,
.product-info .certification {
  margin: 0 0 10px;
  color: #666;
}

.product-info .price {
  margin: 0 0 20px;
  font-size: 36px;
  font-weight: bold;
  color: #e74c3c;
}

.product-info .stock {
  margin: 0 0 30px;
  color: #666;
}

.quantity-select {
  display: flex;
  align-items: center;
  margin-bottom: 30px;
  gap: 10px;
}

.actions {
  display: flex;
  gap: 20px;
}
</style>