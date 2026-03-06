import { ref, computed, inject } from 'vue'
import type { Ref, ComputedRef } from 'vue'
import { AudioStore } from '@/stores/modules/audio'
import { useFavoriteStore } from '@/stores/modules/favorite'
import { ElNotification } from 'element-plus'
import type { TrackModel, PlayMode } from '@/stores/interface'

interface AudioPlayer {
  isPlaying: Ref<boolean>
  currentTrack: ComputedRef<TrackModel>
  currentTime: Ref<number>
  duration: Ref<number>
  volume: Ref<number>
  audioElement: Ref<HTMLAudioElement | null>
  play: () => Promise<void>
  pause: () => void
  nextTrack: () => Promise<void>
  prevTrack: () => Promise<void>
  seek: (time: number) => void
  togglePlayPause: () => Promise<void>
  setVolume: (volume: number) => void
  setPlayMode: (mode: PlayMode) => void
  loadTrack: () => Promise<void>
  toggleFavorite: () => void
}

let globalAudioElement: HTMLAudioElement | null = null
let globalAudioPlayer: AudioPlayer | null = null

export const AudioPlayer = (): AudioPlayer => {
  if (globalAudioPlayer) {
    return globalAudioPlayer
  }
  
  const audioStore = AudioStore()
  const favoriteStore = useFavoriteStore()
  const audioElement = ref<HTMLAudioElement | null>(null)
  
  const isPlaying = computed({
    get: () => audioStore.isPlaying,
    set: (value) => audioStore.setAudioStore('isPlaying', value)
  })
  
  const volume = computed({
    get: () => audioStore.volume,
    set: (value) => audioStore.setAudioStore('volume', value)
  })
  
  const playMode = computed<PlayMode>({
    get: () => audioStore.playMode as PlayMode,
    set: (value) => audioStore.setAudioStore('playMode', value)
  })

  const currentTrack = computed<TrackModel>(() => audioStore.currentTrack)
  
  const currentTime = computed({
    get: () => audioStore.currentTime,
    set: (value) => audioStore.setAudioStore('currentTime', value)
  })
  
  const duration = computed({
    get: () => audioStore.duration,
    set: (value) => audioStore.setAudioStore('duration', value)
  })

  const play = async () => {
    if (!audioElement.value) {
      console.warn('play: audioElement未初始化')
      return
    }
    
    try {
      await audioElement.value.play()
      isPlaying.value = true
      
      const track = currentTrack.value
      if (track.id) {
        favoriteStore.addRecentPlayed({
          id: track.id,
          name: track.title,
          artist: track.artist,
          album: track.album,
          cover: track.cover,
          duration: track.duration,
          source: track.source,
        })
      }
    } catch (error) {
      console.error('播放失败:', error)
      isPlaying.value = false
    }
  }

  const pause = () => {
    if (!audioElement.value) {
      console.warn('pause: audioElement未初始化')
      return
    }
    audioElement.value.pause()
    isPlaying.value = false
  }

  const seek = (time: number) => {
    if (!audioElement.value) {
      console.warn('seek: audioElement未初始化')
      return
    }
    audioElement.value.currentTime = time
    currentTime.value = time
  }

  const loadTrack = async () => {
    const track = currentTrack.value
    if (!track.id) return
    
    let url = track.url
    
    if (!url) {
      url = await audioStore.loadCurrentTrackUrl() || ''
    }
    
    if (!url) {
      ElNotification({
        title: '播放失败',
        message: '无法获取歌曲播放链接',
        type: 'error',
      })
      return
    }
    
    if (audioElement.value) {
      const wasPlaying = isPlaying.value
      
      audioElement.value.src = url
      audioElement.value.load()
      audioElement.value.currentTime = 0
      currentTime.value = 0
      
      if (wasPlaying) {
        await play()
      }
    }
  }

  const nextTrack = async () => {
    audioStore.nextTrack()
    await loadTrack()
    await play()
  }

  const prevTrack = async () => {
    audioStore.prevTrack()
    await loadTrack()
    await play()
  }

  const togglePlayPause = async () => {
    if (isPlaying.value) {
      pause()
    } else {
      await play()
    }
  }

  const setVolume = (newVolume: number) => {
    if (audioElement.value) {
      volume.value = newVolume
      audioElement.value.volume = newVolume / 100
    }
  }

  const setPlayMode = (mode: PlayMode) => {
    playMode.value = mode
    audioStore.setAudioStore('playMode', mode)
    
    const modeText: Record<PlayMode, string> = {
      order: '顺序播放',
      shuffle: '随机播放',
      loop: '列表循环',
      single: '单曲循环',
    }
    
    ElNotification({
      title: '播放模式',
      message: `已切换为${modeText[mode]}`,
      type: 'success',
    })
  }

  const toggleFavorite = () => {
    const track = currentTrack.value
    if (!track.id) return
    
    const isAdded = favoriteStore.toggleSong({
      id: track.id,
      name: track.title,
      artist: track.artist,
      album: track.album,
      cover: track.cover,
      duration: track.duration,
      source: track.source,
    })
    
    audioStore.updateTrackFavorite(track.id, isAdded)
  }

  const updateTime = () => {
    if (audioElement.value) {
      currentTime.value = audioElement.value.currentTime
    }
  }

  const onLoadedMetadata = () => {
    if (audioElement.value) {
      duration.value = audioElement.value.duration
    }
  }

  const onEnded = async () => {
    if (playMode.value === 'single') {
      if (audioElement.value) {
        audioElement.value.currentTime = 0
        await play()
      }
    } else {
      await nextTrack()
    }
  }

  if (!globalAudioElement) {
    globalAudioElement = new Audio()
    
    globalAudioElement.addEventListener('timeupdate', updateTime)
    globalAudioElement.addEventListener('ended', onEnded)
    globalAudioElement.addEventListener('loadedmetadata', onLoadedMetadata)
    globalAudioElement.addEventListener('error', (e) => {
      console.error('音频加载错误:', e)
      ElNotification({
        title: '播放错误',
        message: '音频加载失败，请尝试其他歌曲',
        type: 'error',
      })
    })
    
    globalAudioElement.volume = (audioStore.volume || 50) / 100
    
    if (audioStore.currentTime > 0) {
      globalAudioElement.currentTime = audioStore.currentTime
    }
    
    if (audioStore.isPlaying) {
      globalAudioElement.play().catch(() => {
        audioStore.setAudioStore('isPlaying', false)
      })
    }
  }
  
  audioElement.value = globalAudioElement

  const audioPlayer: AudioPlayer = {
    isPlaying,
    currentTrack,
    currentTime,
    duration,
    volume,
    audioElement,
    play,
    pause,
    nextTrack,
    prevTrack,
    seek,
    togglePlayPause,
    setVolume,
    setPlayMode,
    loadTrack,
    toggleFavorite,
  }

  globalAudioPlayer = audioPlayer

  return audioPlayer
}

export const useAudioPlayer = (): AudioPlayer => {
  const audioPlayer = inject<AudioPlayer>('audioPlayer')
  if (!audioPlayer) {
    return AudioPlayer()
  }
  return audioPlayer
}
