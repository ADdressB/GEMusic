<template>
  <!-- 渐变背景容器 -->
  <div class="gradient-bg">
    <!-- SVG 滤镜定义，用于创建水滴效果 -->
    <svg xmlns="http://www.w3.org/2000/svg">
      <defs>
        <!-- Goo 滤镜：创建粘性液体效果 -->
        <filter id="goo">
          <!-- 高斯模糊效果 -->
          <feGaussianBlur in="SourceGraphic" stdDeviation="10" result="blur" />
          <!-- 颜色矩阵：增强模糊效果的不透明度 -->
          <feColorMatrix
            in="blur"
            mode="matrix"
            values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -8"
            result="goo"
          />
          <!-- 混合原始图形和处理后的效果 -->
          <feBlend in="SourceGraphic" in2="goo" />
        </filter>
      </defs>
    </svg>
    <!-- 渐变圆圈容器 -->
    <div class="gradients-container">
      <!-- 5个不同颜色的渐变圆圈和1个交互圆圈 -->
      <div class="g1"></div>  <!-- 深紫渐变圆圈 -->
      <div class="g2"></div>  <!-- 中黄渐变圆圈 -->
      <div class="g3"></div>  <!-- 浅紫渐变圆圈 -->
      <div class="g4"></div>  <!-- 深黄渐变圆圈 -->
      <div class="g5"></div>  <!-- 中紫渐变圆圈 -->
      <div class="interactive"></div>  <!-- 交互渐变区域 -->
    </div>
  </div>
</template>
<style lang="scss">
:root {
  /* 背景颜色变量定义 */
  /* 基础背景渐变：从深紫到浅黄（水平方向） */
  --color-bg1: #9333ea; /* 深紫 */
  --color-bg2: #fde68a; /* 浅黄 */
  
  /* 径向渐变元素颜色（紫色系 + 黄色系） */
  --color1: 147, 51, 234; /* 深紫 RGB */
  --color2: 251, 191, 36; /* 中黄 RGB */
  --color3: 192, 132, 252; /* 浅紫 RGB */
  --color4: 217, 119, 6; /* 深黄 RGB */
  --color5: 168, 85, 247; /* 中紫 RGB */
  --color-interactive: 253, 230, 138; /* 浅黄 RGB */
  
  /* 动画配置变量 */
  --circle-size: 80%; /* 渐变圆圈大小 */
  --blending: hard-light; /* 颜色混合模式 */
}

/* 基础背景样式 */
.gradient-bg {
  background: linear-gradient(90deg, var(--color-bg1), var(--color-bg2));
  /* 可选：添加中间色使渐变更柔和 */
  /* background: linear-gradient(90deg, var(--color-bg1), #c084fc, #fbbf24, var(--color-bg2)); */
}

/* 圆形运动动画 */
@keyframes moveInCircle {
  0% {
    transform: rotate(0deg);
  }
  50% {
    transform: rotate(180deg);
  }
  100% {
    transform: rotate(360deg);
  }
}

/* 垂直运动动画 */
@keyframes moveVertical {
  0% {
    transform: translateY(-50%);
  }
  50% {
    transform: translateY(50%);
  }
  100% {
    transform: translateY(-50%);
  }
}

/* 水平运动动画 */
@keyframes moveHorizontal {
  0% {
    transform: translateX(-50%) translateY(-10%);
  }
  50% {
    transform: translateX(50%) translateY(10%);
  }
  100% {
    transform: translateX(-50%) translateY(-10%);
  }
}

