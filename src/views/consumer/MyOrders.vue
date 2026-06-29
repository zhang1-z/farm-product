<script setup lang="ts">import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { listConsumerOrders, getConsumerOrder, cancelOrder, completeOrder, type OrderMain } from '../../api/order';
import { useUser } from '../../composables/useUser';
import { ElMessage, ElMessageBox } from 'element-plus';
const router = useRouter();
const { isLoggedIn, logout } = useUser();
const orders = ref<OrderMain[]>([]);
const total = ref(0);
const page = ref(1);
const size = ref(10);
const loading = ref(false);
const showDetailModal = ref(false);
const selectedOrder = ref<OrderMain | null>(null);
const fetchOrders = async () => {
 loading.value = true;
 try {
 const result = await listConsumerOrders(page.value, size.value);
 orders.value = result.records;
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
 if (!isLoggedIn.value) {
 router.push('/login');
 return;
 }
 fetchOrders();
});
const handleViewDetail = async (orderId: number) => {
 try {
 selectedOrder.value = await getConsumerOrder(orderId);
 showDetailModal.value = true;
 }
 catch (error) {
 console.error(error);
 }
};
const handleCancel = (orderId: number) => {
 ElMessageBox.confirm('确定要取消这个订单吗？', '提示', {
 confirmButtonText: '确定',
 cancelButtonText: '取消',
 type: 'warning'
 }).then(async () => {
 try {
 await cancelOrder(orderId);
 ElMessage.success('订单已取消');
 fetchOrders();
 }
 catch (error) {
 console.error(error);
 }
 });
};
const handleComplete = (orderId: number) => {
 ElMessageBox.confirm('确定已收到商品吗？', '提示', {
 confirmButtonText: '确定',
 cancelButtonText: '取消',
 type: 'warning'
 }).then(async () => {
 try {
 await completeOrder(orderId);
 ElMessage.success('订单已完成');
 fetchOrders();
 }
 catch (error) {
 console.error(error);
 }
 });
};
const handleLogout = () => {
 logout();
 router.push('/login');
};
const getStatusText = (status: string) => {
 const map: Record<string, string> = {
 'PENDING': '待处理',
 'PAID': '已付款',
 'SHIPPED': '已发货',
 'COMPLETED': '已完成',
 'CANCELLED': '已取消'
 };
 return map[status] || status;
};
const getStatusClass = (status: string) => {
 const map: Record<string, string> = {
 'PENDING': 'el-tag--warning',
 'PAID': 'el-tag--primary',
 'SHIPPED': 'el-tag--info',
 'COMPLETED': 'el-tag--success',
 'CANCELLED': 'el-tag--danger'
 };
 return map[status] || '';
};
</script>

<template>
  <div class="consumer-container">
    <div class="header">
      <div class="logo" @click="router.push('/')">农产品直销系统</div>
      <div class="nav">
        <el-button @click="router.push('/')">首页</el-button>
        <el-button @click="router.push('/cart')">购物车</el-button>
        <el-button type="primary" @click="router.push('/consumer/orders')">我的订单</el-button>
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
                <el-dropdown-item divided @click="handleLogout">退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </template>
        <el-button v-else type="primary" @click="router.push('/login')">登录/注册</el-button>
      </div>
    </div>
    
    <div class="content">
      <h1>我的订单</h1>
      
      <el-table :data="orders" :loading="loading" border>
        <el-table-column prop="orderNo" label="订单编号" />
        <el-table-column prop="totalAmount" label="订单金额" formatter="¥{row.totalAmount}" />
        <el-table-column prop="addressSnapshot" label="收货地址" />
        <el-table-column prop="status" label="订单状态">
          <template #default="{ row }">
            <el-tag :class="getStatusClass(row.status)">{{ getStatusText(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="trackingNumber" label="物流单号" />
        <el-table-column prop="createdAt" label="下单时间" />
        <el-table-column label="操作">
          <template #default="{ row }">
            <el-button size="small" @click="handleViewDetail(row.id)">查看详情</el-button>
            <el-button v-if="row.status === 'PENDING' || row.status === 'PAID'" size="small" type="danger" @click="handleCancel(row.id)">取消订单</el-button>
            <el-button v-if="row.status === 'SHIPPED'" size="small" type="success" @click="handleComplete(row.id)">确认收货</el-button>
          </template>
        </el-table-column>
      </el-table>
      
      <el-pagination
        v-model:current-page="page"
        v-model:page-size="size"
        :total="total"
        style="text-align: center; margin-top: 30px"
      />
    </div>
    
    <el-dialog title="订单详情" v-model="showDetailModal" width="600px">
      <el-descriptions v-if="selectedOrder" :column="2" border>
        <el-descriptions-item label="订单编号">{{ selectedOrder.orderNo }}</el-descriptions-item>
        <el-descriptions-item label="订单金额">¥{{ selectedOrder.totalAmount }}</el-descriptions-item>
        <el-descriptions-item label="收货地址">{{ selectedOrder.addressSnapshot }}</el-descriptions-item>
        <el-descriptions-item label="订单状态">
          <el-tag :class="getStatusClass(selectedOrder.status)">{{ getStatusText(selectedOrder.status) }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="物流单号">{{ selectedOrder.trackingNumber || '暂无' }}</el-descriptions-item>
        <el-descriptions-item label="下单时间">{{ selectedOrder.createdAt }}</el-descriptions-item>
      </el-descriptions>
      
      <div v-if="selectedOrder?.items?.length" style="margin-top: 20px">
        <h3>商品清单</h3>
        <el-table :data="selectedOrder.items" border>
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
      
      <template #footer>
        <el-button @click="showDetailModal = false">关闭</el-button>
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
  margin-bottom: 20px;
}
</style>