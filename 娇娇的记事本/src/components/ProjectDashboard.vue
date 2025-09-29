<template>
  <div class="project-dashboard">
    <div class="dashboard-header">
      <h2>📊 项目统计表盘</h2>
      <div class="dashboard-summary">
        <div class="summary-card">
          <div class="summary-number">{{ totalProjects }}</div>
          <div class="summary-label">总项目数</div>
        </div>
        <div class="summary-card">
          <div class="summary-number">{{ totalTasks }}</div>
          <div class="summary-label">总任务数</div>
        </div>
        <div class="summary-card">
          <div class="summary-number">{{ completedTasks }}</div>
          <div class="summary-label">已完成</div>
        </div>
        <div class="summary-card">
          <div class="summary-number">{{ completionRate }}%</div>
          <div class="summary-label">完成率</div>
        </div>
      </div>
    </div>

    <div class="dashboard-content">
      <!-- 项目进度图表 -->
      <div class="chart-section">
        <h3>项目进度概览</h3>
        <div class="project-progress-list">
          <div 
            v-for="project in projectStats" 
            :key="project.id"
            class="project-progress-item"
          >
            <div class="project-info">
              <div class="project-name" :style="{ color: project.color }">
                {{ project.name }}
              </div>
              <div class="project-meta">
                <span>{{ project.completedTasks }}/{{ project.totalTasks }} 任务</span>
                <span class="progress-percentage">{{ project.progressPercentage }}%</span>
              </div>
            </div>
            <div class="progress-bar">
              <div 
                class="progress-fill"
                :style="{ 
                  width: project.progressPercentage + '%',
                  backgroundColor: project.color 
                }"
              ></div>
            </div>
          </div>
        </div>
      </div>

      <!-- 任务状态分布 -->
      <div class="chart-section">
        <h3>任务状态分布</h3>
        <div class="status-distribution">
          <div class="status-item">
            <div class="status-circle todo"></div>
            <span class="status-label">待办</span>
            <span class="status-count">{{ statusStats.todo }}</span>
          </div>
          <div class="status-item">
            <div class="status-circle in-progress"></div>
            <span class="status-label">进行中</span>
            <span class="status-count">{{ statusStats.inProgress }}</span>
          </div>
          <div class="status-item">
            <div class="status-circle review"></div>
            <span class="status-label">待审核</span>
            <span class="status-count">{{ statusStats.review }}</span>
          </div>
          <div class="status-item">
            <div class="status-circle done"></div>
            <span class="status-label">已完成</span>
            <span class="status-count">{{ statusStats.done }}</span>
          </div>
        </div>
      </div>

      <!-- 优先级分布 -->
      <div class="chart-section">
        <h3>优先级分布</h3>
        <div class="priority-distribution">
          <div class="priority-item high">
            <div class="priority-bar">
              <div 
                class="priority-fill"
                :style="{ width: priorityStats.high.percentage + '%' }"
              ></div>
            </div>
            <div class="priority-info">
              <span class="priority-label">🔴 高优先级</span>
              <span class="priority-count">{{ priorityStats.high.count }}</span>
            </div>
          </div>
          <div class="priority-item medium">
            <div class="priority-bar">
              <div 
                class="priority-fill"
                :style="{ width: priorityStats.medium.percentage + '%' }"
              ></div>
            </div>
            <div class="priority-info">
              <span class="priority-label">🟡 中优先级</span>
              <span class="priority-count">{{ priorityStats.medium.count }}</span>
            </div>
          </div>
          <div class="priority-item low">
            <div class="priority-bar">
              <div 
                class="priority-fill"
                :style="{ width: priorityStats.low.percentage + '%' }"
              ></div>
            </div>
            <div class="priority-info">
              <span class="priority-label">🟢 低优先级</span>
              <span class="priority-count">{{ priorityStats.low.count }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 最近活动 -->
      <div class="chart-section">
        <h3>最近活动</h3>
        <div class="recent-activities">
          <div 
            v-for="activity in recentActivities" 
            :key="activity.id"
            class="activity-item"
          >
            <div class="activity-icon">{{ activity.icon }}</div>
            <div class="activity-content">
              <div class="activity-text">{{ activity.text }}</div>
              <div class="activity-time">{{ formatTime(activity.time) }}</div>
            </div>
          </div>
          <div v-if="recentActivities.length === 0" class="no-activities">
            暂无最近活动
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { computed } from 'vue'

export default {
  name: 'ProjectDashboard',
  props: {
    projects: {
      type: Array,
      default: () => []
    },
    tasks: {
      type: Array,
      default: () => []
    }
  },
  setup(props) {
    // 总项目数
    const totalProjects = computed(() => props.projects.length)
    
    // 总任务数
    const totalTasks = computed(() => props.tasks.length)
    
    // 已完成任务数
    const completedTasks = computed(() => 
      props.tasks.filter(task => task.columnId === 'done').length
    )
    
    // 完成率
    const completionRate = computed(() => {
      if (totalTasks.value === 0) return 0
      return Math.round((completedTasks.value / totalTasks.value) * 100)
    })
    
    // 项目统计
    const projectStats = computed(() => {
      return props.projects.map(project => {
        const projectTasks = props.tasks.filter(task => task.projectId === project.id)
        const completedProjectTasks = projectTasks.filter(task => task.columnId === 'done')
        const progressPercentage = projectTasks.length > 0 
          ? Math.round((completedProjectTasks.length / projectTasks.length) * 100)
          : 0
        
        return {
          id: project.id,
          name: project.name,
          color: project.color,
          totalTasks: projectTasks.length,
          completedTasks: completedProjectTasks.length,
          progressPercentage
        }
      })
    })
    
    // 状态统计
    const statusStats = computed(() => {
      const stats = {
        todo: 0,
        inProgress: 0,
        review: 0,
        done: 0
      }
      
      props.tasks.forEach(task => {
        if (task.columnId === 'todo') stats.todo++
        else if (task.columnId === 'in-progress') stats.inProgress++
        else if (task.columnId === 'review') stats.review++
        else if (task.columnId === 'done') stats.done++
      })
      
      return stats
    })
    
    // 优先级统计
    const priorityStats = computed(() => {
      const stats = {
        high: { count: 0, percentage: 0 },
        medium: { count: 0, percentage: 0 },
        low: { count: 0, percentage: 0 }
      }
      
      props.tasks.forEach(task => {
        if (task.priority === 'high') stats.high.count++
        else if (task.priority === 'medium') stats.medium.count++
        else if (task.priority === 'low') stats.low.count++
      })
      
      const total = totalTasks.value
      if (total > 0) {
        stats.high.percentage = Math.round((stats.high.count / total) * 100)
        stats.medium.percentage = Math.round((stats.medium.count / total) * 100)
        stats.low.percentage = Math.round((stats.low.count / total) * 100)
      }
      
      return stats
    })
    
    // 最近活动（模拟数据，实际应该从任务创建/更新时间计算）
    const recentActivities = computed(() => {
      const activities = []
      
      // 获取最近创建的任务
      const recentTasks = [...props.tasks]
        .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
        .slice(0, 5)
      
      recentTasks.forEach(task => {
        const project = props.projects.find(p => p.id === task.projectId)
        if (project) {
          activities.push({
            id: `task-${task.id}`,
            icon: '📝',
            text: `在项目「${project.name}」中创建了任务「${task.title}」`,
            time: task.createdAt || new Date().toISOString()
          })
        }
      })
      
      return activities
    })
    
    // 格式化时间
    const formatTime = (timeString) => {
      const time = new Date(timeString)
      const now = new Date()
      const diff = now - time
      
      if (diff < 60000) return '刚刚'
      if (diff < 3600000) return `${Math.floor(diff / 60000)}分钟前`
      if (diff < 86400000) return `${Math.floor(diff / 3600000)}小时前`
      return `${Math.floor(diff / 86400000)}天前`
    }
    
    return {
      totalProjects,
      totalTasks,
      completedTasks,
      completionRate,
      projectStats,
      statusStats,
      priorityStats,
      recentActivities,
      formatTime
    }
  }
}
</script>

<style scoped>
.project-dashboard {
  padding: 20px;
  background: transparent;
  min-height: 100vh;
}

.dashboard-header {
  margin-bottom: 30px;
}

.dashboard-header h2 {
  margin: 0 0 20px 0;
  color: #1e293b;
  font-size: 24px;
  font-weight: 600;
}

.dashboard-summary {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 30px;
  margin-bottom: 30px;
  justify-items: center;
}

.summary-card {
  width: 150px;
  height: 150px;
  border-radius: 50%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  text-align: center;
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  position: relative;
  overflow: hidden;
}

.summary-card:hover {
  transform: translateY(-5px) scale(1.05);
  box-shadow: 0 12px 35px rgba(0, 0, 0, 0.2);
}

.summary-card:nth-child(1) {
  background: linear-gradient(135deg, #ff6b9d, #ff8fab);
}

.summary-card:nth-child(2) {
  background: linear-gradient(135deg, #a78bfa, #c084fc);
}

.summary-card:nth-child(3) {
  background: linear-gradient(135deg, #34d399, #6ee7b7);
}

.summary-card:nth-child(4) {
  background: linear-gradient(135deg, #fbbf24, #fcd34d);
}

.summary-number {
  font-size: 28px;
  font-weight: 700;
  color: white;
  margin-bottom: 4px;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
}

.summary-label {
  color: white;
  font-size: 12px;
  font-weight: 500;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
}

.dashboard-content {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 20px;
}

.chart-section {
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(10px);
  padding: 25px;
  border-radius: 20px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.chart-section h3 {
  margin: 0 0 20px 0;
  color: #1e293b;
  font-size: 18px;
  font-weight: 600;
}

/* 项目进度 */
.project-progress-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.project-progress-item {
  padding: 20px;
  border: none;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.7);
  backdrop-filter: blur(5px);
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.08);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.project-progress-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.12);
}

.project-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.project-name {
  font-weight: 600;
  font-size: 16px;
}

.project-meta {
  display: flex;
  gap: 12px;
  font-size: 14px;
  color: #64748b;
}

.progress-percentage {
  font-weight: 600;
  color: #3b82f6;
}

.progress-bar {
  height: 8px;
  background: #e2e8f0;
  border-radius: 4px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  transition: width 0.3s ease;
}

/* 状态分布 */
.status-distribution {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.status-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border-radius: 8px;
  background: #f8fafc;
}

.status-circle {
  width: 12px;
  height: 12px;
  border-radius: 50%;
}

.status-circle.todo {
  background: #94a3b8;
}

.status-circle.in-progress {
  background: #3b82f6;
}

.status-circle.review {
  background: #f59e0b;
}

.status-circle.done {
  background: #10b981;
}

.status-label {
  flex: 1;
  font-weight: 500;
}

.status-count {
  font-weight: 600;
  color: #3b82f6;
}

/* 优先级分布 */
.priority-distribution {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.priority-item {
  display: flex;
  align-items: center;
  gap: 12px;
}

.priority-bar {
  flex: 1;
  height: 8px;
  background: #e2e8f0;
  border-radius: 4px;
  overflow: hidden;
}

.priority-fill {
  height: 100%;
  transition: width 0.3s ease;
}

.priority-item.high .priority-fill {
  background: #ef4444;
}

.priority-item.medium .priority-fill {
  background: #f59e0b;
}

.priority-item.low .priority-fill {
  background: #10b981;
}

.priority-info {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 120px;
}

.priority-label {
  font-size: 14px;
}

.priority-count {
  font-weight: 600;
  color: #3b82f6;
}

/* 最近活动 */
.recent-activities {
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-height: 300px;
  overflow-y: auto;
}

.activity-item {
  display: flex;
  gap: 12px;
  padding: 12px;
  border-radius: 8px;
  background: #f8fafc;
}

.activity-icon {
  font-size: 20px;
}

.activity-content {
  flex: 1;
}

.activity-text {
  font-size: 14px;
  color: #1e293b;
  margin-bottom: 4px;
}

.activity-time {
  font-size: 12px;
  color: #64748b;
}

.no-activities {
  text-align: center;
  color: #64748b;
  font-style: italic;
  padding: 20px;
}

@media (max-width: 768px) {
  .dashboard-content {
    grid-template-columns: 1fr;
  }
  
  .dashboard-summary {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>