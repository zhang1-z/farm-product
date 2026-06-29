<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { listFarmerCerts, updateCertStatus, type FarmerCert } from '../../api/admin';
import { ElMessage, ElMessageBox } from 'element-plus';

const certs = ref<FarmerCert[]>([]);
const total = ref(0);
const page = ref(1);
const size = ref(10);
const loading = ref(false);
const selectedStatus = ref('');
const showDetailModal = ref(false);
const selectedCert = ref<FarmerCert | null>(null);

const statusOptions = [
  { value: '', label: '全部' },
  { value: 'PENDING', label: '审核中' },
  { value: 'APPROVED', label: '已通过' },
  { value: 'REJECTED', label: '已拒绝' }
];

const fetchCerts = async () => {
  loading.value = true;
  try {
    const result = await listFarmerCerts(page.value, size.value, selectedStatus.value || undefined);
    certs.value = result.records;
    total.value = result.total;
  } catch (error) {
    console.error(error);
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  fetchCerts();
});

const handleStatusChange = () => {
  page.value = 1;
  fetchCerts();
};

const handleViewDetail = (cert: FarmerCert) => {
  selectedCert.value = cert;
  showDetailModal.value = true;
};

const handleApprove = async (id: number) => {
  try {
    await ElMessageBox.confirm('确定要通过该农户的认证吗？', '确认', {
      confirmButtonText: '通过',
      cancelButtonText: '取消',
      type: 'success'
    });
    
    await updateCertStatus(id, { status: 'APPROVED' });
    ElMessage.success('审核通过');
    fetchCerts();
  } catch (error) {
    if (error !== 'cancel') {
      console.error(error);
    }
  }
};

const handleReject = async (id: number) => {
  try {
    await ElMessageBox.confirm('确定要拒绝该农户的认证吗？', '确认', {
      confirmButtonText: '拒绝',
      cancelButtonText: '取消',
      type: 'warning'
    });
    
    await updateCertStatus(id, { status: 'REJECTED' });
    ElMessage.success('已拒绝');
    fetchCerts();
  } catch (error) {
    if (error !== 'cancel') {
      console.error(error);
    }
  }
};

const getStatusText = (status: string) => {
  const map: Record<string, string> = {
    'PENDING': '审核中',
    'APPROVED': '已通过',
    'REJECTED': '已拒绝'
  };
  return map[status] || status;
};

const getStatusClass = (status: string) => {
  const map: Record<string, string> = {
    'PENDING': 'el-tag--warning',
    'APPROVED': 'el-tag--success',
    'REJECTED': 'el-tag--danger'
  };
  return map[status] || '';
};
</script>

<template>
  <div class="admin-container">
    <div class="header">
      <h1>农户认证审核</h1>
    </div>
    
    <div class="filters">
      <el-select v-model="selectedStatus" placeholder="选择状态" @change="handleStatusChange" style="width: 200px">
        <el-option v-for="option in statusOptions" :key="option.value" :label="option.label" :value="option.value" />
      </el-select>
    </div>
    
    <el-table :data="certs" :loading="loading" border>
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="userId" label="用户ID" width="100" />
      <el-table-column prop="realName" label="真实姓名" width="150" />
      <el-table-column prop="idCard" label="身份证号" width="200" />
      <el-table-column prop="landProof" label="土地证明" />
      <el-table-column prop="status" label="状态" width="120">
        <template #default="{ row }">
          <el-tag :class="getStatusClass(row.status)">{{ getStatusText(row.status) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="createdAt" label="申请时间" width="180" />
      <el-table-column label="操作" width="250">
        <template #default="{ row }">
          <el-button size="small" @click="handleViewDetail(row)">查看详情</el-button>
          <el-button 
            v-if="row.status === 'PENDING'" 
            size="small" 
            type="success" 
            @click="handleApprove(row.id)"
          >
            通过
          </el-button>
          <el-button 
            v-if="row.status === 'PENDING'" 
            size="small" 
            type="danger" 
            @click="handleReject(row.id)"
          >
            拒绝
          </el-button>
          <span v-else>-</span>
        </template>
      </el-table-column>
    </el-table>
    
    <el-pagination
      v-model:current-page="page"
      v-model:page-size="size"
      :total="total"
      style="text-align: center; margin-top: 20px"
    />
    
    <el-dialog title="认证详情" v-model="showDetailModal" width="500px">
      <el-descriptions v-if="selectedCert" :column="1" border>
        <el-descriptions-item label="认证ID">{{ selectedCert.id }}</el-descriptions-item>
        <el-descriptions-item label="用户ID">{{ selectedCert.userId }}</el-descriptions-item>
        <el-descriptions-item label="真实姓名">{{ selectedCert.realName }}</el-descriptions-item>
        <el-descriptions-item label="身份证号">{{ selectedCert.idCard }}</el-descriptions-item>
        <el-descriptions-item label="土地证明">{{ selectedCert.landProof || '未上传' }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :class="getStatusClass(selectedCert.status)">{{ getStatusText(selectedCert.status) }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="申请时间">{{ selectedCert.createdAt }}</el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <el-button @click="showDetailModal = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.admin-container {
  min-height: 100vh;
  background: #f5f5f5;
  padding: 20px;
}

.header {
  background: white;
  padding: 20px;
  border-radius: 8px;
  margin-bottom: 20px;
}

.header h1 {
  margin: 0;
  color: #333;
}

.filters {
  background: white;
  padding: 20px;
  border-radius: 8px;
  margin-bottom: 20px;
}
</style>