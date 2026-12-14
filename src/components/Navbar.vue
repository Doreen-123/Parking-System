<script setup>
import { useRouter, useRoute } from 'vue-router'
import { computed, ref } from 'vue'

const router = useRouter()
const route = useRoute()

const navItems = [
  { path: '/home', label: '首頁' },
  { path: '/apply', label: '申請借用' },
  { path: '/records', label: '申請紀錄' },
  { path: '/status', label: '車位資訊' }
]

function navigate(path) {
  router.push(path)
}

const props = defineProps({
  userName: {
    type: String,
    default: '王大明'
  }
})

const emit = defineEmits(['logout'])
const isMenuOpen = ref(false)

const handleLogout = () => {
  isMenuOpen.value = false
  localStorage.removeItem('role')
  router.push('/login')
}

// 去存瀏覽器登入的身分
const role = computed(() => {
  route.path
  return localStorage.getItem('role')
})

const displayName = computed(() => {
  return role.value === 'admin' ? '審核者' : props.userName
})

</script>

<template>
  <header class="navbar">
    <div class="navbar-inner" :class="{ 'is-admin': role === 'admin'}">
      <div class="brand" @click="navigate(role === 'admin' ? '/admin' : '/home')" style="cursor: pointer;">
        <img src="../assets/ut_image.png" alt="北市大校徽" class="ut-image">
        <div class="title-text">
          <span class="sub">臺北市立大學</span>
          <span class="main">臨時停車申請系統</span>
        </div>
      </div>

      <nav v-if="role === 'user'" class="nav-links">
        <button 
          v-for="item in navItems" 
          :key="item.path" 
          class="nav-btn"
          @click="navigate(item.path)"
        >
          {{ item.label }}
        </button>
      </nav>

     <div class="user-menu-wrapper">
      <div class="user-profile" @click="isMenuOpen = !isMenuOpen">
        <span>👤 {{ displayName }} ▼</span>
      </div>

      <div v-if="isMenuOpen" class="dropdown-menu">
        <button type="button" class="dropdown-item" @click="handleLogout">
          登出
        </button>
      </div>
     </div>
    </div>
  </header>
</template>

<style scoped>
.navbar {
  position: sticky;
  top: 0;
  z-index: 100;
  width: 100%;
  background-color: #ffffff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06); 
}

.navbar-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 0 auto;       
  padding: 16px 20px;     
}

.navbar-inner.is-admin {
  max-width: 980px;
}

.brand {
  display: flex;
  align-items: center;
  gap: 12px;
}


.ut-image {
  max-width: 60px;
}

.title-text {
  display: flex;
  flex-direction: column;
}

.title-text .sub {
  font-size: 16px;
  font-weight: 600;
  color: #000000;
}

.title-text .main {
  font-size: 18px;
  font-weight: bold;
  color: #000000;
}

/* 讓 nav-links 佔據中間空間並置中 */
.nav-links {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 28px;
  flex: 1; /* 自動推擠並置中 */
}

.nav-btn {
  background: transparent;
  border: none;
  font-size: 16px;
  font-weight: 500;
  color: #000000;
  cursor: pointer;
  padding: 6px 12px;
  border-radius: 4px;
  transition: 0.2s;
}

.nav-btn:hover {
  background-color: #f2f2f2;
}

.user-profile {
  font-size: 16px;
  font-weight: 600;
  color: #222;
  cursor: pointer;
  user-select: none; /* 原先按下去會有游標跑出來，加上這行就可以變不見 */
}

.user-menu-wrapper {
  position: relative;
}

.dropdown-menu {
  position: absolute;
  right: 0;
  top: 130%;
  min-width: 110px;
  background-color: #ffffff;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  padding: 6px;
  z-index: 20;
}

.dropdown-item {
  width: 100%;
  background: transparent;
  border: none;
  border-radius: 6px;
  padding: 8px 12px;
  font-size: 15px;
  color: #333333;
  text-align: left;
  cursor: pointer;
  user-select: none;
}

.dropdown-item:hover {
  background-color: #f5f5f5;
}

@media (max-width: 768px) {
  .navbar-inner {
    padding: 12px 14px;
    gap: 8px;
  }

  .brand {
    gap: 8px;
  }

  .ut-image {
    max-width: 40px;
  }

  .title-text .sub {
    font-size: 12px;
  }

  .title-text .main {
    font-size: 13px;
    white-space: nowrap;
  }

  .nav-links {
    gap: 4px;
  }

  .nav-btn {
    font-size: 13px;
    padding: 4px 6px;
    white-space: nowrap;
  }

  .user-profile {
    font-size: 13px;
    white-space: nowrap;
  }
}

@media (max-width: 510px) {
  /* order 是幫每個區域發號碼牌 */

  .navbar-inner {
    flex-wrap: wrap;
    gap: 10px 8px;
    box-sizing: border-box;
    padding: 6px 16px;
  }

  .brand {
    order: 1;
    gap: 8px;
  }

  .ut-image {
    max-width: 45px;
  }

  .title-text .sub {
    font-size: 13px;
  }

  .title-text .main {
    font-size: 15px;
  }

  .user-menu-wrapper {
    order: 2;
  }

  .user-profile {
    font-size: 14px;
    white-space: nowrap;
  }

  .nav-links {
    order: 3;
    flex: none;
    width: 100%;
    padding-top: 6px;
    border-top: 1px solid #eee;
    gap: 12px;

  }

  .nav-btn {
    font-size: 14px;
    padding: 3px 8px;
    white-space: nowrap;
  }
}
</style>