<script setup lang="ts">
/**
 * 头部导航组件
 * 包含Logo、主导航菜单、搜索框和用户头像
 */

// Vue核心API导入
import { ref, watch } from 'vue'
// Vue Router导入
import { useRoute, useRouter } from 'vue-router'
// 图标组件导入
import { Icon } from '@iconify/vue'
// 用户头像组件导入
import Avatar from './components/avatar.vue'

/** 路由实例 - 用于获取当前路由信息 */
const route = useRoute()

/** 路由导航实例 - 用于页面跳转 */
const router = useRouter()

/** 搜索框输入的文本 - 双向绑定到搜索输入框 */
const searchText = ref('')

/**
 * 监听路由参数变化
 * 当路由中包含query参数时，同步到搜索框
 */
watch(
  () => route.query, // 监听源：路由查询参数
  (newValue) => {
    if (newValue.query) {
      searchText.value = newValue.query as string
    }
  },
  { immediate: true } // 立即执行一次监听回调
)
</script>
<template>
  <!-- 头部导航容器 - 应用的顶部导航栏 -->
  <header class="header-container">
    <!-- Logo按钮 - 点击返回首页 -->
    <button class="logo-button" @click="router.push('/')">
      <img src="@/assets/gem.png" alt="GEMusic Logo" class="logo-image" /> 
      <span class="logo-text">GEMusic</span>
    </button>

    <!-- 主导航菜单 - 包含应用主要页面入口 -->
    <ul class="ul-container">
      <li class="li-container">
        <button @click="router.push('/')" class="nav-button">首页</button>
      </li>
      <li class="li-container">
        <button @click="router.push('/artist')" class="nav-button">歌手</button>
      </li>
      <li class="li-container">
        <button @click="router.push('/playlist')" class="nav-button">歌单</button>
      </li>
      <li class="li-container">
        <button @click="router.push('/user')" class="nav-button">用户</button>
      </li>
      <li class="li-container">
        <button @click="router.push('/like')" class="nav-button">喜欢</button>
      </li>
    </ul>

    <!-- 搜索区域 - 提供歌曲搜索功能 -->
    <div class="search-theme-container">
      <div class="search-container">
        <!-- 搜索图标 - 美化搜索框 -->
        <Icon
          icon="mdi:magnify"
          class="search-icon"
        />
        <!-- 搜索输入框 - 绑定searchText变量，回车触发搜索 -->
        <input
          v-model="searchText"
          type="text"
          class="search-input search-bg"
          placeholder="只能搜索单曲哦ฅ՞•ﻌ•՞ฅ"
          @keyup.enter="router.push('/library?query=' + searchText)"
        />
      </div>
    </div>
    
    <!-- 用户头像区域 - 显示用户头像和相关操作 -->
    <div class="avatar-container">
      <Avatar />
    </div>
  </header>
</template>

<style scoped>
/**
 * 头部导航样式定义
 * 包含导航栏整体布局、Logo、菜单项、搜索框和头像区域样式
 */

/* 头部容器样式 - 定义导航栏基础布局和外观 */
.header-container {
  border-bottom: 1px solid rgba(106, 0, 95, 0.4);
  display: flex;
  align-items: center;
  height: 88px;
  overflow: hidden;
  background: linear-gradient(90deg, 
    rgba(106, 0, 95, 0.98) 0%, 
    rgba(106, 0, 95, 0.85) 50%, 
    rgba(106, 0, 95, 0.7) 100%);
  backdrop-filter: blur(20px);
  padding: 0 1.5rem; /* 减小左右内边距 */
  box-shadow: 
    0 8px 32px rgba(106, 0, 95, 0.4),
    0 2px 8px rgba(106, 0, 95, 0.25);
  transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
  position: relative;
  z-index: 1000;
  justify-content: space-between; /* 添加均匀分布 */
  max-width: 100vw; /* 限制最大宽度为视口宽度 */
  box-sizing: border-box; /* 包含内边距和边框在宽度内 */
}

