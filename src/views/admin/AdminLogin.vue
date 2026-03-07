<template>
  <div class="login-container">
    <a-card title="yeeheart 管理后台登录" class="login-card">
      <a-form
          :model="form"
          @finish="handleLogin"
          layout="vertical"
      >
        <a-form-item
            label="用户名"
            name="username"
            :rules="[{ required: true, message: '请输入用户名!' }]"
        >
          <a-input
              v-model:value="form.username"
              placeholder="请输入用户名"
              ref="usernameInput"
          />
        </a-form-item>

        <a-form-item
            label="密码"
            name="password"
            :rules="[{ required: true, message: '请输入密码!' }]"
        >
          <a-input-password
              v-model:value="form.password"
              placeholder="请输入密码"
          />
        </a-form-item>

        <a-form-item>
          <a-button
              type="primary"
              block
              html-type="submit"
              :loading="loading"
          >
            登录
          </a-button>
        </a-form-item>

        <a-form-item name="remember">
          <a-checkbox v-model:checked="form.remember">记住我</a-checkbox>
        </a-form-item>

      </a-form>
    </a-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { message } from 'ant-design-vue';
import { loginAdmin } from '@/api/admin'

const router = useRouter();
const form = ref({
  username: '',
  password: '',
  remember: false,
});
const loading = ref(false);
const usernameInput = ref(null);

onMounted(() => {
  usernameInput.value?.focus();
});

const handleLogin = async () => {
  loading.value = true;

  try {
    const { username, password, remember } = form.value;

    const res = await loginAdmin({ username, password })

    const token = res.data.token;

    // console.log(res.data.token,'sdsd')
    // 存储 token：勾选记住我 => localStorage，否则 sessionStorage
    if (remember) {
      localStorage.setItem('adminToken', token);
    } else {
      sessionStorage.setItem('adminToken', token);
    }
    localStorage.setItem('adminUsername', username);

    message.success('登录成功');
    router.push('/admin/dashboard');
  } catch (err) {
    console.error(err);
    message.error(err.response?.data?.error || '登录失败');
  } finally {
    loading.value = false;
  }
};
</script>


<style scoped>
.login-container {
  height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #e0eafc, #cfdef3);
}

.login-card {
  width: 100%;
  max-width: 400px;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}
</style>
