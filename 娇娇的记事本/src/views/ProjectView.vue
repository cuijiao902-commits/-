<template>
  <div class="project-view">
    <!-- 顶部工具栏 -->
    <div class="toolbar">
      <div class="toolbar-left">
        <h1 class="page-title">
          <i class="fas fa-project-diagram"></i>
          项目管理
        </h1>
      </div>
      <div class="toolbar-right">
        <div class="view-toggle">
          <button 
            class="btn btn-toggle"
            :class="{ active: currentView === 'kanban' }"
            @click="currentView = 'kanban'"
          >
            <i class="fas fa-columns"></i>
            看板视图
          </button>
          <button 
            class="btn btn-toggle"
            :class="{ active: currentView === 'dashboard' }"
            @click="currentView = 'dashboard'"
          >
            <i class="fas fa-chart-pie"></i>
            统计表盘
          </button>
        </div>
        <button 
          class="btn btn-primary"
          @click="showCreateProject = true"
        >
          <i class="fas fa-plus"></i>
          新建项目
        </button>
      </div>
    </div>

    <!-- 项目列表 -->
    <div class="project-list" v-if="!selectedProject">
      <div class="project-grid">
        <div 
          v-for="project in projects" 
          :key="project.id"
          class="project-card"
          @click="selectProject(project)"
        >
          <div class="project-header">
            <div class="project-color" :style="{ backgroundColor: project.color }"></div>
            <div class="project-actions">
              <button 
                class="btn-icon"
                @click.stop="editProject(project)"
                title="编辑项目"
              >
                <i class="fas fa-edit"></i>
              </button>
              <button 
                class="btn-icon btn-danger"
                @click.stop="confirmDeleteProject(project)"
                title="删除项目"
              >
                <i class="fas fa-trash"></i>
              </button>
            </div>
          </div>
          <div class="project-content">
            <h3 class="project-name">{{ project.name }}</h3>
            <p class="project-description">{{ project.description || '暂无描述' }}</p>
            <div class="project-stats">
              <span class="stat-item">
                <i class="fas fa-tasks"></i>
                {{ getProjectTaskCount(project.id) }} 个任务
              </span>
              <span class="stat-item">
                <i class="fas fa-clock"></i>
                {{ formatDate(project.updatedAt) }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- 空状态 -->
      <div v-if="projects.length === 0" class="empty-state">
        <i class="fas fa-project-diagram"></i>
        <h3>还没有项目</h3>
        <p>创建您的第一个项目来开始管理任务</p>
        <button 
          class="btn btn-primary"
          @click="showCreateProject = true"
        >
          <i class="fas fa-plus"></i>
          创建项目
        </button>
      </div>
    </div>

    <!-- 统计表盘视图 -->
    <div class="dashboard-view" v-if="currentView === 'dashboard'">
      <ProjectDashboard :projects="projects" :tasks="tasks" />
    </div>

    <!-- 看板视图 -->
    <div class="kanban-view" v-if="selectedProject && currentView === 'kanban'">
      <!-- 项目头部 -->
      <div class="project-header-bar">
        <div class="project-info">
          <button 
            class="btn-back"
            @click="selectedProject = null"
            title="返回项目列表"
          >
            <i class="fas fa-arrow-left"></i>
          </button>
          <div class="project-color" :style="{ backgroundColor: selectedProject.color }"></div>
          <div>
            <h2 class="project-title">{{ selectedProject.name }}</h2>
            <p class="project-desc">{{ selectedProject.description || '暂无描述' }}</p>
          </div>
        </div>
        <div class="project-actions">
          <button 
            class="btn btn-secondary"
            @click="editProject(selectedProject)"
          >
            <i class="fas fa-edit"></i>
            编辑项目
          </button>
        </div>
      </div>

      <!-- 看板列 -->
      <div class="kanban-board">
        <div 
          v-for="column in selectedProject.columns" 
          :key="column.id"
          class="kanban-column"
          :style="{ backgroundColor: column.color }"
        >
          <div class="column-header">
            <h3 class="column-title">{{ column.title }}</h3>
            <span class="task-count">{{ getColumnTaskCount(column.id) }}</span>
            <button 
              class="btn-add-task"
              @click="showCreateTask(column.id)"
              title="添加任务"
            >
              <i class="fas fa-plus"></i>
              添加任务
            </button>
          </div>
          
          <div 
            class="task-list"
            @drop="onDrop($event, column.id)"
            @dragover="onDragOver"
            @dragenter="onDragEnter"
          >
            <div 
              v-for="task in getColumnTasks(column.id)" 
              :key="task.id"
              class="task-card"
              :class="{ 'priority-high': task.priority === 'high', 'priority-low': task.priority === 'low' }"
              draggable="true"
              @dragstart="onDragStart($event, task)"
            >
              <div class="task-header">
                <h4 class="task-title">{{ task.title }}</h4>
                <div class="task-actions">
                  <button 
                    class="btn-icon"
                    @click="editTask(task)"
                    title="编辑任务"
                  >
                    <i class="fas fa-edit"></i>
                  </button>
                  <button 
                    class="btn-icon btn-danger"
                    @click="confirmDeleteTask(task)"
                    title="删除任务"
                  >
                    <i class="fas fa-trash"></i>
                  </button>
                </div>
              </div>
              
              <p class="task-description" v-if="task.description">{{ task.description }}</p>
              
              <div class="task-meta">
                <div class="task-priority">
                  <span 
                    class="priority-badge"
                    :class="`priority-${task.priority}`"
                  >
                    {{ getPriorityText(task.priority) }}
                  </span>
                </div>
                
                <div class="task-assignee" v-if="task.assignee">
                  <i class="fas fa-user"></i>
                  {{ task.assignee }}
                </div>
                
                <div class="task-due-date" v-if="task.dueDate">
                  <i class="fas fa-calendar"></i>
                  {{ formatDate(task.dueDate) }}
                </div>
              </div>
              
              <div class="task-tags" v-if="task.tags && task.tags.length > 0">
                <span 
                  v-for="tag in task.tags" 
                  :key="tag"
                  class="task-tag"
                >
                  {{ tag }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 创建/编辑项目模态框 -->
    <div v-if="showCreateProject || editingProject" class="modal-overlay" @click="closeProjectModal">
      <div class="modal" @click.stop>
        <div class="modal-header">
          <h3>{{ editingProject ? '编辑项目' : '创建项目' }}</h3>
          <button class="btn-close" @click="closeProjectModal">
            <i class="fas fa-times"></i>
          </button>
        </div>
        
        <div class="modal-body">
          <div class="form-group">
            <label>项目名称</label>
            <input 
              v-model="projectForm.name"
              type="text" 
              class="form-input"
              placeholder="请输入项目名称"
              maxlength="50"
            >
          </div>
          
          <div class="form-group">
            <label>项目描述</label>
            <textarea 
              v-model="projectForm.description"
              class="form-textarea"
              placeholder="请输入项目描述（可选）"
              rows="3"
              maxlength="200"
            ></textarea>
          </div>
          
          <div class="form-group">
            <label>项目颜色</label>
            <div class="color-picker">
              <div 
                v-for="color in projectColors" 
                :key="color"
                class="color-option"
                :class="{ active: projectForm.color === color }"
                :style="{ backgroundColor: color }"
                @click="projectForm.color = color"
              ></div>
            </div>
          </div>
        </div>
        
        <div class="modal-footer">
          <button class="btn btn-secondary" @click="closeProjectModal">取消</button>
          <button 
            class="btn btn-primary" 
            @click="saveProject"
            :disabled="!projectForm.name.trim()"
          >
            {{ editingProject ? '保存' : '创建' }}
          </button>
        </div>
      </div>
    </div>

    <!-- 创建/编辑任务模态框 -->
    <div v-if="showCreateTaskModal || editingTask" class="modal-overlay" @click="closeTaskModal">
      <div class="modal" @click.stop>
        <div class="modal-header">
          <h3>{{ editingTask ? '编辑任务' : '创建任务' }}</h3>
          <button class="btn-close" @click="closeTaskModal">
            <i class="fas fa-times"></i>
          </button>
        </div>
        
        <div class="modal-body">
          <div class="form-group">
            <label>任务标题</label>
            <input 
              v-model="taskForm.title"
              type="text" 
              class="form-input"
              placeholder="请输入任务标题"
              maxlength="100"
            >
          </div>
          
          <div class="form-group">
            <label>任务描述</label>
            <textarea 
              v-model="taskForm.description"
              class="form-textarea"
              placeholder="请输入任务描述（可选）"
              rows="3"
              maxlength="500"
            ></textarea>
          </div>
          
          <div class="form-row">
            <div class="form-group">
              <label>优先级</label>
              <select v-model="taskForm.priority" class="form-select">
                <option value="low">低</option>
                <option value="medium">中</option>
                <option value="high">高</option>
              </select>
            </div>
            
            <div class="form-group">
              <label>负责人</label>
              <input 
                v-model="taskForm.assignee"
                type="text" 
                class="form-input"
                placeholder="请输入负责人（可选）"
                maxlength="50"
              >
            </div>
          </div>
          
          <div class="form-group">
            <label>截止日期</label>
            <input 
              v-model="taskForm.dueDate"
              type="date" 
              class="form-input"
            >
          </div>
          
          <div class="form-group">
            <label>标签</label>
            <input 
              v-model="taskTagInput"
              type="text" 
              class="form-input"
              placeholder="输入标签后按回车添加"
              @keyup.enter="addTaskTag"
            >
            <div class="tag-list" v-if="taskForm.tags && taskForm.tags.length > 0">
              <span 
                v-for="(tag, index) in taskForm.tags" 
                :key="index"
                class="tag-item"
              >
                {{ tag }}
                <button @click="removeTaskTag(index)">
                  <i class="fas fa-times"></i>
                </button>
              </span>
            </div>
          </div>
        </div>
        
        <div class="modal-footer">
          <button class="btn btn-secondary" @click="closeTaskModal">取消</button>
          <button 
            class="btn btn-primary" 
            @click="saveTask"
            :disabled="!taskForm.title.trim()"
          >
            {{ editingTask ? '保存' : '创建' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, reactive, onMounted, computed } from 'vue'
import ProjectDashboard from '../components/ProjectDashboard.vue'
import {
  loadProjects,
  loadTasks,
  addProject,
  updateProject,
  deleteProject,
  addTask,
  updateTask,
  deleteTask,
  moveTask,
  getTasksByProject,
  getTasksByColumn
} from '../utils/projectStorage.js'

export default {
  name: 'ProjectView',
  components: {
    ProjectDashboard
  },
  setup() {
    // 响应式数据
    const projects = ref([])
    const tasks = ref([])
    const selectedProject = ref(null)
    const currentView = ref('kanban')
    const showCreateProject = ref(false)
    const showCreateTaskModal = ref(false)
    const editingProject = ref(null)
    const editingTask = ref(null)
    const taskTagInput = ref('')
    const draggedTask = ref(null)
    
    // 项目表单
    const projectForm = reactive({
      name: '',
      description: '',
      color: '#3b82f6'
    })
    
    // 任务表单
    const taskForm = reactive({
      title: '',
      description: '',
      priority: 'medium',
      assignee: '',
      dueDate: '',
      columnId: 'todo',
      tags: []
    })
    
    // 项目颜色选项
    const projectColors = [
      '#3b82f6', '#ef4444', '#10b981', '#f59e0b',
      '#8b5cf6', '#06b6d4', '#84cc16', '#f97316',
      '#ec4899', '#6b7280', '#14b8a6', '#eab308'
    ]
    
    // 计算属性
    const getProjectTaskCount = computed(() => {
      return (projectId) => {
        return tasks.value.filter(task => task.projectId === projectId).length
      }
    })
    
    const getColumnTaskCount = computed(() => {
      return (columnId) => {
        if (!selectedProject.value) return 0
        return tasks.value.filter(task => 
          task.projectId === selectedProject.value.id && task.columnId === columnId
        ).length
      }
    })
    
    const getColumnTasks = computed(() => {
      return (columnId) => {
        if (!selectedProject.value) return []
        return tasks.value
          .filter(task => task.projectId === selectedProject.value.id && task.columnId === columnId)
          .sort((a, b) => a.order - b.order)
      }
    })
    
    // 方法
    const loadData = () => {
      projects.value = loadProjects()
      tasks.value = loadTasks()
    }
    
    const selectProject = (project) => {
      selectedProject.value = project
    }
    
    const editProject = (project) => {
      editingProject.value = project
      projectForm.name = project.name
      projectForm.description = project.description || ''
      projectForm.color = project.color
    }
    
    const closeProjectModal = () => {
      showCreateProject.value = false
      editingProject.value = null
      projectForm.name = ''
      projectForm.description = ''
      projectForm.color = '#3b82f6'
    }
    
    const saveProject = () => {
      if (!projectForm.name.trim()) return
      
      if (editingProject.value) {
        // 更新项目
        const updated = updateProject(editingProject.value.id, {
          name: projectForm.name.trim(),
          description: projectForm.description.trim(),
          color: projectForm.color
        })
        
        if (updated) {
          const index = projects.value.findIndex(p => p.id === editingProject.value.id)
          if (index !== -1) {
            projects.value[index] = updated
          }
          if (selectedProject.value && selectedProject.value.id === editingProject.value.id) {
            selectedProject.value = updated
          }
        }
      } else {
        // 创建项目
        const newProject = addProject({
          name: projectForm.name.trim(),
          description: projectForm.description.trim(),
          color: projectForm.color
        })
        
        if (newProject) {
          projects.value.unshift(newProject)
        }
      }
      
      closeProjectModal()
    }
    
    const confirmDeleteProject = (project) => {
      if (confirm(`确定要删除项目「${project.name}」吗？这将同时删除项目下的所有任务。`)) {
        if (deleteProject(project.id)) {
          projects.value = projects.value.filter(p => p.id !== project.id)
          tasks.value = tasks.value.filter(t => t.projectId !== project.id)
          if (selectedProject.value && selectedProject.value.id === project.id) {
            selectedProject.value = null
          }
        }
      }
    }
    
    const showCreateTask = (columnId) => {
      if (!selectedProject.value) {
        alert('请先选择一个项目')
        return
      }
      taskForm.columnId = columnId
      showCreateTaskModal.value = true
    }
    
    const editTask = (task) => {
      editingTask.value = task
      taskForm.title = task.title
      taskForm.description = task.description || ''
      taskForm.priority = task.priority
      taskForm.assignee = task.assignee || ''
      taskForm.dueDate = task.dueDate || ''
      taskForm.columnId = task.columnId
      taskForm.tags = [...(task.tags || [])]
    }
    
    const closeTaskModal = () => {
      showCreateTaskModal.value = false
      editingTask.value = null
      taskForm.title = ''
      taskForm.description = ''
      taskForm.priority = 'medium'
      taskForm.assignee = ''
      taskForm.dueDate = ''
      taskForm.columnId = 'todo'
      taskForm.tags = []
      taskTagInput.value = ''
    }
    
    const saveTask = () => {
      if (!taskForm.title.trim() || !selectedProject.value) return
      
      const taskData = {
        title: taskForm.title.trim(),
        description: taskForm.description.trim(),
        priority: taskForm.priority,
        assignee: taskForm.assignee.trim(),
        dueDate: taskForm.dueDate || null,
        columnId: taskForm.columnId,
        tags: taskForm.tags,
        projectId: selectedProject.value.id
      }
      
      if (editingTask.value) {
        // 更新任务
        const updated = updateTask(editingTask.value.id, taskData)
        if (updated) {
          const index = tasks.value.findIndex(t => t.id === editingTask.value.id)
          if (index !== -1) {
            tasks.value[index] = updated
          }
        }
      } else {
        // 创建任务
        const newTask = addTask(taskData)
        if (newTask) {
          tasks.value.unshift(newTask)
        }
      }
      
      closeTaskModal()
    }
    
    const confirmDeleteTask = (task) => {
      if (confirm(`确定要删除任务「${task.title}」吗？`)) {
        if (deleteTask(task.id)) {
          tasks.value = tasks.value.filter(t => t.id !== task.id)
        }
      }
    }
    
    const addTaskTag = () => {
      const tag = taskTagInput.value.trim()
      if (tag && !taskForm.tags.includes(tag)) {
        taskForm.tags.push(tag)
        taskTagInput.value = ''
      }
    }
    
    const removeTaskTag = (index) => {
      taskForm.tags.splice(index, 1)
    }
    
    // 拖拽相关方法
    const onDragStart = (event, task) => {
      draggedTask.value = task
      event.dataTransfer.effectAllowed = 'move'
    }
    
    const onDragOver = (event) => {
      event.preventDefault()
      event.dataTransfer.dropEffect = 'move'
    }
    
    const onDragEnter = (event) => {
      event.preventDefault()
    }
    
    const onDrop = (event, targetColumnId) => {
      event.preventDefault()
      
      if (!draggedTask.value || !selectedProject.value) return
      
      const columnTasks = getColumnTasks.value(targetColumnId)
      const targetOrder = columnTasks.length
      
      if (moveTask(draggedTask.value.id, targetColumnId, targetOrder)) {
        // 重新加载任务数据
        tasks.value = loadTasks()
      }
      
      draggedTask.value = null
    }
    
    // 工具方法
    const formatDate = (dateString) => {
      if (!dateString) return ''
      const date = new Date(dateString)
      return date.toLocaleDateString('zh-CN')
    }
    
    const getPriorityText = (priority) => {
      const priorityMap = {
        low: '低',
        medium: '中',
        high: '高'
      }
      return priorityMap[priority] || '中'
    }
    
    // 生命周期
    onMounted(() => {
      loadData()
    })
    
    return {
      // 数据
      projects,
      tasks,
      selectedProject,
      currentView,
      showCreateProject,
      showCreateTaskModal,
      editingProject,
      editingTask,
      taskTagInput,
      projectForm,
      taskForm,
      projectColors,
      
      // 计算属性
      getProjectTaskCount,
      getColumnTaskCount,
      getColumnTasks,
      
      // 方法
      selectProject,
      editProject,
      closeProjectModal,
      saveProject,
      confirmDeleteProject,
      showCreateTask,
      editTask,
      closeTaskModal,
      saveTask,
      confirmDeleteTask,
      addTaskTag,
      removeTaskTag,
      onDragStart,
      onDragOver,
      onDragEnter,
      onDrop,
      formatDate,
      getPriorityText,
      
      // 视图切换
      switchView: (view) => {
        currentView.value = view
      }
    }
  }
}
</script>

<style scoped>
.project-view {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
}

/* 工具栏样式 */
.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 1.5rem;
  background: white;
  border-bottom: 1px solid #e2e8f0;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.page-title {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 600;
  color: #1e293b;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.page-title i {
  color: #3b82f6;
}

/* 项目列表样式 */
.project-list {
  flex: 1;
  padding: 1.5rem;
  overflow-y: auto;
}

.project-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 1.5rem;
}

.project-card {
  background: white;
  border-radius: 8px;
  padding: 1.5rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  cursor: pointer;
  transition: all 0.2s;
  border: 1px solid #e2e8f0;
}

.project-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.project-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.project-color {
  width: 4px;
  height: 40px;
  border-radius: 2px;
}

.project-actions {
  display: flex;
  gap: 0.5rem;
  opacity: 0;
  transition: opacity 0.2s;
}

.project-card:hover .project-actions {
  opacity: 1;
}

.project-name {
  margin: 0 0 0.5rem 0;
  font-size: 1.25rem;
  font-weight: 600;
  color: #1e293b;
}

.project-description {
  margin: 0 0 1rem 0;
  color: #64748b;
  font-size: 0.875rem;
  line-height: 1.5;
}

.project-stats {
  display: flex;
  gap: 1rem;
  font-size: 0.75rem;
  color: #64748b;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 0.25rem;
}

/* 空状态样式 */
.empty-state {
  text-align: center;
  padding: 4rem 2rem;
  color: #64748b;
}

.empty-state i {
  font-size: 4rem;
  color: #cbd5e1;
  margin-bottom: 1rem;
}

.empty-state h3 {
  margin: 0 0 0.5rem 0;
  font-size: 1.5rem;
  color: #475569;
}

.empty-state p {
  margin: 0 0 2rem 0;
  font-size: 1rem;
}

/* 看板视图样式 */
.kanban-view {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.project-header-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 1.5rem;
  background: white;
  border-bottom: 1px solid #e2e8f0;
}

.project-info {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.btn-back {
  background: none;
  border: none;
  font-size: 1.25rem;
  color: #64748b;
  cursor: pointer;
  padding: 0.5rem;
  border-radius: 4px;
  transition: all 0.2s;
}

.btn-back:hover {
  background: #f1f5f9;
  color: #3b82f6;
}

.project-title {
  margin: 0;
  font-size: 1.25rem;
  font-weight: 600;
  color: #1e293b;
}

.project-desc {
  margin: 0;
  font-size: 0.875rem;
  color: #64748b;
}

.kanban-board {
  flex: 1;
  display: flex;
  gap: 1rem;
  padding: 1rem;
  overflow-x: auto;
  overflow-y: hidden;
}

.kanban-column {
  min-width: 280px;
  max-width: 320px;
  background: white;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.column-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  border-bottom: 1px solid #e2e8f0;
}

.column-title {
  margin: 0;
  font-size: 1rem;
  font-weight: 600;
  color: #1e293b;
}

.task-count {
  background: #e2e8f0;
  color: #64748b;
  padding: 0.25rem 0.5rem;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 500;
}

.btn-add-task {
  background: #f8fafc;
  border: 1px dashed #cbd5e1;
  color: #64748b;
  cursor: pointer;
  padding: 0.5rem;
  border-radius: 6px;
  transition: all 0.2s;
  width: 100%;
  margin-bottom: 0.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.25rem;
  font-size: 0.875rem;
}

.btn-add-task:hover {
  background: #e2e8f0;
  border-color: #94a3b8;
  color: #475569;
  transform: translateY(-1px);
}

.btn-add-task i {
  font-size: 0.75rem;
}

.task-list {
  flex: 1;
  padding: 0.5rem;
  overflow-y: auto;
  min-height: 200px;
}

.task-card {
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  padding: 1rem;
  margin-bottom: 0.5rem;
  cursor: grab;
  transition: all 0.2s;
}

.task-card:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.task-card:active {
  cursor: grabbing;
}

.task-card.priority-high {
  border-left: 4px solid #ef4444;
}

.task-card.priority-low {
  border-left: 4px solid #10b981;
}

.task-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 0.5rem;
}

.task-title {
  margin: 0;
  font-size: 0.875rem;
  font-weight: 600;
  color: #1e293b;
  line-height: 1.4;
}

.task-actions {
  display: flex;
  gap: 0.25rem;
  opacity: 0;
  transition: opacity 0.2s;
}

.task-card:hover .task-actions {
  opacity: 1;
}

.task-description {
  margin: 0 0 0.75rem 0;
  font-size: 0.75rem;
  color: #64748b;
  line-height: 1.4;
}

.task-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-bottom: 0.5rem;
  font-size: 0.75rem;
}

