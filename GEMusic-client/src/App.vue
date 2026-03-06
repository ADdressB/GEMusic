<script setup lang="ts">
/**
 * 导入默认布局组件
 * DefaultLayout 是应用的主布局容器，包含了头部、主体、底部等区域
 */
import DefaultLayout from '@/layout/index.vue'
import { AudioPlayer } from '@/hooks/useAudioPlayer'
import { provide } from 'vue'

// 创建全局音频播放器实例
const audioPlayer = AudioPlayer()

// 提供全局音频播放器给所有子组件
provide('audioPlayer', audioPlayer)
</script>

<template>
  <!-- 根组件模板 -->
  <!-- 使用默认布局组件作为应用的整体结构 -->
  <DefaultLayout />
</template>
