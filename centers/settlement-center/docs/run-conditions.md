> 并入说明：本文件原属 `msc-settlement-prototype` skill（已并入本 skill）。文中「skill / assets/templates/project-starter」等路径对应本目录的 `templates/piso-mobile/`，规范以 `../../mobile/GUIDE.md` 为准；截图在 `../screenshots/`。

# 运行条件

> 起步、校验、预览的环境与命令。运行资源完整，不依赖个人路径。

## 1. 环境

| 项 | 要求 |
|---|---|
| Node | ≥ 20（源码用 Vite 8，建议 Node 20/22 LTS；截图脚本用到的内置 WebSocket 需 Node 22+） |
| 包管理 | npm（源码附 `package-lock.json`） |
| 浏览器 | 任意现代浏览器预览；三宽度自检用 headless Chrome（系统自带或 `npx`） |

## 2. 起步

```bash
# 1. 复制模板到目标目录
cp -r <skill>/assets/templates/project-starter <target>/
cd <target>

# 2. 安装
npm install
```

## 3. 命令（来自模板 package.json）

| 命令 | 作用 | 何时跑 |
|---|---|---|
| `npm run dev` | 起 Vite dev server（`--host` 已内置，可局域网访问） | 开发 / 预览 |
| `npm run dev -- --port <port>` | 指定端口 | 多实例并行 |
| `npm run typecheck` | `vue-tsc --noEmit` 类型检查 | **每次生成后必跑，0 错误才算通过** |
| `npm run build` | `vue-tsc --noEmit && vite build` | 发布前 / 质量门禁 G2 |
| `npm run preview` | 预览构建产物 | 验证独立运行 |

> ⚠️ Vite dev **不做类型检查**。模板里的 TS 注解错误、错误 props 不会报错而是**白屏**。所以生成后必须 `npm run typecheck`。

## 4. 预览方式

- **桌面浏览器**：直接开 dev / preview 地址。MobileShell 在 ≥ 500px 时固定 375 宽居中模拟手机屏。
- **手机 / 局域网**：`npm run dev` 已带 `--host`，用电脑局域网 IP + 端口访问。
- **hash 路由**：所有页面地址形如 `http://localhost:<port>/#/<route>`，静态托管无需服务端 fallback。
- **产物放子路径**：`base=./` 相对路径，`dist/` 可直接放任意子目录或静态服务器。

## 5. 长时间进程注意

- dev server / watch 属长驻进程，由 agent 用后台进程方式起（不要用会阻塞的前台 bash）。
- 测试 / 构建用一次性执行（`npm run build`、`npm run typecheck`），不要用 watch 模式。
