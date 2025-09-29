// 项目管理本地存储工具

// 存储键名常量
const STORAGE_KEYS = {
  PROJECTS: 'ai-notepad-projects',
  TASKS: 'ai-notepad-tasks'
}

// 默认看板列
const DEFAULT_COLUMNS = [
  { id: 'todo', title: '待办', color: '#f3f4f6' },
  { id: 'in-progress', title: '进行中', color: '#dbeafe' },
  { id: 'review', title: '待审核', color: '#fef3c7' },
  { id: 'done', title: '已完成', color: '#d1fae5' }
]

/**
 * 生成唯一ID
 * @returns {string} 唯一标识符
 */
export function generateId() {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9)
}

/**
 * 获取当前时间的ISO字符串
 * @returns {string} ISO时间字符串
 */
export function getCurrentTime() {
  return new Date().toISOString()
}

/**
 * 创建新项目对象
 * @param {Object} projectData 项目数据
 * @returns {Object} 完整的项目对象
 */
export function createProject(projectData = {}) {
  const now = getCurrentTime()
  return {
    id: generateId(),
    name: projectData.name || '',
    description: projectData.description || '',
    color: projectData.color || '#3b82f6',
    columns: projectData.columns || DEFAULT_COLUMNS,
    members: projectData.members || [],
    createdBy: projectData.createdBy || 'current-user',
    createdAt: now,
    updatedAt: now,
    ...projectData
  }
}

/**
 * 创建新任务对象
 * @param {Object} taskData 任务数据
 * @returns {Object} 完整的任务对象
 */
export function createTask(taskData = {}) {
  const now = getCurrentTime()
  return {
    id: generateId(),
    title: taskData.title || '',
    description: taskData.description || '',
    projectId: taskData.projectId || '',
    columnId: taskData.columnId || 'todo',
    assignee: taskData.assignee || '',
    priority: taskData.priority || 'medium', // low, medium, high
    dueDate: taskData.dueDate || null,
    tags: taskData.tags || [],
    order: taskData.order || 0,
    createdBy: taskData.createdBy || 'current-user',
    createdAt: now,
    updatedAt: now,
    ...taskData
  }
}

/**
 * 从localStorage加载项目
 * @returns {Array} 项目数组
 */
export function loadProjects() {
  try {
    const projectsJson = localStorage.getItem(STORAGE_KEYS.PROJECTS)
    if (!projectsJson) return []
    
    const projects = JSON.parse(projectsJson)
    return Array.isArray(projects) ? projects : []
  } catch (error) {
    console.error('加载项目失败:', error)
    return []
  }
}

/**
 * 保存项目到localStorage
 * @param {Array} projects 项目数组
 * @returns {boolean} 是否保存成功
 */
export function saveProjects(projects) {
  try {
    if (!Array.isArray(projects)) {
      throw new Error('项目数据必须是数组格式')
    }
    
    localStorage.setItem(STORAGE_KEYS.PROJECTS, JSON.stringify(projects))
    return true
  } catch (error) {
    console.error('保存项目失败:', error)
    return false
  }
}

/**
 * 从localStorage加载任务
 * @returns {Array} 任务数组
 */
export function loadTasks() {
  try {
    const tasksJson = localStorage.getItem(STORAGE_KEYS.TASKS)
    if (!tasksJson) return []
    
    const tasks = JSON.parse(tasksJson)
    return Array.isArray(tasks) ? tasks : []
  } catch (error) {
    console.error('加载任务失败:', error)
    return []
  }
}

/**
 * 保存任务到localStorage
 * @param {Array} tasks 任务数组
 * @returns {boolean} 是否保存成功
 */
export function saveTasks(tasks) {
  try {
    if (!Array.isArray(tasks)) {
      throw new Error('任务数据必须是数组格式')
    }
    
    localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks))
    return true
  } catch (error) {
    console.error('保存任务失败:', error)
    return false
  }
}

/**
 * 添加新项目
 * @param {Object} projectData 项目数据
 * @returns {Object|null} 创建的项目对象或null
 */
