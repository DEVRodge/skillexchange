# uuskills

中文实用技能分享与交换社区的前端应用。npm 包名为 `skill-exchange`，网站品牌为 **uuskills**。

## 本地运行

**环境要求：** Node.js 18+（建议 LTS）

```bash
npm install
npm run dev
```

默认在 `http://localhost:3000` 启动（见 `package.json` 中 `dev` 脚本）。

## 脚本说明

| 命令 | 说明 |
|------|------|
| `npm run dev` | 开发服务器 |
| `npm run build` | 生产构建 |
| `npm run preview` | 预览构建产物 |
| `npm run lint` | TypeScript 类型检查 |
| `npm run clean` | 删除 `dist` 目录 |

## 技术栈

React 19、Vite 6、TypeScript、Tailwind CSS 4、React Router、Motion。

接入后端时，可将 API 基址写入 `.env.local`（参考 `.env.example`）。
