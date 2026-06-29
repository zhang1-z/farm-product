<script setup lang="ts">import { ref, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { listMyProducts, createProduct, updateStock, updateStatus, type Product, type ProductCreateData } from '../../api/product';
import { getCert, type FarmerCert } from '../../api/farmerCert';
import { useUser } from '../../composables/useUser';
import { useRouter } from 'vue-router';
const router = useRouter();
const { logout } = useUser();
const products = ref<Product[]>([]);
const total = ref(0);
const page = ref(1);
const size = ref(10);
const loading = ref(false);
const cert = ref<FarmerCert | null>(null);
const showAddModal = ref(false);
const showEditStockModal = ref(false);
const showEditStatusModal = ref(false);
const newProduct = ref<ProductCreateData>({
 name: '',
 price: 0,
 origin: '',
 quantity: 0
});
const editProductId = ref(0);
const editStock = ref(0);
const editStatus = ref<'ON_SALE' | 'OFF_SHELF'>('ON_SALE');
const origins = ['山东', '河南', '河北', '四川', '云南', '浙江', '江苏', '广东'];
const fetchProducts = async () => {
 loading.value = true;
 try {
 const result = await listMyProducts(page.value, size.value);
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
const fetchCert = async () => {
 try {
 cert.value = await getCert();
 }
 catch (error) {
 console.error(error);
 }
};
onMounted(() => {
 fetchProducts();
 fetchCert();
});
const handleAddProduct = async () => {
 if (!newProduct.value.name || newProduct.value.price <= 0 || !newProduct.value.origin || newProduct.value.quantity <= 0) {
 ElMessage.error('请填写完整信息');
 return;
 }
 try {
 await createProduct(newProduct.value);
 ElMessage.success('发布成功');
 showAddModal.value = false;
 newProduct.value = { name: '', price: 0, origin: '', quantity: 0 };
 fetchProducts();
 }
 catch (error) {
 console.error(error);
 }
};
const handleEditStock = (product: Product) => {
 editProductId.value = product.id;
 editStock.value = product.quantity;
 showEditStockModal.value = true;
};
const confirmEditStock = async () => {
 if (editStock.value < 0) {
 ElMessage.error('库存数量必须大于等于0');
 return;
 }
 try {
 await updateStock(editProductId.value, { quantity: editStock.value });
 ElMessage.success('库存更新成功');
 showEditStockModal.value = false;
 fetchProducts();
 }
 catch (error) {
 console.error(error);
 }
};
const handleEditStatus = (product: Product) => {
 editProductId.value = product.id;
 editStatus.value = product.status === 'ON_SALE' ? 'OFF_SHELF' : 'ON_SALE';
 showEditStatusModal.value = true;
};
const confirmEditStatus = async () => {
 try {
 await updateStatus(editProductId.value, { status: editStatus.value });
 ElMessage.success('状态更新成功');
 showEditStatusModal.value = false;
 fetchProducts();
 }
 catch (error) {
 console.error(error);
 }
};
const handleLogout = () => {
 ElMessageBox.confirm('确定要退出登录吗？', '提示', {
 confirmButtonText: '确定',
 cancelButtonText: '取消',
 type: 'warning'
 }).then(() => {
 logout();
 router.push('/login');
 });
};
const getStatusText = (status: string) => {
 return status === 'ON_SALE' ? '在售' : '已下架';
};
const getStatusClass = (status: string) => {
 return status === 'ON_SALE' ? 'el-tag--success' : 'el-tag--warning';
};
</script>

<template>
  <div class="farmer-container">
    <div class="sidebar">
      <div class="logo">农产品直销系统</div>
      <el-menu default-active="/farmer/products" router>
        <el-menu-item index="/farmer/products">产品管理</el-menu-item>
        <el-menu-item index="/farmer/orders">订单列表</el-menu-item>
        <el-menu-item index="/farmer/cert">认证信息</el-menu-item>
      </el-menu>
      <el-button type="danger" @click="handleLogout" style="margin-top: auto; width: 100%">退出登录</el-button>
    </div>
    
    <div class="main-content">
      <div class="header">
        <h1>产品管理</h1>
        <div v-if="cert" class="cert-status">
          认证状态：
          <el-tag :class="{
            'el-tag--success': cert.status === 'APPROVED',
            'el-tag--warning': cert.status === 'PENDING',
            'el-tag--danger': cert.status === 'REJECTED'
          }">
            {{ cert.status === 'APPROVED' ? '已通过' : cert.status === 'PENDING' ? '审核中' : '已拒绝' }}
          </el-tag>
        </div>
        <el-button type="primary" @click="showAddModal = true" :disabled="cert?.status !== 'APPROVED'">发布产品</el-button>
      </div>
      
      <el-table :data="products" :loading="loading" border>
        <el-table-column prop="name" label="产品名称" />
        <el-table-column prop="price" label="价格" formatter="¥{row.price}" />
        <el-table-column prop="origin" label="产地" />
        <el-table-column prop="quantity" label="库存" />
        <el-table-column prop="status" label="状态">
          <template #default="{ row }">
            <el-tag :class="getStatusClass(row.status)">{{ getStatusText(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="发布时间" />
        <el-table-column label="操作">
          <template #default="{ row }">
            <el-button size="small" @click="handleEditStock(row)">修改库存</el-button>
            <el-button size="small" @click="handleEditStatus(row)">{{ row.status === 'ON_SALE' ? '下架' : '上架' }}</el-button>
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
    
    <el-dialog title="发布产品" v-model="showAddModal" width="500px">
      <el-form :model="newProduct" label-width="80px">
        <el-form-item label="产品名称">
          <el-input v-model="newProduct.name" placeholder="请输入产品名称" />
        </el-form-item>
        <el-form-item label="价格">
          <el-input-number v-model="newProduct.price" :min="0.01" :step="0.01" />
        </el-form-item>
        <el-form-item label="产地">
          <el-select v-model="newProduct.origin" placeholder="请选择产地">
            <el-option v-for="o in origins" :key="o" :label="o" :value="o" />
          </el-select>
        </el-form-item>
        <el-form-item label="库存数量">
          <el-input-number v-model="newProduct.quantity" :min="1" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showAddModal = false">取消</el-button>
        <el-button type="primary" @click="handleAddProduct">发布</el-button>
      </template>
    </el-dialog>
    
    <el-dialog title="修改库存" v-model="showEditStockModal">
      <el-form-item label="库存数量">
        <el-input-number v-model="editStock" :min="0" />
      </el-form-item>
      <template #footer>
        <el-button @click="showEditStockModal = false">取消</el-button>
        <el-button type="primary" @click="confirmEditStock">确定</el-button>
      </template>
    </el-dialog>
    
    <el-dialog title="修改状态" v-model="showEditStatusModal">
      <el-form-item label="状态">
        <el-radio-group v-model="editStatus">
          <el-radio value="ON_SALE">上架</el-radio>
          <el-radio value="OFF_SHELF">下架</el-radio>
        </el-radio-group>
      </el-form-item>
      <template #footer>
        <el-button @click="showEditStatusModal = false">取消</el-button>
        <el-button type="primary" @click="confirmEditStatus">确定</el-button>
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
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
}

.header h1 {
  margin: 0;
}

.cert-status {
  margin-right: 20px;
}
</style>