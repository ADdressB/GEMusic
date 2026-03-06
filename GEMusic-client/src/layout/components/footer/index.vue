<script setup lang="ts">
// 导入底部控制栏各部分组件
import Left from './components/left.vue'   // 左侧：歌曲信息展示
import Center from './components/center.vue' // 中间：播放控制区域
import Right from './components/right.vue'   // 右侧：音量和其他控制

// 导入歌曲详情抽屉组件
import DrawerMusic from '@/components/DrawerMusic/index.vue'

// 控制歌曲详情抽屉的显示状态
import { ref } from 'vue'
const showDrawerMusic = ref(false)

// 提供showDrawerMusic给子组件
import { provide } from 'vue'
provide('showDrawerMusic', showDrawerMusic)
</script>

<template>
  <!-- 底部播放控制栏容器 -->
  <footer class="footer-container">
    <!-- 左侧：歌曲封面和歌曲名称 -->
    <Left />
    <!-- 中间：播放控制区 -->
    <Center />
    <!-- 右侧：历史播放和音量控制 -->
    <Right />
  </footer>
  
  <!-- 歌曲详情抽屉组件 - 移到footer外部，实现真正的全屏显示 -->
  <DrawerMusic v-model="showDrawerMusic" />
</template>

<style>
/* 底部播放控制栏容器样式 */
.footer-container {
  border-top: 1px solid rgba(106, 0, 95, 0.1); /* 使用主题色边框 */
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: 0 -4px 20px rgba(106, 0, 95, 0.08); /* 更柔和的阴影 */
  background: rgba(255, 255, 255, 0.95); /* 半透明白色背景 */
  backdrop-filter: blur(20px); /* 毛玻璃效果 */
  padding: 0.75rem 1.5rem; /* 增加内边距 */
  position: relative;
  z-index: 100;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); /* 平滑过渡 */
}

/* 悬停效果 */
.footer-container:hover {
  box-shadow: 0 -8px 32px rgba(106, 0, 95, 0.12); /* 悬停时增强阴影 */
  border-top-color: rgba(106, 0, 95, 0.2); /* 悬停时边框变深 */
}
</style>