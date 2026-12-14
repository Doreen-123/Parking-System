import { createRouter, createWebHashHistory } from 'vue-router'

// 引入所有頁面元件
import Login from '../views/Login.vue'
import Home from '../views/Home.vue'
import Apply from '../views/Apply.vue'
import Records from '../views/Records.vue'
import ParkingStatus from '../views/ParkingStatus.vue'
import Admin from '../views/Admin.vue'

const routes = [
  { path: '/', redirect: '/login' }, 
  { path: '/login', name: 'Login', component: Login },

  // 使用者看到的
  { path: '/home', name: 'Home', component: Home, meta: { role: 'user'} },
  { path: '/apply', name: 'Apply', component: Apply, meta: { role: 'user'} },
  { path: '/records', name: 'Records', component: Records, meta: { role: 'user'} },
  { path: '/status', name: 'Status', component: ParkingStatus, meta: { role: 'user'} },

  // 審核者看到的
  { path: '/admin', name: 'Admin', component: Admin, meta: { role: 'admin'} }
]

const router = createRouter({
  history: createWebHashHistory(), // 避開 GitHub Pages 重新整理 404 錯誤
  routes
})

router.beforeEach((to, from, next) => {
  const role = localStorage.getItem('role')

  // 還沒登入，不能進去
  if(to.meta.role && !role) {
    next('/login')
  }else if(to.meta.role && to.meta.role !== role) {
    next(role === 'admin' ? '/admin' : '/home')
  }else if(to.path === '/login' && role) {
    next(role === 'admin' ? '/admin' : '/home')
  }else {
    next()
  }
})

export default router