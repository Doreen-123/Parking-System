<script setup>
import { useRoute } from 'vue-router'
import Navbar from './components/Navbar.vue'

const route = useRoute()
</script>

<template>
  <div class="app-container">
    <Navbar v-if="route.path !== '/login'" />
    <!-- 頁面切換內容呈現區 -->
    <main class="main-body">
      <router-view />
    </main>
  </div>
</template>

<style>
body {
  margin: 0;
  padding: 0;
  background-color: #F4F2EE; 
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  user-select: none;
}
.main-body {
  max-width: 1080px;
  margin: 0 auto;
  padding: 20px;
}
</style>