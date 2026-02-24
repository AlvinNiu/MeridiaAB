# Vercel 部署指南

## 方式一：通过 Vercel CLI 部署（推荐）

### 1. 安装 Vercel CLI
```bash
npm i -g vercel
```

### 2. 登录 Vercel
```bash
vercel login
```
按提示在浏览器中完成授权

### 3. 部署前端
```bash
cd frontend
vercel --prod
```

首次部署会提示配置：
- `Set up and deploy "~/MeridiaAB/frontend"?` 选择 **Y**
- `Which scope do you want to deploy to?` 选择你的账号
- `Link to existing project?` 选择 **N**（创建新项目）
- `What's your project name?` 输入 **meridia-ab**
- `Which directory is your code located?` 输入 **./**（当前目录）

部署完成后会输出访问地址，类似：
```
🔍  Inspect: https://vercel.com/xxx/meridia-ab/xxxx
✅  Production: https://meridia-ab-xxx.vercel.app
```

---

## 方式二：通过 GitHub 自动部署（推荐长期维护）

### 1. 推送代码到 GitHub
```bash
git push origin master
```

### 2. 在 Vercel 网站操作
1. 访问 https://vercel.com/new
2. 选择 **Import Git Repository**
3. 授权并选择你的 GitHub 仓库 `AlvinNiu/MeridiaAB`
4. 配置：
   - **Framework Preset**: Vite
   - **Root Directory**: `frontend`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
5. 点击 **Deploy**

### 3. 后续更新
只要推送代码到 GitHub，Vercel 会自动重新部署：
```bash
git add .
git commit -m "update"
git push
```

---

## 注意事项

1. **国内访问**：Vercel 在国内访问可能较慢，可以考虑：
   - 绑定自定义域名（国内域名 + CDN）
   - 或者使用 Vercel 的国内加速服务

2. **环境变量**：如果需要配置环境变量，在 Vercel 控制台的项目设置中添加

3. **Mock 数据**：当前部署版本使用 Mock 数据（内存存储），刷新页面数据会重置

4. **访问地址示例**：
   - https://meridia-ab.vercel.app
   - https://meridia-ab-xxx.vercel.app（xxx 是你的用户ID）

---

## 快速分享给他人

部署完成后，直接发送链接给对方即可：
```
https://meridia-ab-xxx.vercel.app
```

对方无需安装任何环境，打开浏览器即可访问！
