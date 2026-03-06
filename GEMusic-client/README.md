# GEMusic Client 💎

## 介绍 

**GEMusic Client** 是一款基于 **Vue 3**、**Vite 5**、**Pinia** 和 **Element Plus**
开发的现代化 Web 音乐播放器。后端服务由**GEMusic Server** 提供支持。

## 主要功能

### 游客 (未登录)

- **浏览音乐内容**: 可以浏览歌曲、歌手、歌单等。
- **音乐搜索与播放**: 可以通过关键词搜索音乐，并进行播放操作（支持核心播放控制）。

### 用户 (需注册/登录)

- **包含游客所有功能**
- **用户认证**: 提供注册、登录、注销功能。
- **个人信息管理**: 编辑个人资料（如昵称、简介）并更换头像。
- **内容管理**: 收藏喜爱的歌曲和歌单。

## 技术栈 

- **前端框架**: [Vue 3](https://vuejs.org/)
- **构建工具**: [Vite 5](https://vitejs.dev/)
- **状态管理**: [Pinia](https://pinia.vuejs.org/)
- **UI 库**: [Element Plus](https://element-plus.org/)
- **语言**: TypeScript

## 系统需求 

- **Node.js**: `>=18.12.0`
- **pnpm**: `>=7`

## 安装与启动 



1. **安装依赖** (推荐使用 `pnpm`)

   ```bash
   pnpm install
   ```

2. **配置环境变量**

   - 复制 `.env.development` 文件并重命名为 `.env.development.local`
     (推荐) 或直接修改 `.env.development`。
   - 修改文件中的 `VITE_APP_BASE_API` 为你本地运行或部署的GEMusic
     Server** 后端服务地址。

   ```env
   # .env.development.local
   
   # GEMusic Server API 地址 (示例)
   # 请确保替换为你的实际后端服务地址和端口
   VITE_APP_BASE_API = 'http://localhost:8080'
   ```

   - **注意**: 启动前端应用前，请确保你的 `Vibe Music Server`
     后端服务已经成功配置、启动并正在运行。

3. **启动开发服务器**

   ```bash
   pnpm dev:full
   ```

   启动后，访问浏览器中显示的本地地址即可。

4. **构建项目**

   ```bash
   # 构建生产环境
   pnpm build
   
   # 构建测试环境
   pnpm build:test
   ```

5. **预览构建结果**

   ```bash
   # 预览生产环境构建
   pnpm preview
   
   # 预览测试环境构建
   pnpm preview:test
   ```

## 项目脚本 📜

- `pnpm dev:full`: 启动开发服务器。
- `pnpm build`: 构建生产版本。
- `pnpm preview`: 本地预览生产版本。
- `pnpm build:test`: 构建测试版本。
- `pnpm preview:test`: 本地预览测试版本。
- `pnpm lint`: 使用 ESLint 检查代码规范。
- `pnpm lint:fix`: 使用 ESLint 自动修复代码规范问题。
- `pnpm format`: 使用 Prettier 格式化代码。
- `pnpm type-check`: 使用 vue-tsc 进行 TypeScript 类型检查。

## 项目后台接口 

本项目的前端界面依赖自建的后端服务 **GEMusic Server**
来提供所有的业务逻辑和数据接口。

- 请确保你已经按照 **GEMusic Server**
  项目的说明文档成功部署并运行了后端服务。

## 免责声明 

本项目仅供课程作业学习和技术研究使用。应用内展示的所有音乐内容、用户数据等均由您自行部署和管理的
后端服务提供。请在遵守相关国家和地区的法律法规以及版权政策的前提下使用，请勿用于任何商业用途。

## 常见问题 (FAQ) （其他问题随时Q2786833356）

- **启动时遇到错误怎么办？**

  - 请确保您的 Node.js 和 pnpm 版本满足 [系统需求](#系统需求-⚙️)。
  - 检查 `pnpm install` 过程中是否有报错信息。
  - 确认 `.env.development.local` 或 `.env.development` 中的 `VITE_APP_BASE_API`
    配置是否正确，并且对应的后端 API 服务已成功运行。
