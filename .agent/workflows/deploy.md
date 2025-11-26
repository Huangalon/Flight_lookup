---
description: 如何将航班查询系统部署到网站
---

# 航班查询系统部署指南

本指南介绍如何将 Next.js 航班查询系统部署到生产环境。

## 方法一：部署到 Vercel（推荐 ⭐）

Vercel 是 Next.js 的官方托管平台，提供最佳的性能和最简单的部署流程。

### 步骤：

1. **注册 Vercel 账号**
   - 访问 https://vercel.com
   - 使用 GitHub、GitLab 或 Bitbucket 账号登录

2. **推送代码到 Git 仓库**（如果还没有）
   ```bash
   git init
   git add .
   git commit -m "Ready for deployment"
   git remote add origin <your-git-repo-url>
   git push -u origin main
   ```

3. **在 Vercel 导入项目**
   - 登录 Vercel 后，点击 "Add New Project"
   - 选择你的 Git 仓库
   - Vercel 会自动检测到 Next.js 项目

4. **配置环境变量**
   - 在项目设置中添加环境变量（如果有 .env.local 文件）
   - 例如：API keys、数据库连接等

5. **部署**
   - 点击 "Deploy" 按钮
   - Vercel 会自动构建和部署你的应用
   - 部署完成后会获得一个 `.vercel.app` 域名

6. **自定义域名**（可选）
   - 在项目设置中添加自定义域名
   - 按照提示配置 DNS 记录

### 优势：
- ✅ 零配置，自动优化
- ✅ 全球 CDN 加速
- ✅ 自动 HTTPS
- ✅ Git 集成，推送即部署
- ✅ 免费套餐适合个人项目

---

## 方法二：部署到 Netlify

Netlify 是另一个流行的静态网站托管平台，也支持 Next.js。

### 步骤：

1. **注册 Netlify 账号**
   - 访问 https://netlify.com
   - 使用 Git 账号登录

2. **连接 Git 仓库**
   - 点击 "Add new site" → "Import an existing project"
   - 选择你的 Git 仓库

3. **配置构建设置**
   - Build command: `npm run build`
   - Publish directory: `.next`
   - 安装 Netlify Next.js plugin

4. **部署**
   - 点击 "Deploy site"
   - 获得 `.netlify.app` 域名

---

## 方法三：部署到自己的服务器（VPS）

如果你有自己的服务器（如阿里云、腾讯云、AWS 等），可以手动部署。

### 步骤：

1. **在本地构建项目**
   ```bash
   npm run build
   ```

2. **准备服务器环境**
   - 安装 Node.js (v18 或更高版本)
   - 安装 PM2（进程管理器）
   ```bash
   npm install -g pm2
   ```

3. **上传项目文件**
   - 上传整个项目目录到服务器
   - 或者使用 Git clone

4. **在服务器上安装依赖**
   ```bash
   cd /path/to/flight-lookup
   npm install --production
   ```

5. **启动应用**
   ```bash
   pm2 start npm --name "flight-lookup" -- start
   pm2 save
   pm2 startup
   ```

6. **配置 Nginx 反向代理**（推荐）
   ```nginx
   server {
       listen 80;
       server_name your-domain.com;

       location / {
           proxy_pass http://localhost:3000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```

7. **配置 SSL 证书**（使用 Let's Encrypt）
   ```bash
   sudo certbot --nginx -d your-domain.com
   ```

---

## 方法四：部署到 Docker

使用 Docker 容器化部署，适合需要可移植性的场景。

### 步骤：

1. **创建 Dockerfile**
   ```dockerfile
   FROM node:18-alpine AS base

   # Install dependencies only when needed
   FROM base AS deps
   WORKDIR /app
   COPY package*.json ./
   RUN npm ci

   # Rebuild the source code only when needed
   FROM base AS builder
   WORKDIR /app
   COPY --from=deps /app/node_modules ./node_modules
   COPY . .
   RUN npm run build

   # Production image
   FROM base AS runner
   WORKDIR /app
   ENV NODE_ENV production
   
   RUN addgroup --system --gid 1001 nodejs
   RUN adduser --system --uid 1001 nextjs

   COPY --from=builder /app/public ./public
   COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
   COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

   USER nextjs
   EXPOSE 3000
   ENV PORT 3000

   CMD ["node", "server.js"]
   ```

2. **创建 .dockerignore**
   ```
   node_modules
   .next
   .git
   ```

3. **构建 Docker 镜像**
   ```bash
   docker build -t flight-lookup .
   ```

4. **运行容器**
   ```bash
   docker run -p 3000:3000 flight-lookup
   ```

---

## 部署前检查清单

在部署之前，请确保：

- [ ] 所有功能在本地测试通过
- [ ] 运行 `npm run build` 确保构建成功
- [ ] 检查并配置所有必要的环境变量
- [ ] 移除或保护敏感信息（API keys 等）
- [ ] 更新 `.gitignore` 确保不提交敏感文件
- [ ] 测试生产构建：`npm run build && npm start`
- [ ] 检查性能和 SEO（使用 Lighthouse）

---

## 推荐选择

- **个人项目/小型项目**: Vercel（最简单，免费）
- **需要更多控制**: 自己的 VPS
- **企业级应用**: Docker + Kubernetes
- **静态导出**: Netlify 或 GitHub Pages

---

## 常见问题

**Q: 部署后 API 路由不工作？**
A: 确保你的托管平台支持 Next.js API 路由（Vercel 和 Netlify 都支持）

**Q: 如何设置自定义域名？**
A: 在托管平台的项目设置中添加域名，然后在域名注册商处配置 DNS

**Q: 部署后图片不显示？**
A: 检查图片路径是否正确，使用 Next.js 的 Image 组件

**Q: 如何更新已部署的应用？**
A: 推送代码到 Git 仓库，Vercel/Netlify 会自动重新部署

---

## 下一步

部署完成后，建议：
1. 设置监控和分析（Vercel Analytics、Google Analytics）
2. 配置错误追踪（Sentry）
3. 定期备份数据
4. 设置 CI/CD 流程
