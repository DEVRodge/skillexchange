# 后端开发 Agent 提示词（与前端对齐）

> **用途**：将下列提示词复制给 AI Agent / 编码助手，使其在实现后端时**严格对齐前端功能与数据语义**。  
> **配套文档**：仓库内 [`需求分析书.md`](./需求分析书.md)、[`软件架构与技术栈.md`](./软件架构与技术栈.md)。

---

## 0. 给 Agent 的「总原则」（复制到对话开头）

```text
你是后端开发者。当前仓库已有一个 React 前端（uuskills / skill-exchange），业务规则与数据形状以「前端类型定义 + 路由行为」为准。

硬性要求：
1. 权限与业务规则必须与前端一致：公开列表仅 published；技能编辑/新版本仅 owner；消息仅收件人可见；评论支持 parentId 楼中楼。
2. 持久化层使用 userId（UUID）作为用户主键；对外展示账号（邮箱/手机片段）可与前端的 userLabel 对齐，但鉴权与归属判断禁止只比对展示字符串。
3. 文件与图片：头像/封面/资源包在服务端落对象存储，API 返回 HTTPS URL；不要假设前端长期传 Data URL。
4. 输出必须包含：OpenAPI 3.x（或等价契约）+ 环境变量说明 + 迁移脚本或 schema；关键路径写清请求/响应 JSON 字段名与类型。
5. 首页「目录卡」数字 id 1–37 为前端静态模拟数据（见 src/constants/catalogSkillIds.ts），后端可不实现；若实现统一 catalog 表，需与产品确认，不要与前端 UUID 技能冲突。

请先阅读仓库中以下文件再设计接口：
- src/types/userPublishedSkill.ts
- src/types/skillSocial.ts
- src/constants/skillCategories.ts
- src/App.tsx（路由）
- docs/需求分析书.md、docs/软件架构与技术栈.md

若接口字段名与前端类型不一致，必须在契约中列出「字段映射表」，并说明前端需改哪一处。
```

---

## 1. 前端功能 ↔ 后端能力对照（必须满足）

| 前端能力 | 路由 / 模块 | 后端必须支持 |
|----------|-------------|----------------|
| 登录 / 注册 / 会话 | `/login`、`/register`、`/forgot-password` | 注册、登录、登出、刷新令牌（若 JWT）；`GET /users/me` 含 id、展示账号、昵称/头像 URL |
| 个人资料 | `/profile` | `GET/PATCH` 用户资料；头像 `multipart` → URL |
| 广场列表 + 分类 + 搜索 | `/` | `GET /skills` 分页、过滤 `categoryId`、搜索标题/作者（或等价 query）；仅 `published` |
| 技能详情 | `/skill/:id` | `GET /skills/:id` 含 `versions` 倒序；`offline` 仅作者可见（与需求书待确认项一致） |
| 发布 / 编辑 | `/share`、`/share/:skillId/edit` | `POST/PATCH /skills`；`POST /skills/:id/versions`：新版本；封面与包上传 |
| 我的技能 | `/my-skills` | `GET /skills?mine=true` 或 `/users/me/skills` |
| 评论 | 技能详情内 | `GET/POST /skills/:id/comments`；`parentId` 可选 |
| 消息 | `/messages` | `GET /notifications`；`PATCH` 已读；`POST` 全部已读；新评论时写通知（收件人=技能 owner） |
| OAuth | `/oauth/github/callback` 等 | 与前端 env 约定 code 换 token、账号绑定 |

---

## 2. 与前端类型一致的字段语义（契约核心）

以下与 `src/types/*.ts` 对齐；**后端 JSON 建议使用 snake_case 时在契约中明确映射**。

### 技能 `UserPublishedSkill`

- `id`: string UUID  
- `title`, `description`, `categoryId`: 枚举 `content|office|dev|life|finance|other`  
- `status`: `published` | `offline`  
- `ownerLabel` → 后端建议 `owner_user_id` + `owner_display_account`（或合并进 `GET` 的 `display` 字段）  
- `createdAt` / `updatedAt`: Unix 毫秒（与前端一致）或 ISO 字符串（**契约必须二选一**）  
- `versions`: 数组，**时间倒序**，`[0]` 为最新  

### 版本 `SkillVersion`

- `id`, `version`, `packageFileName`, `releaseNotes`, `createdAt`  
- `coverDataUrl` → 后端改为 `cover_url`（URL）  

### 评论 `SkillComment`

- `skillTargetId` → `skill_id`  
- `parentId`: `null` 为顶层  
- `body` 长度上限建议与前端一致（约 2000 字）  
- `authorUserLabel` / `authorDisplayName` / `authorAvatarDataUrl` → 后端用 `author_id` + 展示字段 + `avatar_url`  

### 通知 `InboxItem`

- `type`: 至少 `comment_on_skill`  
- `recipientLabel` → `recipient_user_id`  
- 含 `skillId`, `skillTitle`, `commentId`, `preview`, `fromDisplayName`, `read`, `createdAt`  

---

## 3. 分阶段提示词（可复制为独立任务）

### 阶段 A：认证与用户基线

```text
实现阶段 A：仅认证与 GET /users/me。
- 密码哈希、JWT 或 Session 与前端约定（Bearer 或 Cookie）。
- 登录响应包含：user_id（UUID）、display_account（对应前端 userLabel 展示）、nickname、avatar_url（可空）。
- 提供 OpenAPI 片段与 .env.example。
- 不要实现技能与评论。
```

### 阶段 B：技能与版本（核心）

```text
实现阶段 B：技能 CRUD + 版本追加 + 文件上传 URL。
- 对齐 src/types/userPublishedSkill.ts；versions[0] 为最新。
- GET /skills 公开列表仅 published；支持 category、分页、搜索（标题/作者）。
- POST 创建技能需登录；owner 为当前用户。
- PATCH 仅 owner；POST .../versions 仅 owner。
- 上传接口返回可访问 URL，数据库仅存 URL 与元数据。
- 对照 docs/需求分析书.md 第 3.3 节。
```

### 阶段 C：用户资料

```text
实现阶段 C：PATCH 用户昵称、简介、头像；GET 合并进 /users/me 或单独 profile。
- 对齐前端 UserProfile（nickname、avatar、bio）。
```

### 阶段 D：评论

```text
实现阶段 D：GET/POST 技能评论，支持 parentId。
- 对齐 SkillComment；防 XSS、限流可选。
- 创建评论后写入通知（阶段 E 可同迭代完成）。
```

### 阶段 E：站内通知

```text
实现阶段 E：GET /notifications、已读、全部已读。
- 对齐 InboxItem；仅 recipient 可见。
- 可选：WebSocket/SSE 推送事件（见 docs/软件架构与技术栈.md §5.5），REST 仍为权威。
```

---

## 4. 验收清单（Agent 自检）

在宣称「与前端一致」前确认：

- [ ] OpenAPI 已发布，且与 `src/types` 可逐字段对照  
- [ ] `GET /skills` 行为与首页「分类 + 搜索」语义一致  
- [ ] 技能 owner 与编辑/发版本权限一致  
- [ ] 评论与通知链路完整（作者收到通知）  
- [ ] CORS 与鉴权头允许前端源（如 `http://localhost:3000`）  

---

## 5. 文档修订

| 版本 | 日期 | 说明 |
|------|------|------|
| 0.1 | 2026-03 | 初稿：总原则、对照表、分阶段提示词 |

---

*前端第一版已冻结；后端以本提示词 + OpenAPI 为唯一契约来源，与需求书冲突时以「前端实际类型与路由」为准并记录变更。*
