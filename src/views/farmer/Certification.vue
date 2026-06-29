<script setup lang="ts">import { ref, onMounted } from 'vue';
import { ElMessage } from 'element-plus';
import { getCert, applyCert, type FarmerCert, type ApplyCertData } from '../../api/farmerCert';
import { useUser } from '../../composables/useUser';
import { useRouter } from 'vue-router';
const router = useRouter();
const { logout } = useUser();
const cert = ref<FarmerCert | null>(null);
const showApplyModal = ref(false);
const applyData = ref<ApplyCertData>({
 realName: '',
 idCard: '',
 landProof: ''
});
const loading = ref(false);
const fetchCert = async () => {
 loading.value = true;
 try {
 cert.value = await getCert();
 }
 catch (error) {
 cert.value = null;
 }
 finally {
 loading.value = false;
 }
};
onMounted(() => {
 fetchCert();
});
const handleApply = async () => {
 if (!applyData.value.realName || !applyData.value.idCard) {
 ElMessage.error('姓名和身份证不能为空');
 return;
 }
 try {
 await applyCert(applyData.value);
 ElMessage.success('认证申请提交成功');
 showApplyModal.value = false;
 applyData.value = { realName: '', idCard: '', landProof: '' };
 fetchCert();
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
 'PENDING': '审核中',
 'APPROVED': '已通过',
 'REJECTED': '已拒绝'
 };
 return map[status] || status;
};
</script>

<template>
  <div class="farmer-container">
    <div class="sidebar">
      <div class="logo">农产品直销系统</div>
      <el-menu default-active="/farmer/cert" router>
        <el-menu-item index="/farmer/products">产品管理</el-menu-item>
        <el-menu-item index="/farmer/orders">订单列表</el-menu-item>
        <el-menu-item index="/farmer/cert">认证信息</el-menu-item>
      </el-menu>
      <el-button type="danger" @click="handleLogout" style="margin-top: auto; width: 100%">退出登录</el-button>
    </div>
    
    <div class="main-content">
      <div class="header">
        <h1>农户认证</h1>
        <el-button v-if="!cert" type="primary" @click="showApplyModal = true">申请认证</el-button>
      </div>
      
      <div v-if="cert" class="cert-card">
        <el-card>
          <h3>认证信息</h3>
          <el-descriptions :column="2" border>
            <el-descriptions-item label="真实姓名">{{ cert.realName }}</el-descriptions-item>
            <el-descriptions-item label="身份证号">{{ cert.idCard }}</el-descriptions-item>
            <el-descriptions-item label="土地证明">{{ cert.landProof || '未上传' }}</el-descriptions-item>
            <el-descriptions-item label="认证状态">
              <el-tag :class="{
                'el-tag--success': cert.status === 'APPROVED',
                'el-tag--warning': cert.status === 'PENDING',
                'el-tag--danger': cert.status === 'REJECTED'
              }">
                {{ getStatusText(cert.status) }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="申请时间">{{ cert.createdAt }}</el-descriptions-item>
          </el-descriptions>
        </el-card>
      </div>
      
      <div v-else-if="!loading" class="no-cert">
        <el-empty description="您还没有申请认证，请先申请认证后才能发布产品">
          <template #image>
            <el-icon :size="60"><User /></el-icon>
          </template>
          <el-button type="primary" @click="showApplyModal = true">申请认证</el-button>
        </el-empty>
      </div>
    </div>
    
    <el-dialog title="申请认证" v-model="showApplyModal" width="500px">
      <el-form :model="applyData" label-width="100px">
        <el-form-item label="真实姓名">
          <el-input v-model="applyData.realName" placeholder="请输入真实姓名" />
        </el-form-item>
        <el-form-item label="身份证号">
          <el-input v-model="applyData.idCard" placeholder="请输入身份证号" />
        </el-form-item>
        <el-form-item label="土地证明(选填)">
          <el-input v-model="applyData.landProof" placeholder="请上传土地证明文件路径" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showApplyModal = false">取消</el-button>
        <el-button type="primary" @click="handleApply">提交申请</el-button>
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

.cert-card {
  max-width: 800px;
}

.no-cert {
  max-width: 600px;
  margin: 0 auto;
  text-align: center;
}
</style>