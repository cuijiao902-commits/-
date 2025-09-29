<template>
  <div class="pomodoro-timer bg-white rounded-lg shadow-sm border border-gray-200 p-6">
    <!-- 计时器显示 -->
    <div class="text-center mb-8">
      <div class="relative inline-block">
        <!-- 圆形进度条 -->
        <svg class="w-64 h-64 transform -rotate-90" viewBox="0 0 100 100">
          <circle
            cx="50"
            cy="50"
            r="45"
            stroke="#e5e7eb"
            stroke-width="2"
            fill="none"
          />
          <circle
            cx="50"
            cy="50"
            r="45"
            :stroke="currentPhase.color"
            stroke-width="3"
            fill="none"
            stroke-linecap="round"
            :stroke-dasharray="circumference"
            :stroke-dashoffset="strokeDashoffset"
            class="transition-all duration-1000 ease-linear"
          />
        </svg>
        
        <!-- 时间显示 -->
        <div class="absolute inset-0 flex flex-col items-center justify-center">
          <div class="text-4xl font-bold text-gray-800 mb-2">
            {{ formatTime(timeLeft) }}
          </div>
          <div class="text-lg font-medium" :class="currentPhase.textColor">
            {{ currentPhase.name }}
          </div>
          <div class="text-sm text-gray-500 mt-1">
            第 {{ currentCycle }} 个番茄钟
          </div>
        </div>
      </div>
    </div>

    <!-- 控制按钮 -->
    <div class="flex justify-center space-x-4 mb-6">
      <button
        @click="toggleTimer"
        :class="[
          'px-8 py-3 rounded-lg font-medium text-white transition-colors',
          isRunning ? 'bg-red-500 hover:bg-red-600' : 'bg-green-500 hover:bg-green-600'
        ]"
      >
        {{ isRunning ? '暂停' : (timeLeft === currentPhase.duration ? '开始' : '继续') }}
      </button>
      
      <button
        @click="resetTimer"
        class="px-8 py-3 bg-gray-500 hover:bg-gray-600 text-white rounded-lg font-medium transition-colors"
      >
        重置
      </button>
      
      <button
        @click="skipPhase"
        class="px-8 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-medium transition-colors"
      >
        跳过
      </button>
    </div>

    <!-- 阶段指示器 -->
    <div class="flex justify-center space-x-2 mb-6">
      <div
        v-for="(phase, index) in phases"
        :key="index"
        :class="[
          'w-3 h-3 rounded-full transition-colors',
          currentPhaseIndex === index ? phase.color.replace('stroke-', 'bg-') : 'bg-gray-200'
        ]"
      ></div>
    </div>

    <!-- 统计信息 -->
    <div class="grid grid-cols-3 gap-4 text-center">
      <div class="bg-gray-50 rounded-lg p-3">
        <div class="text-2xl font-bold text-gray-800">{{ completedPomodoros }}</div>
        <div class="text-sm text-gray-600">已完成</div>
      </div>
      <div class="bg-gray-50 rounded-lg p-3">
        <div class="text-2xl font-bold text-gray-800">{{ totalFocusTime }}</div>
        <div class="text-sm text-gray-600">专注时间(分钟)</div>
      </div>
      <div class="bg-gray-50 rounded-lg p-3">
        <div class="text-2xl font-bold text-gray-800">{{ currentStreak }}</div>
        <div class="text-sm text-gray-600">连续天数</div>
      </div>
    </div>

    <!-- 设置面板 -->
    <div v-if="showSettings" class="mt-6 p-4 bg-gray-50 rounded-lg">
      <h3 class="text-lg font-medium text-gray-800 mb-4">番茄钟设置</h3>
      
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">工作时间(分钟)</label>
          <input
            v-model.number="settings.workDuration"
            type="number"
            min="1"
            max="60"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">短休息(分钟)</label>
          <input
            v-model.number="settings.shortBreakDuration"
            type="number"
            min="1"
            max="30"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">长休息(分钟)</label>
          <input
            v-model.number="settings.longBreakDuration"
            type="number"
            min="1"
            max="60"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>
      
      <div class="mt-4 flex items-center space-x-4">
        <label class="flex items-center">
          <input
            v-model="settings.autoStartBreaks"
            type="checkbox"
            class="mr-2"
          />
          <span class="text-sm text-gray-700">自动开始休息</span>
        </label>
        
        <label class="flex items-center">
          <input
            v-model="settings.autoStartWork"
            type="checkbox"
            class="mr-2"
          />
          <span class="text-sm text-gray-700">自动开始工作</span>
        </label>
        
        <label class="flex items-center">
          <input
            v-model="settings.soundEnabled"
            type="checkbox"
            class="mr-2"
          />
          <span class="text-sm text-gray-700">启用提示音</span>
        </label>
      </div>
    </div>

    <!-- 设置按钮 -->
    <div class="mt-4 text-center">
      <button
        @click="showSettings = !showSettings"
        class="text-gray-500 hover:text-gray-700 text-sm font-medium"
      >
        {{ showSettings ? '隐藏设置' : '显示设置' }}
      </button>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'

