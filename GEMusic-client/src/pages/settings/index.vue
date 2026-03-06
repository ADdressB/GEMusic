<script setup lang="ts">
import { ref } from 'vue'
import { useSettingsStore } from '@/stores/modules/settings'
import { useFavoriteStore } from '@/stores/modules/favorite'
import { ElMessage, ElMessageBox } from 'element-plus'

const settingsStore = useSettingsStore()
const favoriteStore = useFavoriteStore()

const exportData = () => {
  const data = favoriteStore.exportData()
  const blob = new Blob([data], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `gemusic-backup-${new Date().toISOString().split('T')[0]}.json`
  a.click()
  URL.revokeObjectURL(url)
  ElMessage.success('数据导出成功')
}

const importInput = ref<HTMLInputElement | null>(null)

const triggerImport = () => {
  importInput.value?.click()
}

const handleImport = (event: Event) => {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (!file) return

  const reader = new FileReader()
  reader.onload = (e) => {
    const content = e.target?.result as string
    const success = favoriteStore.importData(content)
    if (success) {
      ElMessage.success('数据导入成功')
    }
  }
  reader.readAsText(file)
  ;(event.target as HTMLInputElement).value = ''
}

const clearAllData = () => {
  ElMessageBox.confirm(
    '确定要清空所有数据吗？包括收藏的歌曲、歌单、播放记录等。此操作不可恢复！',
    '警告',
    {
      confirmButtonText: '确定清空',
      cancelButtonText: '取消',
      type: 'warning',
    }
  ).then(() => {
    favoriteStore.clearAllData()
  }).catch(() => {})
}

const clearRecentPlayed = () => {
  favoriteStore.clearRecentPlayed()
}

const handleThemeChange = (theme: 'light' | 'dark' | 'auto') => {
  settingsStore.setTheme(theme)
  ElMessage.success(`主题已切换为${theme === 'light' ? '浅色' : theme === 'dark' ? '深色' : '跟随系统'}`)
}

const handleSourceChange = (source: 'all' | 'netease' | 'qq' | 'kugou') => {
  settingsStore.setMusicSource(source)
  const sourceNames: Record<string, string> = {
    all: '全部来源',
    netease: '网易云音乐',
    qq: 'QQ音乐',
    kugou: '酷狗音乐',
  }
  ElMessage.success(`数据来源已切换为${sourceNames[source]}`)
}

const handleQualityChange = (quality: 'standard' | 'high' | 'lossless') => {
  settingsStore.setDefaultQuality(quality)
  const qualityNames: Record<string, string> = {
    standard: '标准音质',
    high: '高品质',
    lossless: '无损音质',
  }
  ElMessage.success(`音质已切换为${qualityNames[quality]}`)
}
</script>

<template>
  <div class="settings-container">
    <h1 class="page-title">设置</h1>

    <div class="settings-section">
      <h2 class="section-title">外观</h2>
      <div class="setting-item">
        <div class="setting-label">
          <icon-mdi:theme-light-dark class="setting-icon" />
          <span>主题模式</span>
        </div>
        <el-radio-group v-model="settingsStore.theme" @change="handleThemeChange">
          <el-radio-button value="light">浅色</el-radio-button>
          <el-radio-button value="dark">深色</el-radio-button>
          <el-radio-button value="auto">跟随系统</el-radio-button>
        </el-radio-group>
      </div>
    </div>

    <div class="settings-section">
      <h2 class="section-title">播放</h2>
      <div class="setting-item">
        <div class="setting-label">
          <icon-mdi:music-box class="setting-icon" />
          <span>默认音质</span>
        </div>
        <el-radio-group v-model="settingsStore.defaultQuality" @change="handleQualityChange">
          <el-radio-button value="standard">标准</el-radio-button>
          <el-radio-button value="high">高品质</el-radio-button>
          <el-radio-button value="lossless">无损</el-radio-button>
        </el-radio-group>
      </div>

      <div class="setting-item">
        <div class="setting-label">
          <icon-mdi:source-branch class="setting-icon" />
          <span>数据来源</span>
        </div>
        <el-radio-group v-model="settingsStore.musicSource" @change="handleSourceChange">
          <el-radio-button value="all">全部</el-radio-button>
          <el-radio-button value="netease">网易云</el-radio-button>
          <el-radio-button value="qq">QQ音乐</el-radio-button>
          <el-radio-button value="kugou">酷狗</el-radio-button>
        </el-radio-group>
      </div>
    </div>

    <div class="settings-section">
      <h2 class="section-title">数据管理</h2>
      <div class="setting-item">
        <div class="setting-label">
          <icon-mdi:download class="setting-icon" />
          <span>导出数据</span>
        </div>
        <el-button type="primary" @click="exportData">
          导出收藏和设置
        </el-button>
      </div>

      <div class="setting-item">
        <div class="setting-label">
          <icon-mdi:upload class="setting-icon" />
          <span>导入数据</span>
        </div>
        <el-button @click="triggerImport">
          选择备份文件
        </el-button>
        <input
          ref="importInput"
          type="file"
          accept=".json"
          style="display: none"
          @change="handleImport"
        />
      </div>

      <div class="setting-item">
        <div class="setting-label">
          <icon-mdi:history class="setting-icon" />
          <span>播放记录</span>
        </div>
        <el-button type="warning" @click="clearRecentPlayed">
          清空播放记录
        </el-button>
      </div>

      <div class="setting-item danger">
        <div class="setting-label">
          <icon-mdi:delete-forever class="setting-icon" />
          <span>清空所有数据</span>
        </div>
        <el-button type="danger" @click="clearAllData">
          清空所有数据
        </el-button>
      </div>
    </div>

    <div class="settings-section">
      <h2 class="section-title">关于</h2>
      <div class="about-info">
        <p><strong>GEMusic</strong> - 多源音乐聚合播放器</p>
        <p>数据来源：网易云音乐、QQ音乐、酷狗音乐</p>
        <p>所有数据存储在本地浏览器中，无需登录即可使用</p>
        <p class="version">版本: 2.0.0 (无后端版)</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.settings-container {
  padding: 24px;
  max-width: 800px;
  margin: 0 auto;
  min-height: 100vh;
  background: linear-gradient(135deg, #f8f5ff 0%, #f0ebf5 50%, #e6e0f2 100%);
}

.page-title {
  font-size: 32px;
  font-weight: 700;
  color: rgb(99, 6, 95);
  text-align: center;
  margin-bottom: 32px;
}

.settings-section {
  background: white;
  border-radius: 16px;
  padding: 24px;
  margin-bottom: 24px;
  box-shadow: 0 2px 12px rgba(99, 6, 95, 0.08);
}

.section-title {
  font-size: 18px;
  font-weight: 600;
  color: #2d3748;
  margin-bottom: 20px;
  padding-bottom: 12px;
  border-bottom: 1px solid #f0ebf5;
}

.setting-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 0;
  border-bottom: 1px solid #f5f5f5;
}

.setting-item:last-child {
  border-bottom: none;
}

.setting-item.danger {
  background: #fff5f5;
  margin: 0 -24px -24px;
  padding: 16px 24px;
  border-radius: 0 0 16px 16px;
}

.setting-label {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 15px;
  color: #2d3748;
}

.setting-icon {
  font-size: 20px;
  color: rgb(99, 6, 95);
}

.about-info {
  color: #666;
  line-height: 2;
}

.about-info p {
  margin: 0;
}

.version {
  margin-top: 12px;
  color: #999;
  font-size: 13px;
}
</style>
