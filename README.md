# 开发模板

此仓库按分支存放六套起步项目。`main` 提供选择工具和说明。用普通 Git 克隆即可取得分支，运行工具需要 Node.js 18 或更高版本。

## 选一个模板

```sh
git clone https://github.com/ptsfdtz/Template.git
cd Template
node create.mjs --list
node create.mjs react ../my-app
cd ../my-app
git init
pnpm install --frozen-lockfile
pnpm dev
```

工具读取已经获取到本地的模板提交，只导出该提交跟踪的文件。它不会切换当前分支、复制本地改动、沿用仓库远端或自动安装依赖。请先创建目标目录的父目录。若目标已存在，会中止且不覆盖。项目名称、窗口标题和应用标识保留模板原值，发布前请改成自己的信息。

| 参数与源码分支 | 项目类型 | 进入新目录后的入口 |
|---|---|---|
| [react](https://github.com/ptsfdtz/Template/tree/react) | React + Vite | `pnpm install --frozen-lockfile` 和 `pnpm dev` |
| [vue](https://github.com/ptsfdtz/Template/tree/vue) | Vue + Vite | 同上，用 `pnpm build` 检查类型和打包 |
| [nextjs](https://github.com/ptsfdtz/Template/tree/nextjs) | Next.js | 同上，生产运行先 `pnpm build`，再 `pnpm start` |
| [tauri/shadcn-ui](https://github.com/ptsfdtz/Template/tree/tauri/shadcn-ui) | Tauri + shadcn/ui | 前端可直接用 pnpm。桌面构建另需 Rust、Tauri CLI 和系统依赖，配置在 `src-tauri` |
| [wails](https://github.com/ptsfdtz/Template/tree/wails) | Wails | Go 项目在根目录，前端在 `frontend`。安装 Wails 后使用 `wails dev` |
| [monorepo](https://github.com/ptsfdtz/Template/tree/monorepo) | 前后端同仓 | 在 `client` 安装并运行前端，在 `server` 用 `go run .` 运行服务 |

## 维护和核验

`node create.mjs --check` 校验本地分支和必要文件。`node --test test.mjs` 把各模板复制到隔离临时目录，检查入口、中文路径、未携带 Git 历史和拒绝覆盖。测试不执行第三方项目代码。

如果以前只克隆了 main，可先执行 `git fetch origin '+refs/heads/*:refs/remotes/origin/*'`。脚本优先使用 `origin` 的本地远程跟踪分支，其次使用同名本地分支。想直接查看源代码，也可以单独执行 `git clone --single-branch --branch vue https://github.com/ptsfdtz/Template.git`。
