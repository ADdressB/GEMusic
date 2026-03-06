/**
 * 应用程序入口文件
 * 负责创建Vue应用实例、注册插件和挂载应用
 */

// 导入Vue核心函数
import { createApp } from 'vue'
// 导入根组件
import App from './App.vue'
// 导入路由配置
import router from './routers/index'
// 导入状态管理Store
import Store from '@/stores'
// 导入ElementPlus组件库
import ElementPlus from 'element-plus'
// 导入ElementPlus中文语言包
import zhCn from 'element-plus/dist/locale/zh-cn.mjs'
// 导入ElementPlus默认样式
import 'element-plus/dist/index.css'
// 导入应用自定义样式
import './style/index.scss'

// 创建Vue应用实例
const app = createApp(App)

// 注册路由插件
app.use(router)

// 注册状态管理插件
app.use(Store)

// 注册ElementPlus组件库并配置中文语言
app.use(ElementPlus, {
  locale: zhCn, // 设置组件库语言为中文
})

// 将应用挂载到DOM元素
app.mount('#app')
