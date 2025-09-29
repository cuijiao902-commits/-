import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import NotepadView from '../views/NotepadView.vue'
import TodoView from '../views/TodoView.vue'
import PomodoroView from '../views/PomodoroView.vue'
import AIChatView from '../views/AIChatView.vue'
import ProjectView from '../views/ProjectView.vue'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: HomeView
  },
  {
    path: '/notepad',
    name: 'Notepad',
    component: NotepadView
  },
  {
    path: '/todo',
    name: 'Todo',
    component: TodoView
  },
  {
    path: '/pomodoro',
    name: 'Pomodoro',
    component: PomodoroView
  },
  {
    path: '/ai-chat',
    name: 'AIChat',
    component: AIChatView
  },
  {
    path: '/project',
    name: 'Projects',
    component: ProjectView
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router