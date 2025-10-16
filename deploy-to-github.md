# 部署到GitHub指南

## 步骤1：在GitHub创建仓库
1. 访问 https://github.com
2. 登录账号 jokerfound
3. 点击右上角 "+" → "New repository"
4. 仓库名: poetwork
5. 描述: 恐怖校园网页游戏
6. 选择 Public（公开）
7. 不要初始化README（因为已有项目）
8. 点击 "Create repository"

## 步骤2：本地Git操作
```bash
# 进入项目目录
cd scary/start

# 初始化Git仓库
git init

# 配置用户信息
git config user.name "jokerfound"
git config user.email "你的邮箱@example.com"

# 添加所有文件
git add .

# 提交更改
git commit -m "Initial commit: 恐怖校园游戏"

# 添加远程仓库
git remote add origin https://github.com/jokerfound/poetwork.git

# 推送代码
git branch -M main
git push -u origin main
```

## 步骤3：启用GitHub Pages
1. 进入仓库设置 (Settings)
2. 左侧选择 Pages
3. Source 选择 "Deploy from a branch"
4. Branch 选择 main，文件夹选择 / (root)
5. 点击 Save

## 步骤4：访问游戏
部署完成后，游戏将在以下地址可访问：
https://jokerfound.github.io/poetwork/

## 注意事项
- 确保 `dist` 文件夹已构建完成
- 如果推送遇到问题，可能需要先拉取远程更改
- GitHub Pages 部署可能需要几分钟生效