export function addProject(projectData) {
  try {
    const projects = loadProjects()
    const newProject = createProject(projectData)
    projects.unshift(newProject) // 添加到数组开头
    
    if (saveProjects(projects)) {
      return newProject
    }
    return null
  } catch (error) {
    console.error('添加项目失败:', error)
    return null
  }
}

/**
 * 更新项目
 * @param {string} projectId 项目ID
 * @param {Object} updateData 更新的数据
 * @returns {Object|null} 更新后的项目对象或null
 */
export function updateProject(projectId, updateData) {
  try {
    const projects = loadProjects()
    const projectIndex = projects.findIndex(project => project.id === projectId)
    
    if (projectIndex === -1) {
      throw new Error('未找到指定项目')
    }
    
    projects[projectIndex] = {
      ...projects[projectIndex],
      ...updateData,
      updatedAt: getCurrentTime()
    }
    
    if (saveProjects(projects)) {
      return projects[projectIndex]
    }
    return null
  } catch (error) {
    console.error('更新项目失败:', error)
    return null
  }
}

/**
 * 删除项目
 * @param {string} projectId 项目ID
 * @returns {boolean} 是否删除成功
 */
export function deleteProject(projectId) {
  try {
    const projects = loadProjects()
    const filteredProjects = projects.filter(project => project.id !== projectId)
    
    if (filteredProjects.length === projects.length) {
      throw new Error('未找到指定项目')
    }
    
    // 同时删除该项目下的所有任务
    const tasks = loadTasks()
    const filteredTasks = tasks.filter(task => task.projectId !== projectId)
    
    return saveProjects(filteredProjects) && saveTasks(filteredTasks)
  } catch (error) {
    console.error('删除项目失败:', error)
    return false
  }
}

/**
 * 添加新任务
 * @param {Object} taskData 任务数据
 * @returns {Object|null} 创建的任务对象或null
 */
export function addTask(taskData) {
  try {
    const tasks = loadTasks()
    
    // 计算任务在列中的顺序
    const columnTasks = tasks.filter(task => 
      task.projectId === taskData.projectId && task.columnId === taskData.columnId
    )
    const maxOrder = columnTasks.length > 0 ? Math.max(...columnTasks.map(t => t.order)) : -1
    
    const newTask = createTask({
      ...taskData,
      order: maxOrder + 1
    })
    
    tasks.unshift(newTask)
    
    if (saveTasks(tasks)) {
      return newTask
    }
    return null
  } catch (error) {
    console.error('添加任务失败:', error)
    return null
  }
}

/**
 * 更新任务
 * @param {string} taskId 任务ID
 * @param {Object} updateData 更新的数据
 * @returns {Object|null} 更新后的任务对象或null
 */
export function updateTask(taskId, updateData) {
  try {
    const tasks = loadTasks()
    const taskIndex = tasks.findIndex(task => task.id === taskId)
    
    if (taskIndex === -1) {
      throw new Error('未找到指定任务')
    }
    
    tasks[taskIndex] = {
      ...tasks[taskIndex],
      ...updateData,
      updatedAt: getCurrentTime()
    }
    
    if (saveTasks(tasks)) {
      return tasks[taskIndex]
    }
    return null
  } catch (error) {
    console.error('更新任务失败:', error)
    return null
  }
}

/**
 * 删除任务
 * @param {string} taskId 任务ID
 * @returns {boolean} 是否删除成功
 */
export function deleteTask(taskId) {
  try {
    const tasks = loadTasks()
    const filteredTasks = tasks.filter(task => task.id !== taskId)
    
    if (filteredTasks.length === tasks.length) {
      throw new Error('未找到指定任务')
    }
    
    return saveTasks(filteredTasks)
  } catch (error) {
    console.error('删除任务失败:', error)
    return false
  }
}

/**
 * 移动任务到不同列或调整顺序
 * @param {string} taskId 任务ID
 * @param {string} targetColumnId 目标列ID
 * @param {number} targetOrder 目标顺序
 * @returns {boolean} 是否移动成功
 */