.gradient-bg {
  /* 全屏覆盖 */
  width: 100%;
  height: 100%;
  position: absolute;
  overflow: hidden;
  background: linear-gradient(90deg, var(--color-bg1), var(--color-bg2));
  top: 0;
  left: 0;

  /* SVG 滤镜元素定位 */
  svg {
    position: fixed;
    top: 0;
    left: 0;
    width: 0;
    height: 0;
  }

  /* 渐变圆圈容器，应用 goo 滤镜和模糊效果 */
  .gradients-container {
    filter: url(#goo) blur(40px);
    width: 100%;
    height: 100%;
  }

  /* 深紫色渐变圆圈 - 垂直运动 */
  .g1 {
    position: absolute;
    background: radial-gradient(
        circle at center,
        rgba(var(--color1), 0.8) 0,
        rgba(var(--color1), 0) 50%
      )
      no-repeat;
    mix-blend-mode: var(--blending);

    width: var(--circle-size);
    height: var(--circle-size);
    top: calc(50% - var(--circle-size) / 2);
    left: calc(50% - var(--circle-size) / 2);

    transform-origin: center center;
    animation: moveVertical 30s ease infinite;

    opacity: 1;
  }

  /* 中黄色渐变圆圈 - 反向圆形运动 */
  .g2 {
    position: absolute;
    background: radial-gradient(
        circle at center,
        rgba(var(--color2), 0.8) 0,
        rgba(var(--color2), 0) 50%
      )
      no-repeat;
    mix-blend-mode: var(--blending);

    width: var(--circle-size);
    height: var(--circle-size);
    top: calc(50% - var(--circle-size) / 2);
    left: calc(50% - var(--circle-size) / 2);

    transform-origin: calc(50% - 400px);
    animation: moveInCircle 20s reverse infinite;

    opacity: 1;
  }

  /* 浅紫色渐变圆圈 - 正向圆形运动 */
  .g3 {
    position: absolute;
    background: radial-gradient(
        circle at center,
        rgba(var(--color3), 0.8) 0,
        rgba(var(--color3), 0) 50%
      )
      no-repeat;
    mix-blend-mode: var(--blending);

    width: var(--circle-size);
    height: var(--circle-size);
    top: calc(50% - var(--circle-size) / 2 + 200px);
    left: calc(50% - var(--circle-size) / 2 - 500px);

    transform-origin: calc(50% + 400px);
    animation: moveInCircle 40s linear infinite;

    opacity: 1;
  }

  /* 深黄色渐变圆圈 - 水平运动 */
  .g4 {
    position: absolute;
    background: radial-gradient(
        circle at center,
        rgba(var(--color4), 0.8) 0,
        rgba(var(--color4), 0) 50%
      )
      no-repeat;
    mix-blend-mode: var(--blending);

    width: var(--circle-size);
    height: var(--circle-size);
    top: calc(50% - var(--circle-size) / 2);
    left: calc(50% - var(--circle-size) / 2);

    transform-origin: calc(50% - 200px);
    animation: moveHorizontal 40s ease infinite;

    opacity: 0.7;
  }

  /* 中紫色渐变圆圈 - 大尺寸圆形运动 */
  .g5 {
    position: absolute;
    background: radial-gradient(
        circle at center,
        rgba(var(--color5), 0.8) 0,
        rgba(var(--color5), 0) 50%
      )
      no-repeat;
    mix-blend-mode: var(--blending);

    /* 两倍大小的圆圈 */
    width: calc(var(--circle-size) * 2);
    height: calc(var(--circle-size) * 2);
    top: calc(50% - var(--circle-size));
    left: calc(50% - var(--circle-size));

    transform-origin: calc(50% - 800px) calc(50% + 200px);
    animation: moveInCircle 20s ease infinite;

    opacity: 1;
  }

  /* 交互渐变区域 */
  .interactive {
    position: absolute;
    background: radial-gradient(
        circle at center,
        rgba(var(--color-interactive), 0.8) 0,
        rgba(var(--color-interactive), 0) 50%
      )
      no-repeat;
    mix-blend-mode: var(--blending);

    /* 更大的区域覆盖 */
    width: 100%;
    height: 100%;
    top: -50%;
    left: -50%;

    opacity: 0.7;
  }
}
</style>
