<template>
  <div class="lyric-display-container">
    <!-- 歌词标题 -->
    <div class="lyric-header">
      <h3 class="section-title">歌词</h3>
    </div>
    
    <!-- 歌词内容区域 -->
    <div v-if="!noLyric" class="lyrics-content">
      <div 
        v-for="(line, index) in lyricToShow" 
        :key="index"
        class="lyric-line"
        :class="{ 'highlight': highlightLyricIndex === index }"
        @click.stop="clickLyricLine(line.time)"
      >
        <div class="lyric-content">
          <span>{{ line.contents[0] }}</span>
          <br v-if="line.contents[1]" />
          <span v-if="line.contents[1]" class="translation">{{ line.contents[1] }}</span>
        </div>
      </div>
    </div>
    
    <!-- 无歌词提示 -->
    <div v-else class="no-lyric">
      <el-empty description="暂无歌词" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { lyricParser } from '@/utils/lyricParser'
import { useAudioPlayer } from '@/hooks/useAudioPlayer'
import { getLyric } from '@/api/music'

interface ParsedLyric {
  rawTime: string
  time: number
  content: string
}

interface LyricLine {
  time: number
  content: string
  contents: string[]
}

const { currentTrack, currentTime, seek } = useAudioPlayer()

const lyric = ref<ParsedLyric[]>([])
const tlyric = ref<ParsedLyric[]>([])
const romalyric = ref<ParsedLyric[]>([])
const highlightLyricIndex = ref(-1)
const lyricsInterval = ref<NodeJS.Timeout | null>(null)

const noLyric = computed(() => lyric.value.length === 0)

const lyricWithTranslation = computed(() => {
  let ret: LyricLine[] = []
  
  const lyricFiltered = lyric.value.filter(({ content }) => Boolean(content))
  
  if (lyricFiltered.length) {
    lyricFiltered.forEach(l => {
      const { rawTime, time, content } = l
      const lyricItem: LyricLine = { time, content, contents: [content] }
      
      const sameTimeTLyric = tlyric.value.find(
        ({ rawTime: tLyricRawTime }) => tLyricRawTime === rawTime
      )
      
      if (sameTimeTLyric) {
        const { content: tLyricContent } = sameTimeTLyric
        if (content) {
          lyricItem.contents.push(tLyricContent)
        }
      }
      
      ret.push(lyricItem)
    })
  } else {
    ret = lyricFiltered.map(({ time, content }) => ({
      time,
      content,
      contents: [content],
    }))
  }
  
  return ret
})

const lyricToShow = computed(() => lyricWithTranslation.value)

const getLyricData = async (songId: string, songName: string, artist: string) => {
  try {
    console.log('开始获取歌词，歌曲:', songName, '歌手:', artist, 'ID:', songId)
    
    const res = await getLyric({
      id: songId,
      name: songName,
      artist: artist,
      album: '',
      cover: '',
      duration: 0,
      source: 'netease',
    })
    
    console.log('getLyric返回结果:', res)
    
    if (res.code !== 0 || !res.data?.lyric) {
      console.log('未获取到歌词, code:', res.code, 'data:', res.data)
      lyric.value = []
      tlyric.value = []
      romalyric.value = []
      return false
    }
    
    const lyricText = res.data.lyric
    const tlyricText = res.data.tlyric || ''
    
    console.log('歌词内容长度:', lyricText.length, '前100字符:', lyricText.substring(0, 100))
    
    const lyricData = {
      lrc: { lyric: lyricText },
      tlyric: { lyric: tlyricText },
    }
    
    const parsed = lyricParser(lyricData)
    console.log('解析后歌词行数:', parsed.lyric.length)
    
    let filteredLyric = parsed.lyric.filter(
      (l: ParsedLyric) => !/^作(词|曲)\s*(:|：)\s*无$/.exec(l.content)
    )
    
    let includeAM = filteredLyric.length <= 10 && 
      filteredLyric.map((l: ParsedLyric) => l.content).includes('纯音乐，请欣赏')
    
    if (includeAM) {
      const reg = /^作(词|曲)\s*(:|：)\s*/
      const author = artist
      filteredLyric = filteredLyric.filter((l: ParsedLyric) => {
        const regExpArr = l.content.match(reg)
        return !regExpArr || l.content.replace(regExpArr[0], '') !== author
      })
    }
    
    if (filteredLyric.length === 1 && includeAM) {
      lyric.value = []
      tlyric.value = []
      romalyric.value = []
      return false
    } else {
      lyric.value = filteredLyric
      tlyric.value = parsed.tlyric
      romalyric.value = parsed.romalyric
      return true
    }
  } catch (error) {
    console.error('获取歌词失败:', error)
    lyric.value = []
    tlyric.value = []
    romalyric.value = []
    return false
  }
}