.task-priority .priority-badge {
  padding: 0.125rem 0.375rem;
  border-radius: 12px;
  font-size: 0.625rem;
  font-weight: 500;
  text-transform: uppercase;
}

.priority-badge.priority-high {
  background: #fef2f2;
  color: #dc2626;
}

.priority-badge.priority-medium {
  background: #fef3c7;
  color: #d97706;
}

.priority-badge.priority-low {
  background: #f0fdf4;
  color: #16a34a;
}

.task-assignee,
.task-due-date {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  color: #64748b;
}

.task-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem;
}

.task-tag {
  background: #f1f5f9;
  color: #475569;
  padding: 0.125rem 0.375rem;
  border-radius: 12px;
  font-size: 0.625rem;
  font-weight: 500;
}

/* 按钮样式 */
.btn {
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 6px;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
}

.btn-primary {
  background: #3b82f6;
  color: white;
}

.btn-primary:hover {
  background: #2563eb;
}

.btn-primary:disabled {
  background: #94a3b8;
  cursor: not-allowed;
}

.btn-secondary {
  background: #f1f5f9;
  color: #475569;
  border: 1px solid #e2e8f0;
}

.btn-secondary:hover {
  background: #e2e8f0;
}

.btn-icon {
  background: none;
  border: none;
  color: #64748b;
  cursor: pointer;
  padding: 0.25rem;
  border-radius: 4px;
  font-size: 0.75rem;
  transition: all 0.2s;
}

