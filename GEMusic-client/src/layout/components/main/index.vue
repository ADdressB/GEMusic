<template>
  <main class="main-container">
    <router-view v-slot="{ Component, route }">
      <transition name="page-fade" mode="out-in">
        <component 
          :is="Component" 
          :key="route.path"
          class="page-content"
        />
      </transition>
    </router-view>
  </main>
</template>

<style>
/* 主内容区域容器样式 */
.main-container {
  flex: 1 1 0%;  /* 占据剩余空间 */
  overflow-x: hidden;  /* 隐藏水平滚动条 */
  background-color: var(--theme-bg-color);  /* 使用主题背景色变量 */
}

/* 页面内容样式 */
.page-content {
  width: 100%;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

/* 路由切换过渡动画 */
.page-fade-enter-active,
.page-fade-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.page-fade-enter-from {
  opacity: 0;
  transform: translateX(20px);
}

.page-fade-leave-to {
  opacity: 0;
  transform: translateX(-20px);
}

.page-fade-enter-to,
.page-fade-leave-from {
  opacity: 1;
  transform: translateX(0);
}
</style>