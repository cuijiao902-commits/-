<template>
  <div 
    class="background-gradient-animation"
    @mousemove="handleMouseMove"
    ref="containerRef"
  >
    <!-- SVG滤镜定义 -->
    <svg class="hidden">
      <defs>
        <filter id="blurMe">
          <feGaussianBlur
            in="SourceGraphic"
            stdDeviation="10"
            result="blur"
          />
          <feColorMatrix
            in="blur"
            mode="matrix"
            values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -8"
            result="goo"
          />
          <feBlend in="SourceGraphic" in2="goo" />
        </filter>
      </defs>
    </svg>
    
    <!-- 渐变容器 -->
    <div class="gradients-container">
      <!-- 第一个渐变球 -->
      <div class="gradient-orb gradient-first"></div>
      <!-- 第二个渐变球 -->
      <div class="gradient-orb gradient-second"></div>
      <!-- 第三个渐变球 -->
      <div class="gradient-orb gradient-third"></div>
      <!-- 第四个渐变球 -->
      <div class="gradient-orb gradient-fourth"></div>
      <!-- 第五个渐变球 -->
      <div class="gradient-orb gradient-fifth"></div>
      <!-- 交互式渐变球 -->
      <div 
        class="gradient-orb gradient-interactive"
        ref="interactiveRef"
        :style="interactiveStyle"
      ></div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'BackgroundGradient',
  data() {
    return {
      curX: 0,
      curY: 0,
      tgX: 0,
      tgY: 0,
      isSafari: false
    }
  },
  computed: {
    interactiveStyle() {
      return {
        transform: `translate(${Math.round(this.curX)}px, ${Math.round(this.curY)}px)`
      }
    }
  },
  mounted() {
    // 检测Safari浏览器
    this.isSafari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent)
    
    // 设置CSS变量
    this.setCSSVariables()
    
    // 启动动画循环
    this.animate()
  },
  methods: {
    setCSSVariables() {
      const root = document.documentElement
      // 调整为更暗的背景渐变色
      root.style.setProperty('--gradient-background-start', 'rgb(30, 0, 60)')
      root.style.setProperty('--gradient-background-end', 'rgb(0, 10, 40)')
      // 调整渐变球颜色，使其在暗背景下更协调
      root.style.setProperty('--first-color', '60, 120, 200')
      root.style.setProperty('--second-color', '120, 60, 180')
      root.style.setProperty('--third-color', '80, 160, 200')
      root.style.setProperty('--fourth-color', '140, 40, 40')
      root.style.setProperty('--fifth-color', '120, 120, 40')
      root.style.setProperty('--pointer-color', '100, 80, 180')
      root.style.setProperty('--size', '80%')
      root.style.setProperty('--blending-value', 'hard-light')
    },
    handleMouseMove(event) {
      if (this.$refs.containerRef) {
        const rect = this.$refs.containerRef.getBoundingClientRect()
        this.tgX = event.clientX - rect.left
        this.tgY = event.clientY - rect.top
      }
    },
    animate() {
      this.curX = this.curX + (this.tgX - this.curX) / 20
      this.curY = this.curY + (this.tgY - this.curY) / 20
      requestAnimationFrame(this.animate)
    }
  }
}
</script>

<style scoped>
.background-gradient-animation {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  z-index: -1;
  overflow: hidden;
  background: linear-gradient(40deg, var(--gradient-background-start), var(--gradient-background-end));
}

.gradients-container {
  height: 100%;
  width: 100%;
  filter: blur(40px);
}

.gradient-orb {
  position: absolute;
  width: var(--size);
  height: var(--size);
  top: calc(50% - var(--size) / 2);
  left: calc(50% - var(--size) / 2);
  mix-blend-mode: var(--blending-value);
  opacity: 1;
}

.gradient-first {
  background: radial-gradient(circle at center, rgba(var(--first-color), 1) 0%, rgba(var(--first-color), 0) 50%);
  transform-origin: center center;
  animation: first 20s ease-in-out infinite;
}

.gradient-second {
  background: radial-gradient(circle at center, rgba(var(--second-color), 0.8) 0%, rgba(var(--second-color), 0) 50%);
  transform-origin: calc(50% - 400px);
  animation: second 20s ease-in-out infinite;
}

.gradient-third {
  background: radial-gradient(circle at center, rgba(var(--third-color), 0.8) 0%, rgba(var(--third-color), 0) 50%);
  transform-origin: calc(50% + 400px);
  animation: third 20s ease-in-out infinite;
}

.gradient-fourth {
  background: radial-gradient(circle at center, rgba(var(--fourth-color), 0.8) 0%, rgba(var(--fourth-color), 0) 50%);
  transform-origin: calc(50% - 200px);
  animation: fourth 20s ease-in-out infinite;
  opacity: 0.7;
}

.gradient-fifth {
  background: radial-gradient(circle at center, rgba(var(--fifth-color), 0.8) 0%, rgba(var(--fifth-color), 0) 50%);
  transform-origin: calc(50% - 800px) calc(50% + 800px);
  animation: fifth 20s ease-in-out infinite;
}

.gradient-interactive {
  background: radial-gradient(circle at center, rgba(var(--pointer-color), 0.8) 0%, rgba(var(--pointer-color), 0) 50%);
  width: 100%;
  height: 100%;
  top: -50%;
  left: -50%;
  opacity: 0.7;
}

/* 动画定义 */
@keyframes first {
  0%, 100% { transform: translate(0px, 0px) rotate(0deg); }
  33% { transform: translate(30px, -50px) rotate(120deg); }
  66% { transform: translate(-20px, 20px) rotate(240deg); }
}

@keyframes second {
  0%, 100% { transform: translate(0px, 0px) rotate(0deg); }
  33% { transform: translate(-30px, 50px) rotate(-120deg); }
  66% { transform: translate(20px, -20px) rotate(-240deg); }
}

@keyframes third {
  0%, 100% { transform: translate(0px, 0px) rotate(0deg); }
  33% { transform: translate(50px, 30px) rotate(90deg); }
  66% { transform: translate(-50px, -30px) rotate(180deg); }
}

@keyframes fourth {
  0%, 100% { transform: translate(0px, 0px) rotate(0deg); }
  33% { transform: translate(-50px, -30px) rotate(-90deg); }
  66% { transform: translate(50px, 30px) rotate(-180deg); }
}

@keyframes fifth {
  0%, 100% { transform: translate(0px, 0px) rotate(0deg); }
  33% { transform: translate(20px, -40px) rotate(60deg); }
  66% { transform: translate(-40px, 20px) rotate(300deg); }
}

/* Safari兼容性 */
@supports (-webkit-backdrop-filter: blur(1px)) {
  .gradients-container {
    filter: blur(20px);
  }
}

/* 响应式调整 */
@media (max-width: 768px) {
  .gradients-container {
    filter: blur(30px);
  }
  
  :root {
    --size: 60%;
  }
}

/* 减少动画以提升性能 */
@media (prefers-reduced-motion: reduce) {
  .gradient-orb {
    animation: none;
  }
}
</style>