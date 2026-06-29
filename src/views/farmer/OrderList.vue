<script setup lang="ts">import { ref, onMounted } from 'vue';
import { ElMessage } from 'element-plus';
import { listFarmerOrders, shipOrder, type OrderMain } from '../../api/order';
import { useUser } from '../../composables/useUser';
import { useRouter } from 'vue-router';
const router = useRouter();
const { logout } = useUser();
const orders = ref<OrderMain[]>([]);
const total = ref(0);
const page = ref(1);
const size = ref(10);
const loading = ref(false);
const showShipModal = ref(false);
const shipOrderId = ref(0);
const trackingNumber = ref('');
const fetchOrders = async () => {
 loading.value = true;
 try {
 const result = await listFarmerOrders(page.value, size.value);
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
 fetchOrders();
});
const handleShip = (orderId: number) => {
 shipOrderId.value = orderId;
 trackingNumber.value = '';
 showShipModal.value = true;
};
const confirmShip = async () => {
 if (!trackingNumber.value.trim()) {
 ElMessage.error('物流单号不能为空');
 return;
 }
 try {
 await shipOrder(shipOrderId.value, { trackingNumber: trackingNumber.value });
 ElMessage.success('发货成功');
 showShipModal.value = false;
 fetchOrders();
 }
 catch (error) {
 console.error(error);
 }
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
  <div class="farmer-container">
    <div class="sidebar">
      <div class="logo">农产品直销系统</div>
      <el-menu default-active="/farmer/orders" router>
        <el-menu-item index="/farmer/products">产品管理</el-menu-item>
        <el-menu-item index="/farmer/orders">订单列表</el-menu-item>
        <el-menu-item index="/farmer/cert">认证信息</el-menu-item>
      </el-menu>
      <el-button type="danger" @click="handleLogout" style="margin-top: auto; width: 100%">退出登录</el-button>
    </div>
    
    <div class="main-content">
      <div class="header">
        <h1>订单列表</h1>
      </div>
      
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
            <el-button 
              v-if="row.status === 'PAID'" 
              size="small" 
              type="primary" 
              @click="handleShip(row.id)"
            >
              发货
            </el-button>
            <span v-else>-</span>
          </template>
        </el-table-column>
      </el-table>
      
      <el-pagination
        v-model:current-page="page"
        v-model:page-size="size"
        :total="total"
        style="margin-top: 20px; text-align: right"
      />
    </div>
    
    <el-dialog title="发货" v-model="showShipModal">
      <el-form-item label="物流单号">
        <el-input v-model="trackingNumber" placeholder="请输入物流单号" />
      </el-form-item>
      <template #footer>
        <el-button @click="showShipModal = false">取消</el-button>
        <el-button type="primary" @click="confirmShip">确认发货</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.farmer-container {
  display: flex;
  min-height: 100vh;
}

.sidebar {
  width: 200px;
  background: #2c3e50;
  color: white;
  display: flex;
  flex-direction: column;
  padding: 20px;
}

.sidebar .logo {
  font-size: 18px;
  font-weight: bold;
  margin-bottom: 30px;
}

.sidebar :deep(.el-menu) {
  background: transparent;
  color: white;
  border-right: none;
}

.sidebar :deep(.el-menu-item) {
  color: white;
}

.sidebar :deep(.el-menu-item.is-active) {
  color: #409eff;
}

.main-content {
  flex: 1;
  padding: 20px;
  background: #f5f5f5;
}

.header {
  margin-bottom: 20px;
}

.header h1 {
  margin: 0;
}
</style>