<template>
  <div class="app">
    <!-- 动态背景渐变 -->
    <BackgroundGradient />
    
    <!-- 导航栏 -->
    <Navbar />
    
    <!-- 路由视图 -->
    <router-view />
  </div>
</template>

<script>
import Navbar from './components/Navbar.vue'
import BackgroundGradient from './components/BackgroundGradient.vue'

export default {
  name: 'App',
  components: {
    Navbar,
    BackgroundGradient
  }
}
</script>

<style>
.app {
  min-height: 100vh;
  position: relative;
}
</style>