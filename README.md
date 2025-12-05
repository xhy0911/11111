# 丝路·时空之门 - 历史与社会综合探究智能评价系统

## 📋 项目简介
这是一个专为历史教育设计的智能评价系统，利用AI技术对学生的历史探究作业进行分析和评分，帮助教师更高效地评估学生的历史核心素养发展情况。

## 🛠️ 技术栈
- **前端框架**: React 18+
- **语言**: TypeScript
- **构建工具**: Vite
- **样式**: Tailwind CSS
- **路由**: React Router
- **状态管理**: Context API + localStorage
- **图表可视化**: Recharts
- **动画**: Framer Motion
- **通知**: Sonner
- **类型验证**: Zod

## 🚀 快速开始

### 本地开发

1. **克隆项目**
```bash
git clone <项目地址>
cd <项目目录>
```

2. **安装依赖**
```bash
# 使用npm
npm install

# 或使用pnpm（推荐）
pnpm install
```

3. **启动开发服务器**
```bash
npm run dev
# 或
pnpm dev
```

开发服务器将在 http://localhost:3000 启动

### 构建生产版本

```bash
npm run build
# 或
pnpm build
```

构建后的文件将生成在 `dist` 目录中

## 🌐 部署指南

以下是几种常见的部署方式：

### 1. Vercel 部署（推荐）

1. 访问 [Vercel](https://vercel.com/) 并登录
2. 点击 "New Project"
3. 选择您的 Git 仓库
4. 配置构建设置：
   - 构建命令: `npm run build` 或 `pnpm build`
   - 输出目录: `dist`
5. 点击 "Deploy" 开始部署

### 2. Netlify 部署

1. 访问 [Netlify](https://www.netlify.com/) 并登录
2. 点击 "Add new site" > "Import an existing project"
3. 连接您的 Git 仓库
4. 配置构建设置：
   - Build command: `npm run build` 或 `pnpm build`
   - Publish directory: `dist`
5. 点击 "Deploy site" 开始部署

### 3. GitHub Pages 部署

1. 安装 `gh-pages` 依赖
```bash
npm install -D gh-pages
# 或
pnpm add -D gh-pages
```

2. 在 `package.json` 中添加脚本
```json
"scripts": {
  // ...其他脚本
  "deploy": "gh-pages -d dist"
}
```

3. 构建并部署
```bash
npm run build
npm run deploy
```

### 4. 自定义服务器部署

1. 构建生产版本
```bash
npm run build
```

2. 将 `dist` 目录中的所有文件上传到您的服务器
3. 配置您的Web服务器（如Nginx、Apache等）指向 `dist` 目录

**Nginx示例配置**：
```nginx
server {
  listen 80;
  server_name your-domain.com;
  
  root /path/to/your/project/dist;
  index index.html;
  
  location / {
    try_files $uri $uri/ /index.html;
  }
}
```

## ⚙️ 配置说明

### 环境变量

项目默认使用localStorage进行数据存储，不需要额外的后端服务。如果您需要集成真实的API，可以在环境变量中配置：

创建一个 `.env` 文件在项目根目录：
```
VITE_API_KEY=your_api_key_here
```

### 数据存储

系统使用localStorage进行数据持久化，支持通过教室ID功能在不同设备间共享数据：
1. 教师通过生成唯一的教室ID来创建一个"班级"
2. 学生使用该教室ID访问系统并提交作业
3. 所有使用相同教室ID的设备都能查看同一批作业数据

## 💡 使用说明

### 教师端
1. 选择"教师端"身份登录（默认密码：123456）
2. 系统会自动生成教室ID或使用URL中的教室ID
3. 通过"班级分享链接"按钮获取专属链接并分享给学生
4. 收到学生提交后，可以使用AI功能进行评分和生成详细评价
5. 可以查看和管理所有已批改和待批改的作业

### 学生端
1. 选择"学生端"身份
2. 输入教师提供的教室ID
3. 填写个人信息和探究内容
4. 上传相关照片（可选但推荐）
5. 提交作业后等待教师评分

## 📊 功能特点

1. **历史核心素养评价**：评估学生在唯物史观、时空观念、史料实证、历史解释、家国情怀五个维度的表现
2. **雷达图可视化**：直观展示学生各维度素养发展情况
3. **AI智能评分**：提供详实的评语和个性化的改进建议
4. **教室ID系统**：支持多设备数据同步和班级管理
5. **响应式设计**：完美适配电脑和移动设备
6. **深色模式支持**：提供舒适的阅读体验

## 🛡️ 安全性考虑

- 教师登录使用简单密码验证（生产环境建议增强安全措施）
- 所有数据存储在用户本地浏览器中，保护隐私
- 支持清空和重置数据功能

## 🔧 常见问题与解决方案

### 1. 数据同步问题

**问题**：在手机上提交作业后在电脑上看不到
**解决方案**：确保在所有设备上都使用相同的教室ID，并点击"刷新数据列表"按钮

### 2. 图片上传问题

**问题**：图片上传失败或速度慢
**解决方案**：
- 确保网络连接稳定
- 尝试先将照片保存到相册，再从相册选择上传
- iPhone用户建议上传截图而非原始照片，以减小文件大小

### 3. 存储空间不足

**问题**：localStorage空间不足导致保存失败
**解决方案**：清除浏览器缓存或使用其他浏览器

## 🤝 贡献指南

欢迎对项目进行改进和优化，如有任何问题或建议，请提交Issue或Pull Request。

## 📝 许可证

本项目采用MIT许可证。

---

© {new Date().getFullYear()} 丝路·时空之门 - 历史与社会综合探究智能评价系统