export function moveTask(taskId, targetColumnId, targetOrder) {
  try {
    const tasks = loadTasks()
    const taskIndex = tasks.findIndex(task => task.id === taskId)
    
    if (taskIndex === -1) {
      throw new Error('未找到指定任务')
    }
    
    const task = tasks[taskIndex]
    const oldColumnId = task.columnId
    const oldOrder = task.order
    
    // 更新任务的列和顺序
    tasks[taskIndex] = {
      ...task,
      columnId: targetColumnId,
      order: targetOrder,
      updatedAt: getCurrentTime()
    }
    
    // 重新排序其他任务
    tasks.forEach((t, index) => {
      if (index === taskIndex || t.projectId !== task.projectId) return
      
      if (oldColumnId === targetColumnId) {
        // 同一列内移动
        if (oldOrder < targetOrder) {
          // 向下移动
          if (t.columnId === targetColumnId && t.order > oldOrder && t.order <= targetOrder) {
            t.order--
          }
        } else {
          // 向上移动
          if (t.columnId === targetColumnId && t.order >= targetOrder && t.order < oldOrder) {
            t.order++
          }
        }
      } else {
        // 跨列移动
        if (t.columnId === oldColumnId && t.order > oldOrder) {
          t.order--
        }
        if (t.columnId === targetColumnId && t.order >= targetOrder) {
          t.order++
        }
      }
    })
    
    return saveTasks(tasks)
  } catch (error) {
    console.error('移动任务失败:', error)
    return false
  }
}

/**
 * 根据项目ID获取任务
 * @param {string} projectId 项目ID
 * @returns {Array} 任务数组
 */
export function getTasksByProject(projectId) {
  try {
    const tasks = loadTasks()
    return tasks
      .filter(task => task.projectId === projectId)
      .sort((a, b) => a.order - b.order)
  } catch (error) {
    console.error('获取项目任务失败:', error)
    return []
  }
}

/**
 * 根据项目ID和列ID获取任务
 * @param {string} projectId 项目ID
 * @param {string} columnId 列ID
 * @returns {Array} 任务数组
 */
export function getTasksByColumn(projectId, columnId) {
  try {
    const tasks = loadTasks()
    return tasks
      .filter(task => task.projectId === projectId && task.columnId === columnId)
      .sort((a, b) => a.order - b.order)
  } catch (error) {
    console.error('获取列任务失败:', error)
    return []
  }
}

/**
 * 根据ID获取项目
 * @param {string} projectId 项目ID
 * @returns {Object|null} 项目对象或null
 */
export function getProjectById(projectId) {
  try {
    const projects = loadProjects()
    return projects.find(project => project.id === projectId) || null
  } catch (error) {
    console.error('获取项目失败:', error)
    return null
  }
}

/**
 * 根据ID获取任务
 * @param {string} taskId 任务ID
 * @returns {Object|null} 任务对象或null
 */
export function getTaskById(taskId) {
  try {
    const tasks = loadTasks()
    return tasks.find(task => task.id === taskId) || null
  } catch (error) {
    console.error('获取任务失败:', error)
    return null
  }
}

/**
 * 搜索项目
 * @param {string} query 搜索关键词
 * @returns {Array} 匹配的项目数组
 */
export function searchProjects(query) {
  try {
    if (!query || typeof query !== 'string') {
      return []
    }
    
    const projects = loadProjects()
    const searchQuery = query.toLowerCase().trim()
    
    return projects.filter(project => {
      return project.name.toLowerCase().includes(searchQuery) ||
             project.description.toLowerCase().includes(searchQuery)
    })
  } catch (error) {
    console.error('搜索项目失败:', error)
    return []
  }
}

/**
 * 搜索任务
 * @param {string} query 搜索关键词
 * @param {string} projectId 项目ID（可选）
 * @returns {Array} 匹配的任务数组
 */
export function searchTasks(query, projectId = null) {
  try {
    if (!query || typeof query !== 'string') {
      return []
    }
    
    const tasks = loadTasks()
    const searchQuery = query.toLowerCase().trim()
    
    return tasks.filter(task => {
      const matchesQuery = task.title.toLowerCase().includes(searchQuery) ||
                          task.description.toLowerCase().includes(searchQuery)
      
      const matchesProject = projectId ? task.projectId === projectId : true
      
      return matchesQuery && matchesProject
    })
  } catch (error) {
    console.error('搜索任务失败:', error)
    return []
  }
}