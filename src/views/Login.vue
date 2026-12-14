<script setup>
import { ref } from 'vue'

const emit = defineEmits(['login-success'])
import { useRouter } from 'vue-router'

const router = useRouter()
const username = ref('')
const password = ref('')

const handleLogin = () => {
  if(!username.value.trim() || !password.value.trim()) {
    alert('請輸入正確帳號或密碼')
    return 
  }

  // 測試帳號，但正式專案不能這樣寫
  const accounts = {
    admin: {
      password: 'admin',
      role: 'admin'
    },
    user: {
      password: 'user',
      role: 'user'
    }
  }

  const account = accounts[username.value.trim()]

  if(account && account.password === password.value) {
    localStorage.setItem('role', account.role)

    if(account.role === 'admin') {
      router.push('/admin')
    } else {
      router.push('/home')
    }
  } else {
    alert('帳號或密碼錯誤！')
  }
}
</script>

<template>
  <div class="login-page">
    <div class="login-card">
      <div class="login-header">
        <h1>臺北市立大學臨時停車申請系統</h1>
      </div>

      <form class="login-body" @submit.prevent="handleLogin">
        <input type="text" v-model="username" class="login-input" placeholder="請輸入帳號"/>
        <input type="password" v-model="password" class="login-input" placeholder="請輸入密碼"/>
        <div class="note-box">
          <p class="note">審核者帳號密碼：admin/admin</p>
          <p class="note">使用者帳號密碼：user/user</p>
        </div>
        <button type="submit" class="login-confirm">確認</button>
      </form>
    </div>
  </div>

</template>

<style scoped>
.login-page {
  min-height: 100vh;
  background-color: #f3f2ec; 
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 20px;
  box-sizing: border-box;
}

.login-card {
  width: 100%;
  max-width: 520px;
  background-color: #ffffff;
  border-radius: 10px;
  overflow: hidden;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.04);
}

.login-header {
  background-color: #b89422;
  padding: 16px 24px;
  text-align: center;
}

.login-header h1 {
  margin: 0;
  font-size: 28px;
  font-weight: 500;
  color: #111111;
}

.login-body {
  padding: 30px 36px 38px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 25px;
}

.login-input {
  background-color: #e6e6e6;
  border: none;
  padding: 0 20px;
  border-radius: 12px;
  width: 100%;
  max-width: 360px;
  height: 58px;
  font-size: 20px;
  color: #222222;
  text-align: center;
  box-sizing: border-box;
  outline: none;
}

.note-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.note {
  line-height: 1.2;
  margin: 0;
  font-size: 14px;
  font-weight: 400;
  text-align: center;
  justify-content: center;
  color: #535353;
}

.login-confirm {
  margin-top: 2px;
  width: 96px;
  height: 44px;
  background-color: #b9dcff;
  border: none;
  border-radius: 22px;
  font-size: 18px;
  color: #111111;
  cursor: pointer;
  transition: opacity 0.2s ease, transform 0.1s ease;
}

.login-confirm:hover {
  background-color: #a8c8e8;
  opacity: 0.9;
}

</style>