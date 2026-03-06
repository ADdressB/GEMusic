<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useFavoriteStore } from '@/stores/modules/favorite'
import { computed } from 'vue'

const router = useRouter()
const favoriteStore = useFavoriteStore()

const favoriteCount = computed(() => favoriteStore.songs.length)
</script>

<template>
  <div class="user-actions">
    <button class="action-btn" @click="router.push('/like')">
      <icon-mdi:heart class="action-icon" />
      <span class="action-text">收藏</span>
      <span v-if="favoriteCount > 0" class="badge">{{ favoriteCount }}</span>
    </button>
    
    <button class="action-btn" @click="router.push('/settings')">
      <icon-mdi:cog class="action-icon" />
      <span class="action-text">设置</span>
    </button>
  </div>
</template>

<style scoped>
.user-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.action-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.95);
  border: 1px solid rgba(99, 6, 95, 0.15);
  color: rgb(99, 6, 95);
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
}

.action-btn:hover {
  background: rgba(99, 6, 95, 0.08);
  border-color: rgba(99, 6, 95, 0.3);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(99, 6, 95, 0.15);
}

.action-icon {
  font-size: 18px;
}

.action-text {
  display: none;
}

.badge {
  position: absolute;
  top: -4px;
  right: -4px;
  background: rgb(99, 6, 95);
  color: white;
  font-size: 10px;
  font-weight: 600;
  padding: 2px 6px;
  border-radius: 10px;
  min-width: 18px;
  text-align: center;
}

@media (min-width: 640px) {
  .action-text {
    display: inline;
  }
}
</style>