.btn-icon:hover {
  background: #f1f5f9;
  color: #3b82f6;
}

.btn-icon.btn-danger:hover {
  background: #fef2f2;
  color: #dc2626;
}

/* 模态框样式 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal {
  background: white;
  border-radius: 8px;
  width: 90%;
  max-width: 500px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-bottom: 1px solid #e2e8f0;
}

.modal-header h3 {
  margin: 0;
  font-size: 1.25rem;
  font-weight: 600;
  color: #1e293b;
}

.btn-close {
  background: none;
  border: none;
  color: #64748b;
  cursor: pointer;
  padding: 0.5rem;
  border-radius: 4px;
  transition: all 0.2s;
}

.btn-close:hover {
  background: #f1f5f9;
  color: #dc2626;
}

.modal-body {
  padding: 1.5rem;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  padding: 1.5rem;
  border-top: 1px solid #e2e8f0;
}

/* 表单样式 */
.form-group {
  margin-bottom: 1rem;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  font-size: 0.875rem;
  font-weight: 500;
  color: #374151;
}

.form-input,
.form-textarea,
.form-select {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 0.875rem;
  transition: border-color 0.2s;
}

.form-input:focus,
.form-textarea:focus,
.form-select:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.color-picker {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 0.5rem;
}

.color-option {
  width: 32px;
  height: 32px;
  border-radius: 6px;
  cursor: pointer;
  border: 2px solid transparent;
  transition: all 0.2s;
}

.color-option:hover {
  transform: scale(1.1);
}

.color-option.active {
  border-color: #1e293b;
  box-shadow: 0 0 0 2px white, 0 0 0 4px #1e293b;
}

.tag-list {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 0.5rem;
}

.tag-item {
  background: #f1f5f9;
  color: #475569;
  padding: 0.25rem 0.5rem;
  border-radius: 12px;
  font-size: 0.75rem;
  display: flex;
  align-items: center;
  gap: 0.25rem;
}

.tag-item button {
  background: none;
  border: none;
  color: #64748b;
  cursor: pointer;
  padding: 0;
  font-size: 0.625rem;
}

.tag-item button:hover {
  color: #dc2626;
}
</style>