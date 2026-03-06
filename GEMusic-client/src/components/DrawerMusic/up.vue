<script setup lang="ts">
import type { SongDetail } from '@/api/interface'
import { inject, type Ref } from 'vue'

const songDetail = inject<Ref<SongDetail | null>>('songDetail')


const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}


</script>

<template>
  <div class="song-detail-container">
    <div v-if="songDetail" class="song-info">
      <!-- 歌曲信息 -->
      <div class="song-info-section">
        <h3 class="section-title">歌曲信息</h3>
        <div class="song-info-grid">
          <div class="info-item">
            <span class="info-label">专辑：</span>
            {{ songDetail.album }}
          </div>
          <div class="info-item">
            <span class="info-label">发行时间：</span>
            {{ formatDate(songDetail.releaseTime) }}
          </div>
        </div>
      </div>
    </div>
    <div v-else class="empty-container">
      <el-empty description="暂无歌曲信息" />
    </div>
  </div>
</template>

<style lang="scss" scoped>
.song-detail-container {
  display: flex;
  flex-direction: column;
  gap: 15px;
  padding: 20px;
  background: rgba(255, 255, 255, 0.8);
  border-radius: 20px;
  backdrop-filter: blur(20px);
  border: 1px solid rgba(120, 81, 169, 0.1);
  box-shadow: 0 15px 35px rgba(120, 81, 169, 0.08);
  height: fit-content;
  min-height: 120px;
  box-sizing: border-box;
  
  .section-title {
    font-size: 1.4rem;
    font-weight: 600;
    color: #5a3d8a;
    margin-bottom: 12px;
    position: relative;
    text-align: center; /* 歌曲信息标题居中 */
    transition: all 0.3s ease; /* 添加过渡效果 */
    cursor: pointer;
    
    &:hover {
      transform: scale(1.05); /* hover时放大 */
      color: #7851a9; /* 颜色加深 */
    }
    
    &::after {
      content: '';
      position: absolute;
      bottom: -6px;
      left: 50%; /* 横杠居中 */
      transform: translateX(-50%); /* 横杠居中 */
      width: 50px;
      height: 3px;
      background: linear-gradient(90deg, #7851a9, #b8a2d8);
      border-radius: 2px;
      transition: all 0.3s ease; /* 横杠也添加过渡 */
    }
    
    &:hover::after {
      width: 60px; /* hover时横杠变长 */
      background: linear-gradient(90deg, #8a6bb8, #c9b8e8); /* 颜色变亮 */
    }
  }
  
  .song-info-grid {
    display: flex;
    flex-direction: column;
    align-items: center; /* 整体居中 */
    gap: 15px;
    width: 100%;
  }
  
  .info-item {
    display: flex;
    align-items: center;
    justify-content: flex-start; /* 强制左对齐 */
    gap: 10px;
    font-size: 1rem;
    color: #4a3b76;
    width: 280px; /* 固定宽度确保对齐 */
    transition: all 0.3s ease; /* 添加过渡效果 */
    cursor: pointer;
    padding: 8px 12px;
    border-radius: 8px;
    
    &:hover {
      transform: scale(1.03); /* hover时轻微放大 */
      background: rgba(120, 81, 169, 0.05); /* 添加背景色 */
      box-shadow: 0 4px 12px rgba(120, 81, 169, 0.1); /* 添加阴影 */
    }
    
    .info-label {
      font-weight: 600;
      color: #7851a9;
      min-width: 80px;
      text-align: left; /* 标签左对齐 */
      flex-shrink: 0; /* 防止标签被压缩 */
      transition: all 0.3s ease; /* 标签也添加过渡 */
    }
    
    &:hover .info-label {
      color: #8a6bb8; /* hover时标签颜色变亮 */
      transform: scale(1.02); /* 标签轻微放大 */
    }
  }
}

// 响应式设计
@media (max-width: 768px) {
  .song-detail-container {
    padding: 15px;
    gap: 12px;
    min-height: 100px;
    
    .section-title {
      font-size: 1.2rem;
    }
    
    .info-item {
      font-size: 0.9rem;
      
      .info-label {
        min-width: 70px;
      }
    }
  }
}

@media (max-height: 700px) {
  .song-detail-container {
    padding: 15px;
    gap: 10px;
    min-height: 90px;
    
    .section-title {
      font-size: 1.1rem;
      margin-bottom: 8px;
    }
    
    .info-item {
      font-size: 0.85rem;
    }
  }
}
</style>