watch(() => currentTrack.value.id, async (newId) => {
  if (newId) {
    await getLyricData(
      currentTrack.value.id,
      currentTrack.value.title,
      currentTrack.value.artist
    )
  }
}, { immediate: true })

const updateLyricHighlight = (progress: number) => {
  const oldHighlightLyricIndex = highlightLyricIndex.value
  
  highlightLyricIndex.value = lyric.value.findIndex((l, index) => {
    const nextLyric = lyric.value[index + 1]
    return (
      progress >= l.time && (nextLyric ? progress < nextLyric.time : true)
    )
  })
  
  // 滚动到当前歌词位置
  if (oldHighlightLyricIndex !== highlightLyricIndex.value) {
    const lyricElement = document.querySelector(`.lyric-line:nth-child(${highlightLyricIndex.value + 1})`)
    if (lyricElement) {
      lyricElement.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      })
    }
  }
}

// 监听播放时间变化，同步歌词高亮
watch(currentTime, (newTime) => {
  updateLyricHighlight(newTime)
})

const clickLyricLine = (time: number) => {
  // 防止选中文字时触发跳转
  if (window.getSelection()?.toString().length === 0) {
    seek(time)
  }
}

// 组件挂载和卸载
onMounted(() => {
  // 设置歌词同步定时器
  lyricsInterval.value = setInterval(() => {
    updateLyricHighlight(currentTime.value)
  }, 100)
})

onUnmounted(() => {
  if (lyricsInterval.value) {
    clearInterval(lyricsInterval.value)
  }
})
</script>

<style lang="scss" scoped>
.lyric-display-container {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 15px;
  height: 100%;
  overflow: hidden;
  box-sizing: border-box;
}

.lyric-header {
  .section-title {
    margin: 0;
    font-size: 18px;
    font-weight: 600;
    color: #333;
    border-bottom: 2px solid #7851a9;
    padding-bottom: 8px;
  }
}

.lyrics-content {
  flex: 1;
  overflow-y: auto;
  padding-right: 10px;
  
  &::-webkit-scrollbar {
    width: 6px;
  }
  
  &::-webkit-scrollbar-track {
    background: rgba(120, 81, 169, 0.1);
    border-radius: 3px;
  }
  
  &::-webkit-scrollbar-thumb {
    background: rgba(120, 81, 169, 0.3);
    border-radius: 3px;
    
    &:hover {
      background: rgba(120, 81, 169, 0.5);
    }
  }
}

.lyric-line {
  padding: 12px 0;
  cursor: pointer;
  transition: all 0.3s ease;
  border-radius: 8px;
  
  &:hover {
    background: rgba(120, 81, 169, 0.05);
  }
  
  &.highlight {
    color: #7851a9;
    font-weight: 600;
    transform: scale(1.02);
    background: rgba(120, 81, 169, 0.1);
    
    .lyric-content {
      font-size: 16px;
    }
  }
}

.lyric-content {
  text-align: center;
  line-height: 1.6;
  font-size: 14px;
  color: #666;
  
  .translation {
    font-size: 12px;
    color: #999;
    font-style: italic;
  }
}

.no-lyric {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #999;
}

// 响应式设计
@media (max-width: 768px) {
  .lyric-display-container {
    height: 300px;
    padding: 15px;
  }
  
  .lyric-line {
    padding: 8px 0;
    
    &.highlight .lyric-content {
      font-size: 14px;
    }
  }
  
  .lyric-content {
    font-size: 13px;
    
    .translation {
      font-size: 11px;
    }
  }
}
</style>