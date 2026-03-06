<script setup lang="ts">
// 导入必要的组件和工具
import { Icon } from '@iconify/vue'  // 图标组件
import Recently from './recently.vue'  // 播放列表组件
import { useAudioPlayer } from '@/hooks/useAudioPlayer'  // 音频播放器自定义hook
import { computed, ref } from 'vue'  // Vue响应式API

// 从音频播放器hook中解构所需方法和状态
const { volume, setVolume, setPlayMode } = useAudioPlayer()

/**
 * 计算当前是否静音
 * @returns {boolean} 静音状态
 */
const isMuted = computed(() => volume.value === 0)

/**
 * 切换静音/非静音状态
 * - 静音时：恢复到50%音量
 * - 非静音时：设置为0音量（静音）
 */
const toggleVolume = () => {
  setVolume(isMuted.value ? 0.5 : 0)
}

/**
 * 播放模式配置对象
 * 包含四种播放模式：顺序播放、随机播放、列表循环、单曲循环
 */
const playModes = {
  order: {
    icon: 'ri:order-play-line',
    next: 'shuffle',
    tooltip: '顺序播放'
  },
  shuffle: {
    icon: 'ri:shuffle-line',
    next: 'loop',
    tooltip: '随机播放'
  },
  loop: {
    icon: 'ri:repeat-2-line',
    next: 'single',
    tooltip: '列表循环'
  },
  single: {
    icon: 'ri:repeat-one-line',
    next: 'order',
    tooltip: '单曲循环'
  }
}

// 当前播放模式，默认为顺序播放
const currentMode = ref('order')

/**
 * 切换播放模式
 * 1. 获取下一个播放模式
 * 2. 更新当前模式
 * 3. 调用音频播放器的模式设置方法
 */
const togglePlayMode = () => {
  const nextMode = playModes[currentMode.value].next
  currentMode.value = nextMode
  setPlayMode(nextMode)
}
</script>
<template>
  <!-- 右侧控制区域容器 -->
  <div class="right-controls">
    <!-- 播放模式切换按钮 -->
    <div class="play-mode-wrapper">
      <el-tooltip :content="playModes[currentMode].tooltip" placement="top" effect="dark">
        <button class="control-btn" @click="togglePlayMode">
          <Icon :icon="playModes[currentMode].icon" class="icon" />
        </button>
      </el-tooltip>
    </div>
    <!-- 静音切换按钮 -->
    <button class="control-btn volume-btn" @click="toggleVolume">
      <Icon :icon="isMuted ? 'ic:round-volume-off' : 'ic:round-volume-up'" class="icon" />
    </button>
    <!-- 音量控制滑块 -->
    <el-slider 
      v-model="volume" 
      :show-tooltip="false" 
      @change="setVolume" 
      class="volume-slider" 
      size="small" 
      :max="100" 
    />
    <!-- 播放列表组件 -->
    <Recently />
  </div>
</template>
<style>
/* 右侧控制区域容器样式 */
.right-controls {
  display: flex;
  align-items: center;
  padding-right: 1rem; /* pr-4 对应 1rem (4*0.25) */
}

/* 播放模式按钮容器 */
.play-mode-wrapper {
  display: flex;
  align-items: center;
  margin-left: 1rem; /* mx-4 对应左右各1rem */
  margin-right: 1rem;
}

/* 控制按钮通用样式 */
.control-btn {
  padding: 0.5rem; /* p-2 对应 0.5rem (2*0.25) */
  border-radius: 50%; /* rounded-full */
  width: 2.78rem; /* 固定宽度 */
  height: 2.78rem; /* 固定高度 */
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); /* 平滑过渡 */
  border: none;
  background: transparent;
  cursor: pointer;
}

/* 控制按钮悬停效果 */
.control-btn:hover {
  background-color: rgba(106, 0, 95, 0.1); /* 悬停背景色 */
  transform: scale(1.05); /* 轻微放大 */
}

/* 图标样式 */
.icon {
  width: 100%;
  height: 100%;
  color: rgba(106, 0, 95, 0.8); /* 主题色图标 */
  transition: all 0.3s ease;
}

/* 音量滑块样式 */
.volume-slider {
  width: 6rem !important; /* !w-24 对应 6rem (24*0.25) */
  margin-right: 1rem; /* mr-4 对应 1rem */
}

/* 隐藏滑块按钮 */
.el-slider__button-wrapper {
  display: none !important;
}

/* 音量滑块已选择部分（指定紫色） */
.el-slider__bar {
  background-color: rgb(106, 0, 95) !important;
}

/* 音量滑块未选择部分（浅紫色） */
.el-slider__runway {
  background-color: rgba(106, 0, 95, 0.2) !important;
}
</style>