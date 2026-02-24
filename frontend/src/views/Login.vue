<template>
  <div class="login-container">
    <el-card class="login-card">
      <template #header>
        <div class="login-header">
          <h2>MeridiaAB</h2>
          <p>消费金融行业AB实验平台</p>
        </div>
      </template>
      
      <el-form :model="form" :rules="rules" ref="formRef">
        <el-form-item prop="username">
          <el-input 
            v-model="form.username" 
            placeholder="用户名"
            :prefix-icon="User"
            size="large"
          />
        </el-form-item>
        <el-form-item prop="password">
          <el-input 
            v-model="form.password" 
            type="password" 
            placeholder="密码"
            :prefix-icon="Lock"
            size="large"
            @keyup.enter="handleLogin"
          />
        </el-form-item>
        <el-form-item>
          <el-button 
            type="primary" 
            size="large" 
            style="width: 100%"
            :loading="loading"
            @click="handleLogin"
          >
            登录
          </el-button>
        </el-form-item>
      </el-form>
      
      <div class="login-tips">
        <p>演示账号:</p>
        <el-tag size="small">admin / admin</el-tag>
        <el-tag size="small" style="margin-left: 8px">zhangsan / 123456</el-tag>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { User, Lock } from '@element-plus/icons-vue'
import { useUserStore } from '@/stores'
import { getUsers } from '@/mock/data'

const router = useRouter()
const userStore = useUserStore()
const formRef = ref()
const loading = ref(false)

const form = reactive({
  username: 'admin',
  password: 'admin'
})

const rules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
}

const handleLogin = async () => {
  await formRef.value.validate()
  
  loading.value = true
  
  // Mock 登录验证
  setTimeout(() => {
    const users = getUsers()
    const user = users.find(u => u.username === form.username)
    
    if (user && form.password === 'admin') {
      userStore.setUser(user)
      ElMessage.success('登录成功')
      router.push('/')
    } else {
      ElMessage.error('用户名或密码错误')
    }
    
    loading.value = false
  }, 500)
}
</script>

<style scoped lang="scss">
.login-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  
  .login-card {
    width: 400px;
    
    .login-header {
      text-align: center;
      
      h2 {
        margin: 0;
        color: #409eff;
        font-size: 28px;
      }
      
      p {
        margin: 8px 0 0;
        color: #909399;
        font-size: 14px;
      }
    }
    
    .login-tips {
      margin-top: 20px;
      padding-top: 20px;
      border-top: 1px solid #ebeef5;
      text-align: center;
      
      p {
        margin: 0 0 10px;
        color: #909399;
        font-size: 12px;
      }
    }
  }
}
</style>
