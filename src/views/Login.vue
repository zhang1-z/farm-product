<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { login, register, type LoginData, type RegisterData } from '../api/auth'
import { useUser } from '../composables/useUser'
import { ElMessage } from 'element-plus'

const router = useRouter()
const { login: setLogin } = useUser()

const isRegister = ref(false)
const phone = ref('')
const password = ref('')
const confirmPassword = ref('')
const role = ref<'FARMER' | 'CONSUMER'>('CONSUMER')
const loading = ref(false)

const handleSubmit = async () => {
  if (!phone.value || !password.value) {
    ElMessage.error('手机号和密码不能为空')
    return
  }

  if (isRegister.value) {
    if (password.value !== confirmPassword.value) {
      ElMessage.error('两次密码不一致')
      return
    }
  }

  loading.value = true

  try {
    let result
    if (isRegister.value) {
      const data: RegisterData = {
        phone: phone.value,
        password: password.value,
        role: role.value
      }
      result = await register(data)
      ElMessage.success('注册成功')
    } else {
      const data: LoginData = {
        phone: phone.value,
        password: password.value
      }
      result = await login(data)
      ElMessage.success('登录成功')
    }

    setLogin(result)
    router.push(result.role === 'FARMER' ? '/farmer/products' : '/')
  } catch (error) {
    console.error(error)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="login-container">
    <div class="login-box">
      <h2>{{ isRegister ? '注册' : '登录' }}</h2>
      
      <el-form :model="{ phone, password, confirmPassword, role }" label-width="80px">
        <el-form-item label="手机号">
          <el-input v-model="phone" placeholder="请输入手机号" />
        </el-form-item>
        
        <el-form-item label="密码">
          <el-input v-model="password" type="password" placeholder="请输入密码" />
        </el-form-item>
        
        <el-form-item v-if="isRegister" label="确认密码">
          <el-input v-model="confirmPassword" type="password" placeholder="请再次输入密码" />
        </el-form-item>
        
        <el-form-item v-if="isRegister" label="角色">
          <el-radio-group v-model="role">
            <el-radio value="CONSUMER">消费者</el-radio>
            <el-radio value="FARMER">农户</el-radio>
          </el-radio-group>
        </el-form-item>
        
        <el-form-item>
          <el-button type="primary" :loading="loading" @click="handleSubmit" style="width: 100%">
            {{ isRegister ? '注册' : '登录' }}
          </el-button>
        </el-form-item>
      </el-form>
      
      <p class="toggle-link" @click="isRegister = !isRegister">
        {{ isRegister ? '已有账号？去登录' : '没有账号？去注册' }}
      </p>
    </div>
  </div>
</template>

<style scoped>
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.login-box {
  background: white;
  padding: 40px;
  border-radius: 12px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  width: 400px;
}

.login-box h2 {
  text-align: center;
  margin-bottom: 30px;
  color: #333;
}

.toggle-link {
  text-align: center;
  margin-top: 20px;
  color: #667eea;
  cursor: pointer;
}

.toggle-link:hover {
  text-decoration: underline;
}
</style>