export default {
  name: 'PomodoroTimer',
  setup() {
    // 响应式数据
    const isRunning = ref(false)
    const timeLeft = ref(25 * 60) // 25分钟，以秒为单位
    const currentPhaseIndex = ref(0)
    const currentCycle = ref(1)
    const completedPomodoros = ref(0)
    const totalFocusTime = ref(0)
    const currentStreak = ref(0)
    const showSettings = ref(false)
    const timer = ref(null)

    // 设置
    const settings = ref({
      workDuration: 25,
      shortBreakDuration: 5,
      longBreakDuration: 15,
      autoStartBreaks: false,
      autoStartWork: false,
      soundEnabled: true
    })

    // 阶段定义
    const phases = ref([
      {
        name: '专注工作',
        duration: 25 * 60,
        color: 'stroke-red-500',
        textColor: 'text-red-600',
        type: 'work'
      },
      {
        name: '短休息',
        duration: 5 * 60,
        color: 'stroke-green-500',
        textColor: 'text-green-600',
        type: 'shortBreak'
      },
      {
        name: '专注工作',
        duration: 25 * 60,
        color: 'stroke-red-500',
        textColor: 'text-red-600',
        type: 'work'
      },
      {
        name: '短休息',
        duration: 5 * 60,
        color: 'stroke-green-500',
        textColor: 'text-green-600',
        type: 'shortBreak'
      },
      {
        name: '专注工作',
        duration: 25 * 60,
        color: 'stroke-red-500',
        textColor: 'text-red-600',
        type: 'work'
      },
      {
        name: '短休息',
        duration: 5 * 60,
        color: 'stroke-green-500',
        textColor: 'text-green-600',
        type: 'shortBreak'
      },
      {
        name: '专注工作',
        duration: 25 * 60,
        color: 'stroke-red-500',
        textColor: 'text-red-600',
        type: 'work'
      },
      {
        name: '长休息',
        duration: 15 * 60,
        color: 'stroke-blue-500',
        textColor: 'text-blue-600',
        type: 'longBreak'
      }
    ])

    // 计算属性
    const currentPhase = computed(() => phases.value[currentPhaseIndex.value])
    
    const circumference = computed(() => 2 * Math.PI * 45)
    
    const strokeDashoffset = computed(() => {
      const progress = (currentPhase.value.duration - timeLeft.value) / currentPhase.value.duration
      return circumference.value * (1 - progress)
    })

    // 方法
    const formatTime = (seconds) => {
      const mins = Math.floor(seconds / 60)
      const secs = seconds % 60
      return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
    }

    const toggleTimer = () => {
      if (isRunning.value) {
        pauseTimer()
      } else {
        startTimer()
      }
    }

    const startTimer = () => {
      isRunning.value = true
      timer.value = setInterval(() => {
        if (timeLeft.value > 0) {
          timeLeft.value--
        } else {
          completePhase()
        }
      }, 1000)
    }

    const pauseTimer = () => {
      isRunning.value = false
      if (timer.value) {
        clearInterval(timer.value)
        timer.value = null
      }
    }

    const resetTimer = () => {
      pauseTimer()
      timeLeft.value = currentPhase.value.duration
    }

    const skipPhase = () => {
      completePhase()
    }

    const completePhase = () => {
      pauseTimer()
      
      // 播放提示音
      if (settings.value.soundEnabled) {
        playNotificationSound()
      }
      
      // 更新统计
      if (currentPhase.value.type === 'work') {
        completedPomodoros.value++
        totalFocusTime.value += Math.floor(currentPhase.value.duration / 60)
      }
      
      // 移动到下一阶段
      currentPhaseIndex.value = (currentPhaseIndex.value + 1) % phases.value.length
      
      if (currentPhaseIndex.value === 0) {
        currentCycle.value++
      }
      
      // 更新时间
      updatePhaseDurations()
      timeLeft.value = currentPhase.value.duration
      
      // 自动开始下一阶段
      const shouldAutoStart = 
        (currentPhase.value.type === 'work' && settings.value.autoStartWork) ||
        (currentPhase.value.type !== 'work' && settings.value.autoStartBreaks)
      
      if (shouldAutoStart) {
        setTimeout(() => {
          startTimer()
        }, 1000)
      }
    }

    const playNotificationSound = () => {
      // 创建简单的提示音
      const audioContext = new (window.AudioContext || window.webkitAudioContext)()
      const oscillator = audioContext.createOscillator()
      const gainNode = audioContext.createGain()
      
      oscillator.connect(gainNode)
      gainNode.connect(audioContext.destination)
      
      oscillator.frequency.value = 800
      oscillator.type = 'sine'
      
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime)
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5)
      
      oscillator.start(audioContext.currentTime)
      oscillator.stop(audioContext.currentTime + 0.5)
    }

    const updatePhaseDurations = () => {
      phases.value.forEach(phase => {
        switch (phase.type) {
          case 'work':
            phase.duration = settings.value.workDuration * 60
            break
          case 'shortBreak':
            phase.duration = settings.value.shortBreakDuration * 60
            break
          case 'longBreak':
            phase.duration = settings.value.longBreakDuration * 60
            break
        }
      })
    }

    const loadSettings = () => {
      const saved = localStorage.getItem('pomodoro-settings')
      if (saved) {
        Object.assign(settings.value, JSON.parse(saved))
      }
      
      const stats = localStorage.getItem('pomodoro-stats')
      if (stats) {
        const parsed = JSON.parse(stats)
        completedPomodoros.value = parsed.completedPomodoros || 0
        totalFocusTime.value = parsed.totalFocusTime || 0
        currentStreak.value = parsed.currentStreak || 0
      }
    }

    const saveSettings = () => {
      localStorage.setItem('pomodoro-settings', JSON.stringify(settings.value))
      localStorage.setItem('pomodoro-stats', JSON.stringify({
        completedPomodoros: completedPomodoros.value,
        totalFocusTime: totalFocusTime.value,
        currentStreak: currentStreak.value
      }))
    }

    // 监听设置变化
    watch(settings, () => {
      updatePhaseDurations()
      if (!isRunning.value) {
        timeLeft.value = currentPhase.value.duration
      }
      saveSettings()
    }, { deep: true })

    // 监听统计变化
    watch([completedPomodoros, totalFocusTime, currentStreak], saveSettings)

    // 生命周期
    onMounted(() => {
      loadSettings()
      updatePhaseDurations()
      timeLeft.value = currentPhase.value.duration
    })

    onUnmounted(() => {
      if (timer.value) {
        clearInterval(timer.value)
      }
    })

    return {
      isRunning,
      timeLeft,
      currentPhaseIndex,
      currentCycle,
      completedPomodoros,
      totalFocusTime,
      currentStreak,
      showSettings,
      settings,
      phases,
      currentPhase,
      circumference,
      strokeDashoffset,
      formatTime,
      toggleTimer,
      resetTimer,
      skipPhase
    }
  }
}
</script>

<style scoped>
.pomodoro-timer {
  max-width: 600px;
  margin: 0 auto;
}
</style>