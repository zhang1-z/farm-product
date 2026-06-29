<script setup lang="ts">import { useRouter } from 'vue-router';
import { useCart } from '../../composables/useCart';
import { useUser } from '../../composables/useUser';
import { ElMessage, ElMessageBox } from 'element-plus';
const router = useRouter();
const { isLoggedIn } = useUser();
const { cartItems, totalPrice, updateQuantity, removeItem, clearCart } = useCart();
if (!isLoggedIn.value) {
 router.push('/login');
}
const handleRemove = (productId: number) => {
 ElMessageBox.confirm('确定要删除这个商品吗？', '提示', {
 confirmButtonText: '确定',
 cancelButtonText: '取消'
 }).then(() => {
 removeItem(productId);
 ElMessage.success('删除成功');
 });
};
const handleClear = () => {
 ElMessageBox.confirm('确定要清空购物车吗？', '提示', {
 confirmButtonText: '确定',
 cancelButtonText: '取消',
 type: 'warning'
 }).then(() => {
 clearCart();
 ElMessage.success('已清空');
 });
};
const handleCheckout = () => {
 if (cartItems.value.length === 0) {
 ElMessage.error('购物车是空的');
 return;
 }
 router.push('/checkout');
};
</script>

<template>
  <div class="consumer-container">
    <div class="header">
      <div class="logo" @click="router.push('/')">农产品直销系统</div>
      <div class="nav">
        <el-button @click="router.push('/')">首页</el-button>
        <el-button type="primary" @click="router.push('/cart')">购物车</el-button>
        <el-button @click="router.push('/consumer/orders')">我的订单</el-button>
      </div>
      <div class="user">
        <template v-if="isLoggedIn">
          <el-dropdown>
            <span class="el-dropdown-link">
              用户中心
              <el-icon class="el-icon--right"><ArrowDown /></el-icon>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click="router.push('/consumer/orders')">我的订单</el-dropdown-item>
                <el-dropdown-item divided @click="router.push('/login')">退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </template>
        <el-button v-else type="primary" @click="router.push('/login')">登录/注册</el-button>
      </div>
    </div>
    
    <div class="content">
      <div class="cart-header">
        <h1>购物车</h1>
        <el-button v-if="cartItems.length > 0" type="danger" @click="handleClear">清空购物车</el-button>
      </div>
      
      <el-table v-if="cartItems.length > 0" :data="cartItems" border>
        <el-table-column label="商品图片" width="120">
          <template #default="{ row }">
            <img :src="row.mainImage || 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=fresh%20organic%20vegetables%20farm%20produce&image_size=square'" alt="商品图片" style="width: 80px; height: 80px; object-fit: cover" />
          </template>
        </el-table-column>
        <el-table-column prop="productName" label="商品名称" />
        <el-table-column prop="price" label="单价" />
        <el-table-column label="数量">
          <template #default="{ row }">
            <el-input-number v-model="row.quantity" :min="1" @change="updateQuantity(row.productId, row.quantity)" />
          </template>
        </el-table-column>
        <el-table-column label="小计">
          <template #default="{ row }">
            ¥{{ (row.price * row.quantity).toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column label="操作">
          <template #default="{ row }">
            <el-button type="danger" size="small" @click="handleRemove(row.productId)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      
      <el-empty v-else description="购物车是空的">
        <template #image>
          <el-icon :size="60"><ShoppingCart /></el-icon>
        </template>
        <el-button type="primary" @click="router.push('/')">去购物</el-button>
      </el-empty>
      
      <div v-if="cartItems.length > 0" class="cart-footer">
        <div class="total">
          共 {{ cartItems.reduce((sum, item) => sum + item.quantity, 0) }} 件商品，合计：
          <span class="total-price">¥{{ totalPrice.toFixed(2) }}</span>
        </div>
        <el-button type="primary" size="large" @click="handleCheckout">去结算</el-button>
      </div>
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

.cart-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
}

.cart-header h1 {
  margin: 0;
}

.cart-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 20px;
  padding: 20px;
  background: white;
  border-radius: 8px;
}

.cart-footer .total {
  font-size: 18px;
}

.cart-footer .total-price {
  font-size: 24px;
  font-weight: bold;
  color: #e74c3c;
  margin-left: 10px;
}
</style>