.header-container::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(90deg, 
    rgba(255, 255, 255, 0.08) 0%, 
    rgba(255, 255, 255, 0.04) 50%, 
    rgba(255, 255, 255, 0.02) 100%);
  pointer-events: none;
  z-index: -1;
}

/* Logo按钮样式 - 定义Logo区域的布局和样式 */
.logo-button {
  display: flex;
  align-items: center;
  gap: 0.5rem; /* 减小间距 */
  background: transparent;
  border: none;
  padding: 0.5rem 0.75rem; /* 进一步减小内边距 */
  border-radius: 16px;
  cursor: pointer;
  transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
  flex-shrink: 0;
  position: relative;
  overflow: hidden;
  min-width: 120px; /* 进一步减小最小宽度 */
}

.logo-button::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
  transition: left 0.6s ease;
}

.logo-button:hover::before {
  left: 100%;
}

/* Logo按钮悬停效果 - 鼠标悬停时的视觉反馈 */
.logo-button:hover {
  background-color: rgba(255, 255, 255, 0.15);
  transform: translateY(-2px);
  box-shadow: 
    0 8px 24px rgba(165, 102, 191, 0.3),
    0 4px 12px rgba(255, 255, 255, 0.1);
}

/* Logo图片样式 - 设置Logo图标的尺寸 */
.logo-image {
  width: 52px;
  height: 52px;
  object-fit: contain;
  filter: brightness(1.1) invert(0);
  transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.logo-button:hover .logo-image {
  transform: scale(1.15) rotate(5deg);
  filter: brightness(1.2) invert(0);
}

/* Logo文字样式 - 设置Logo文字的外观和布局 */
.logo-text {
  font-size: 1.9rem;
  font-weight: 800;
  color: rgba(255, 255, 255, 0.95);
  letter-spacing: -0.025em;
  text-shadow: 
    0 4px 12px rgba(0, 0, 0, 0.3),
    0 2px 4px rgba(165, 102, 191, 0.4);
  transition: all 0.4s ease;
}

.logo-button:hover .logo-text {
  color: white;
  text-shadow: 
    0 6px 20px rgba(0, 0, 0, 0.4),
    0 3px 8px rgba(255, 255, 255, 0.3);
  transform: translateY(-1px);
}

/* 搜索区域容器 - 搜索功能相关元素的布局容器 */
.search-theme-container {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-left: auto;
}

/* 搜索框容器 - 搜索框和搜索图标的定位容器 */
.search-container {
  position: relative;
  margin-right: 0;
}

/* 搜索图标样式 - 搜索框内的图标定位和样式 */
.search-icon {
  position: absolute;
  left: 1.25rem;
  top: 50%;
  transform: translateY(-50%);
  color: rgba(165, 102, 191, 0.7);
  font-size: 1.25rem;
  z-index: 2;
  transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
}

/* 搜索输入框样式 - 搜索输入框的基础样式和交互效果 */
.search-input {
  width: 200px; /* 进一步减小搜索框宽度 */
  font-size: 0.85rem; /* 进一步减小字体大小 */
  padding: 0.5rem 0.75rem 0.5rem 2.75rem; /* 减小上下内边距，降低高度 */
  border-radius: 28px;
  border: 2px solid rgba(255, 255, 255, 0.15);
  background: rgba(255, 255, 255, 0.95);
  color: #2d3748;
  transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
  outline: none;
  backdrop-filter: blur(15px);
  box-shadow: 0 4px 16px rgba(165, 102, 191, 0.1);
  flex-shrink: 1; /* 允许适当压缩 */
}

.search-input:focus {
  border-color: rgba(165, 102, 191, 0.4);
  background: rgba(255, 255, 255, 1);
  box-shadow: 
    0 8px 24px rgba(165, 102, 191, 0.2),
    0 4px 12px rgba(255, 255, 255, 0.1);
  transform: translateY(-2px);
}

.search-input:focus + .search-icon {
  color: rgba(165, 102, 191, 0.9);
  transform: translateY(-50%) scale(1.15);
}

.search-input::placeholder {
  color: rgba(165, 102, 191, 0.6);
  font-weight: 500;
}

/* 头像容器样式 - 头像区域的布局和样式 */
.avatar-container {
  display: flex;
  align-items: center;
  gap: 0.5rem; /* 减小间距 */
  padding: 0.5rem 0.75rem; /* 进一步减小内边距 */
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(15px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
  cursor: pointer;
  position: relative;
  overflow: hidden;
  min-width: 80px; /* 进一步减小最小宽度 */
  flex-shrink: 0;
}

.avatar-container::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
  transition: left 0.6s ease;
}

.avatar-container:hover::before {
  left: 100%;
}

.avatar-container:hover {
  background: rgba(255, 255, 255, 0.15);
  border-color: rgba(255, 255, 255, 0.25);
  box-shadow: 
    0 8px 24px rgba(165, 102, 191, 0.2),
    0 4px 12px rgba(255, 255, 255, 0.1);
  transform: translateY(-2px);
}

/* 导航菜单列表容器 - 主导航菜单的布局容器 */
.ul-container {
  display: flex;
  align-items: center;
  gap: 0;
  margin: 0 auto; /* 改为自动居中 */
  list-style: none;
  flex-shrink: 1; /* 允许适当压缩 */
  flex-wrap: nowrap; /* 防止换行 */
}

/* 导航菜单项容器 - 单个导航项的基础样式 */
.li-container {
  position: relative;
  display: flex;
  color: rgba(255, 255, 255, 0.9);
  white-space: nowrap; /* 防止文字换行 */
}

/* 导航按钮基础样式 - 导航按钮的基础外观和布局 */
.li-container .nav-button {
  color: rgba(255, 255, 255, 0.9);
  text-decoration: none;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 1.5rem; /* 增加左右内边距，让文字更宽 */
  height: 88px;
  font-size: 0.95rem; /* 稍微增大字体大小 */
  font-weight: 600;
  letter-spacing: 0.025em;
  transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
  position: relative;
  border-radius: 12px;
  margin: 0 0.05rem; /* 进一步减小外边距 */
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
  white-space: nowrap; /* 确保文字不换行 */
  min-width: 80px; /* 增加最小宽度，让文字更宽 */
  background: transparent;
  border: none;
  cursor: pointer;
  font-family: inherit;
}

/* 导航按钮悬停效果 - 导航项鼠标悬停时的视觉反馈 */
.li-container .nav-button:hover {
  background-color: rgba(255, 255, 255, 0.15);
  color: white;
  transform: translateY(-2px);
  text-shadow: 0 4px 8px rgba(0, 0, 0, 0.3);
}

/* 当前页面指示器 */
.li-container .nav-button::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 50%;
  width: 0;
  height: 3px;
  background: rgba(255, 255, 255, 0.9);
  border-radius: 2px;
  transform: translateX(-50%);
  transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.li-container .nav-button:hover::after {
  width: 70%;
  background: white;
}

/* 响应式布局 - 适配不同屏幕尺寸 */
@media (max-width: 1200px) {
  .header-container {
    padding: 0 1.25rem;
    height: 80px;
  }
  
  .ul-container {
    margin: 0 auto;
  }
  
  .search-input {
    width: 220px; /* 减小宽度 */
  }
  
  .logo-text {
    font-size: 1.6rem; /* 减小字体大小 */
  }
  
  .li-container .nav-button {
    height: 80px;
    padding: 0 1.25rem; /* 增加内边距，让文字更宽 */
    min-width: 70px; /* 增加最小宽度，让文字更宽 */
    font-size: 0.9rem; /* 减小字体大小 */
  }
  
  .logo-button {
    min-width: 140px; /* 减小最小宽度 */
    padding: 0.625rem 0.875rem; /* 进一步减小内边距 */
  }
  
  .avatar-container {
    min-width: 90px; /* 减小最小宽度 */
  }
}

@media (max-width: 1024px) {
  .header-container {
    padding: 0 1rem; /* 进一步减小内边距 */
  }
  
  .search-input {
    width: 200px; /* 进一步减小搜索框宽度 */
    font-size: 0.85rem; /* 进一步减小字体大小 */
    padding: 0.5rem 0.75rem 0.5rem 2.75rem; /* 减小上下内边距，降低高度 */
  }
  
  .logo-text {
    font-size: 1.5rem; /* 进一步减小字体大小 */
  }
  
  .li-container .nav-button {
    padding: 0 1rem; /* 增加内边距，让文字更宽 */
    min-width: 65px; /* 增加最小宽度，让文字更宽 */
    font-size: 0.85rem; /* 进一步减小字体大小 */
  }
  
  .logo-button {
    min-width: 130px; /* 进一步减小最小宽度 */
  }
  
  .avatar-container {
    min-width: 85px; /* 进一步减小最小宽度 */
  }
}

@media (max-width: 768px) {
  .header-container {
    padding: 0 0.875rem; /* 进一步减小内边距 */
    height: 72px;
  }
  
  .ul-container {
    margin: 0 auto;
    gap: 0;
  }
  
  .li-container .nav-button {
    padding: 0 0.75rem; /* 进一步减小内边距 */
    height: 72px;
    font-size: 0.8rem; /* 进一步减小字体大小 */
    min-width: 50px; /* 进一步减小最小宽度 */
  }
  
  .search-input {
    width: 160px; /* 进一步减小宽度 */
    font-size: 0.8rem; /* 进一步减小字体大小 */
    padding: 0.5rem 0.75rem 0.5rem 2.5rem; /* 减小上下内边距，降低高度 */
  }
  
  .search-icon {
    left: 0.875rem; /* 调整图标位置 */
    font-size: 1rem;
  }
  
  .logo-button {
    padding: 0.5rem 0.75rem; /* 进一步减小内边距 */
    min-width: 120px; /* 进一步减小最小宽度 */
  }
  
  .logo-image {
    width: 40px; /* 进一步减小图片大小 */
    height: 40px;
    object-fit: contain;
    filter: brightness(1.1) invert(0);
    transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
  }
  
  .logo-text {
    font-size: 1.4rem; /* 进一步减小字体大小 */
  }
  
  .avatar-container {
    padding: 0.375rem;
    border-radius: 16px;
    min-width: 80px; /* 进一步减小最小宽度 */
  }
}

@media (max-width: 480px) {
  .header-container {
    padding: 0 0.625rem; /* 进一步减小内边距 */
    height: 64px;
  }
  
  .ul-container {
    margin: 0 auto;
    gap: 0;
  }
  
  .li-container .nav-button {
    padding: 0 0.625rem; /* 进一步减小内边距 */
    height: 64px;
    font-size: 0.75rem; /* 进一步减小字体大小 */
    min-width: 45px; /* 进一步减小最小宽度 */
  }
  
  .search-input {
    width: 120px; /* 进一步减小宽度 */
    font-size: 0.75rem; /* 进一步减小字体大小 */
    padding: 0.5rem 0.625rem 0.5rem 2.25rem; /* 进一步减小内边距 */
  }
  
  .search-icon {
    left: 0.625rem; /* 调整图标位置 */
    font-size: 0.9rem;
  }
  
  .logo-button {
    padding: 0.375rem 0.625rem; /* 进一步减小内边距 */
    gap: 0.5rem;
    min-width: 100px; /* 进一步减小最小宽度 */
  }
  
  .logo-image {
    width: 32px; /* 进一步减小图片大小 */
    height: 32px;
  }
  
  .logo-text {
    font-size: 1.2rem; /* 进一步减小字体大小 */
  }
  
  .avatar-container {
    padding: 0.25rem;
    border-radius: 12px;
    min-width: 70px; /* 进一步减小最小宽度 */
  }
}
</style>