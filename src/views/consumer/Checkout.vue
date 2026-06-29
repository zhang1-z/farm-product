<script setup lang="ts">import { ref, onMounted, computed } from 'vue';
import { useRouter } from 'vue-router';
import { createOrder, type CreateOrderData } from '../../api/order';
import { listAddresses, createAddress, type Address, type CreateAddressData } from '../../api/address';
import { useCart } from '../../composables/useCart';
import { useUser } from '../../composables/useUser';
import { ElMessage } from 'element-plus';
const router = useRouter();
const { isLoggedIn } = useUser();
const { cartItems, totalPrice, clearCart } = useCart();
const addresses = ref<Address[]>([]);
const selectedAddressId = ref<number | null>(null);
const showAddAddressModal = ref(false);
const newAddress = ref<CreateAddressData>({
 receiver: '',
 phone: '',
 province: '',
 city: '',
 district: '',
 detail: ''
});
const loading = ref(false);
const fetchAddresses = async () => {
 try {
 addresses.value = await listAddresses();
 const defaultAddr = addresses.value.find(a => a.isDefault === 1);
 if (defaultAddr) {
 selectedAddressId.value = defaultAddr.id;
 }
 else if (addresses.value.length > 0) {
 selectedAddressId.value = addresses.value[0].id;
 }
 }
 catch (error) {
 console.error(error);
 }
};
onMounted(() => {
 if (!isLoggedIn.value) {
 router.push('/login');
 return;
 }
 if (cartItems.value.length === 0) {
 ElMessage.error('购物车是空的');
 router.push('/cart');
 return;
 }
 fetchAddresses();
});
const handleAddAddress = async () => {
 if (!newAddress.value.receiver || !newAddress.value.phone || !newAddress.value.detail) {
 ElMessage.error('请填写完整地址信息');
 return;
 }
 try {
 const addr = await createAddress(newAddress.value);
 addresses.value.push(addr);
 selectedAddressId.value = addr.id;
 showAddAddressModal.value = false;
 newAddress.value = { receiver: '', phone: '', province: '', city: '', district: '', detail: '' };
 ElMessage.success('地址添加成功');
 }
 catch (error) {
 console.error(error);
 }
};
const handleSubmitOrder = async () => {
 if (!selectedAddressId.value) {
 ElMessage.error('请选择收货地址');
 return;
 }
 loading.value = true;
 try {
 const data: CreateOrderData = {
 addressId: selectedAddressId.value,
 items: cartItems.value.map(item => ({
 productId: item.productId,
 quantity: item.quantity
 }))
 };
 await createOrder(data);
 ElMessage.success('下单成功');
 clearCart();
 router.push('/consumer/orders');
 }
 catch (error) {
 console.error(error);
 }
 finally {
 loading.value = false;
 }
};
const selectedAddress = computed(() => {
 return addresses.value.find(a => a.id === selectedAddressId.value);
});
</script>

<template>
  <div class="consumer-container">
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
      <h1>确认订单</h1>
      
      <div class="checkout-section">
        <h2>收货地址</h2>
        <div v-if="addresses.length > 0" class="address-list">
          <div
            v-for="addr in addresses"
            :key="addr.id"
            class="address-item"
            :class="{ selected: selectedAddressId === addr.id }"
            @click="selectedAddressId = addr.id"
          >
            <el-radio v-model="selectedAddressId" :value="addr.id" />
            <div class="address-info">
              <span class="receiver">{{ addr.receiver }} {{ addr.phone }}</span>
              <span class="detail">{{ addr.province }} {{ addr.city }} {{ addr.district }} {{ addr.detail }}</span>
            </div>
          </div>
        </div>
        <el-empty v-else description="暂无收货地址">
          <el-button type="primary" @click="showAddAddressModal = true">添加地址</el-button>
        </el-empty>
        <el-button v-if="addresses.length > 0" @click="showAddAddressModal = true">添加新地址</el-button>
      </div>
      
      <div class="checkout-section">
        <h2>商品清单</h2>
        <el-table :data="cartItems" border>
          <el-table-column label="商品图片" width="120">
            <template #default="{ row }">
              <img :src="row.mainImage || 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=fresh%20organic%20vegetables%20farm%20produce&image_size=square'" alt="商品图片" style="width: 80px; height: 80px; object-fit: cover" />
            </template>
          </el-table-column>
          <el-table-column prop="productName" label="商品名称" />
          <el-table-column prop="price" label="单价" />
          <el-table-column prop="quantity" label="数量" />
          <el-table-column label="小计">
            <template #default="{ row }">
              ¥{{ (row.price * row.quantity).toFixed(2) }}
            </template>
          </el-table-column>
        </el-table>
      </div>
      
      <div class="checkout-section">
        <h2>订单信息</h2>
        <el-descriptions :column="2" border>
          <el-descriptions-item label="收货地址">
            <span v-if="selectedAddress">
              {{ selectedAddress.receiver }} {{ selectedAddress.phone }}
              {{ selectedAddress.province }} {{ selectedAddress.city }} {{ selectedAddress.district }} {{ selectedAddress.detail }}
            </span>
            <span v-else>未选择</span>
          </el-descriptions-item>
          <el-descriptions-item label="商品总数">
            {{ cartItems.reduce((sum, item) => sum + item.quantity, 0) }} 件
          </el-descriptions-item>
          <el-descriptions-item label="订单金额" :span="2">
            <span class="total-price">¥{{ totalPrice.toFixed(2) }}</span>
          </el-descriptions-item>
        </el-descriptions>
        
        <el-button type="primary" size="large" @click="handleSubmitOrder" :loading="loading" style="margin-top: 20px">
          提交订单
        </el-button>
      </div>
    </div>
    
    <el-dialog title="添加收货地址" v-model="showAddAddressModal" width="500px">
      <el-form :model="newAddress" label-width="100px">
        <el-form-item label="收货人">
          <el-input v-model="newAddress.receiver" placeholder="请输入收货人姓名" />
        </el-form-item>
        <el-form-item label="手机号">
          <el-input v-model="newAddress.phone" placeholder="请输入手机号" />
        </el-form-item>
        <el-form-item label="省">
          <el-input v-model="newAddress.province" placeholder="请输入省份" />
        </el-form-item>
        <el-form-item label="市">
          <el-input v-model="newAddress.city" placeholder="请输入城市" />
        </el-form-item>
        <el-form-item label="区">
          <el-input v-model="newAddress.district" placeholder="请输入区/县" />
        </el-form-item>
        <el-form-item label="详细地址">
          <el-input v-model="newAddress.detail" placeholder="请输入详细地址" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showAddAddressModal = false">取消</el-button>
        <el-button type="primary" @click="handleAddAddress">添加</el-button>
      </template>
    </el-dialog>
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

.content h1 {
  margin-bottom: 30px;
}

.checkout-section {
  background: white;
  padding: 20px;
  margin-bottom: 20px;
  border-radius: 8px;
}

.checkout-section h2 {
  margin: 0 0 20px;
  font-size: 18px;
}

.address-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.address-item {
  display: flex;
  align-items: flex-start;
  padding: 15px;
  border: 2px solid #eee;
  border-radius: 8px;
  cursor: pointer;
}

.address-item.selected {
  border-color: #409eff;
}

.address-info {
  flex: 1;
  margin-left: 10px;
}

.address-info .receiver {
  display: block;
  font-weight: bold;
  margin-bottom: 5px;
}

.address-info .detail {
  display: block;
  color: #666;
}

.total-price {
  font-size: 24px;
  font-weight: bold;
  color: #e74c3c;
}
</style>