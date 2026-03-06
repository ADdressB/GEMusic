<script setup lang="ts">
/* 导入布局组件 */
import Header from './components/header/index.vue' /* 头部导航组件：包含Logo、导航菜单、搜索框和用户头像 */
import Main from './components/main/index.vue'     /* 主内容区域组件：展示路由视图的容器 */
import Footer from './components/footer/index.vue' /* 底部播放控制组件：音频播放控制和进度显示 */
import BG from './components/bg/index.vue'         /* 背景组件：动态渐变背景效果 */
</script>


<template>
  <!-- 背景组件：置于底层的动态渐变背景 -->
  <BG />
  
  <!-- 应用外层容器：绝对定位全屏容器 -->
  <div class="app-outer-container">
    <!-- 应用内层容器：包含所有可见内容并应用模糊背景效果 -->
    <div class="app-inner-container">
      <!-- 头部导航组件：顶部固定导航栏 -->
      <Header />
      
      <!-- 主内容区域包装器：自适应高度的内容区 -->
      <div class="main-content-wrapper">
        <!-- 主内容区域组件：承载路由视图的核心区域 -->
        <Main />
      </div>
      
      <!-- 底部播放控制组件：底部固定的音频控制器 -->
      <Footer />
    </div>
  </div>
</template>

<style>
/* 全局样式重置 */
html, body {
  margin: 0;
  padding: 0;
  overflow-x: hidden;
  font-family: inherit;
}

/* 应用外层容器样式 - 全屏布局基础 */
.app-outer-container {
  position: absolute;
  width: 100%;
  display: flex;
  flex-direction: column;
  height: 100%;
}

/* 应用内层容器样式 - 内容容器 */
.app-inner-container {
  width: 100%;
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
  background-color: var(--themeBgColor); /* 使用CSS变量定义的主题背景色 */
  backdrop-filter: blur(16px); /* 半透明背景模糊效果 */
}

/* 主内容区域包装器样式 - 自适应中间区域 */
.main-content-wrapper {
  display: flex;
  flex: 1; /* 占据Header和Footer之间的剩余空间 */
  overflow: hidden;
}
</style>