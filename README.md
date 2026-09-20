# 青禾共耕 · AI_Help_Farmers

> 一个连接 **高校师生** 与 **乡村果农** 的助农小程序：用 AI 图识别降低沟通门槛，用「拍照提问 → 果农/专家解答 → 产地直供下单」把知识流动变成信任交易。

[![uni-app](https://img.shields.io/badge/uni-app-Vue2-2B9939?logo=vue.js&logoColor=white)](https://uniapp.dcloud.net.cn/)
[![Vue](https://img.shields.io/badge/Vue-2.6-4FC08D?logo=vue.js&logoColor=white)](https://v2.vuejs.org/)
[![Node.js](https://img.shields.io/badge/Node.js-Express-339933?logo=node.js&logoColor=white)](https://expressjs.com/)
[![MySQL](https://img.shields.io/badge/MySQL-8.0-4479A1?logo=mysql&logoColor=white)](https://www.mysql.com/)
[![Platform](https://img.shields.io/badge/Platform-微信小程序%20%7C%20H5%20%7C%20App-07C160?logo=wechat&logoColor=white)](#-快速开始)

---

## 📖 项目简介

「青禾共耕」面向 **乡村振兴 + 高校助农** 场景，核心要解决的问题是：城市里的学生想买放心的农产品却「不会挑、不会看」，而乡村果农有经验、有货源却缺少直达消费者的通道。

平台以「**问答**」为交互核心，向外延展到商城与市场价格服务，形成一条完整的链路：

```
拍照提问  →  AI 果蔬识别  →  果农/专家解答  →  建立信任  →  产地直供下单
                                  ↓
                        经验沉淀为果农数字身份与信用
```

三个角色在同一个平台里各取所需：

| 角色 | 得到什么 |
| --- | --- |
| **学生 / 教师（校方）** | 有出处、可信赖的农产品建议与购买入口，可溯源、价格透明 |
| **果农** | 经验被看见、被采纳，多了一条直达高校的销路 |
| **校方 / 合作社** | 助农与产教融合的落地场景，采购与帮扶过程可公示 |

> 完整的商业方案与产品思路见 [`docs/AI共创平台—乡亲问答_方案.md`](docs/AI共创平台—乡亲问答_方案.md)。

---

## ✨ 功能特性

### 📷 AI 拍照提问
- 拍照或从相册选取果蔬图片，上传至后端调用 **百度 AI 果蔬识别** 接口
- 自动给出品类与置信度（如「猕猴桃 置信度 92.3%」），并预填问题草稿「这是 XXX 吗？」
- 识别结果仅作参考，最终判断权交给果农与社区（符合"AI 辅助而非 AI 拍板"的设计原则）

### 💬 乡亲问答社区
- 问答信息流：提问（含图）+ 果农/专家回答 + 「有用」点赞数 + 追问数
- 用户身份区分 **学生（school）** 与 **果农（farmer）**，后端统一映射为 `1 = 学生 / 2 = 果农`
- 问题详情 / 追问页面（`QuestionDetail`）目前仅完成了跳转入口，页面本身尚未实现

### 🛒 产地直供商城
- 果农发布商品：名称、产地、价格、最多 3 张实拍图
- 商品列表联表展示果农昵称与头像，实现"买谁的、谁种的"可追溯
- 学生端下单流程（我的订单）与果农端商品管理（我的商品）按角色分流展示

### 📈 市场价格服务
- 按关键词查询果蔬的 **最高价 / 最低价 / 平均价**，并按京东、拼多多、天猫做 **平台横向对比**
- 近一个月 **热度榜单**：销量、增长率、涨跌趋势
- **价格历史** 曲线（默认近 30 天）用于趋势判断
- 搜索联想建议；`POST /api/market/refresh` 可触发一次"采集 → 归一化 → 落库 → 汇总返回"
  > ⚠️ 当前 `market_price_ingest.js` 中的三个 Provider 为占位实现，未配置 API Key 时返回示例数据；填入 `JD_API_URL` / `PDD_API_URL` / `TMALL_API_URL` 等环境变量后即可接入真实数据源。

### 👤 用户体系
- 分角色注册：**校方**（姓名 / 学校 / 学号工号）与 **果农**（姓名 / 地址 / 个人介绍）
- 头像上传、个人资料页、我的提问 / 我的商品 / 我的订单、退出登录
- 启动页（BootPage）做登录态判断与路由分发

---

## 🧱 技术栈

**前端（`my-project/`）**

- [uni-app](https://uniapp.dcloud.net.cn/) + **Vue 2**（`@dcloudio/uni-app 2.0.2`）+ Vuex
- 一套代码可编译到 **微信小程序 / H5 / App / 其他小程序平台**
- 原生 `uni.request` / `uni.uploadFile` 与后端通信，`uni.getStorageSync` 保存登录态
- FontAwesome 图标 + 自定义中文字体（`static/fonts/`）
- 页面顶部导航栏统一 `navigationStyle: custom`，配合自绘 navbar 与动态布局

**后端（`rural_backend/`）**

- **Node.js + Express 5**
- **MySQL**（`mysql2`）
- `multer` 处理图片上传，`uploads/` 目录静态托管
- `axios` 调用百度 AI 开放平台
- `cors` 放开跨域，方便小程序/H5 直连

---

## 📂 目录结构

```
AI_Help_Farmers/
├── my-project/                     # uni-app 前端工程
│   ├── src/
│   │   ├── pages/
│   │   │   ├── BootPage/           # 启动页：登录态判断与路由分发
│   │   │   ├── Home/               # 首页：轮播 / 功能入口 / 最新问答 / 推荐果农
│   │   │   ├── LoginRegistration/  # 分角色注册（校方 / 果农）
│   │   │   ├── Ask/                # 拍照提问 + AI 识别
│   │   │   ├── Forums/             # 问答社区列表
│   │   │   ├── Market/             # 产地直供商城
│   │   │   ├── PublishProducts/    # 果农发布商品
│   │   │   ├── MarketPrice/        # 市场价格查询 / 热度榜 / 平台对比
│   │   │   ├── UserContent/        # 个人中心
│   │   │   ├── AIGenerate/         # 预留：AI 生成（空文件）
│   │   │   └── Links/              # 预留：外链页（空文件）
│   │   ├── static/                 # 图片与字体资源
│   │   ├── pages.json              # 路由与全局样式配置
│   │   ├── manifest.json           # 各端打包配置（App / 小程序）
│   │   ├── uni.scss                # 全局样式变量
│   │   └── App.vue / main.js       # 应用入口
│   ├── public/index.html
│   └── package.json
├── rural_backend/                  # Node.js 后端服务
│   ├── server.js                   # 服务入口：全部 HTTP 接口
│   ├── baiduAI.js                  # 百度 AI 果蔬识别（token 缓存 + 识别）
│   ├── market_price_api.js         # 市场价格查询接口（5 个 handler）
│   ├── market_price_ingest.js      # 价格数据采集 / 归一化 / 入库
│   ├── market_price_setup.sql      # 市场价格相关建表 + 模拟数据
│   ├── server_update_snippet.js    # 历史留存：接口注册步骤说明（非运行代码）
│   └── uploads/                    # 图片上传目录（静态托管）
├── docs/                           # 设计与开发文档（详见文末索引）
├── project.config.json             # 微信开发者工具项目配置（appid 等）
└── README.md
```

---

## 🚀 快速开始

### 环境要求

| 依赖 | 建议版本 |
| --- | --- |
| Node.js | ≥ 16（后端使用了 Express 5） |
| MySQL | ≥ 5.7（推荐 8.0，字符集 `utf8mb4`） |
| 微信开发者工具 | 最新稳定版（小程序端调试用） |
| HBuilderX | 可选，用于替代 CLI 可视化运行 |

### 1️⃣ 启动后端

```bash
cd rural_backend
npm install
npm start          # 等价于 node server.js，默认监听 3000 端口
```

启动成功时控制台会输出：

```
✅ 成功连接到数据库 ruralrevitalization！
✅ 市场价格查询接口已注册
🚀 后端运行在 http://localhost:3000
```

### 2️⃣ 初始化数据库

创建数据库并执行建表脚本：

```sql
CREATE DATABASE ruralrevitalization DEFAULT CHARSET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

然后在 MySQL 客户端（Navicat / DataGrip / 命令行均可）执行：

```bash
mysql -u root -p ruralrevitalization < rural_backend/market_price_setup.sql
```

该脚本会创建市场价格相关的 3 张表并写入演示数据。用户、商品、问答相关的表结构由 `server.js` 中的 SQL 语句反推，**建议按下方"数据库表"一节补一份完整建表脚本**。

### 3️⃣ 启动前端

```bash
cd my-project
npm install
npm run dev:mp-weixin     # 微信小程序（开发模式，watch 编译）
# 或
npm run dev:h5            # H5 预览：npm run serve
```

微信小程序端：编译产物在 `my-project/dist/dev/mp-weixin`，用 **微信开发者工具** 打开该目录即可预览。
仓库根目录的 `project.config.json` / `project.private.config.json` 用于让微信开发者工具识别本项目。

其他平台按需选择：`npm run build:mp-alipay`、`npm run build:app-plus`、`npm run build:h5` 等（完整列表见 `my-project/package.json`）。

---

## ⚙️ 必要配置

克隆后**必须**按实际环境替换以下几处，否则接口无法跑通：

| 位置 | 配置项 | 说明 |
| --- | --- | --- |
| `rural_backend/server.js` | MySQL 连接信息 | 默认 `localhost:3306` / `root` / `123456` / `ruralrevitalization`，改成自己的 |
| `rural_backend/baiduAI.js` | `API_KEY` / `SECRET_KEY` | 百度智能云「图像识别 - 果蔬识别」应用凭证 |
| 前端各页面 `baseURL` | 后端地址 | 目前硬编码为 `http://192.168.31.213:3000`（局域网 IP） |
| `PublishProducts.vue` / `LoginRegistration.vue` | 图片上传地址 | 目前指向 `http://8.148.230.227:3000` |
| `project.config.json` | `appid` | 微信小程序 AppID，默认 `wxbf89c01d18b81f2e` |
| `my-project/src/manifest.json` | `mp-weixin.appid` | 当前为空，需填入自己的小程序 AppID |

**真机调试提示**：小程序不支持 `localhost`，需把前端请求地址改成电脑的**局域网 IP**（`ipconfig` 查询），并确保手机与电脑同一网段；微信开发者工具中勾选「不校验合法域名」。

### 🔐 关于密钥（重要）

当前 `baiduAI.js` 中的百度 AI 密钥、`server.js` 中的数据库密码是 **明文硬编码** 的，且已随代码提交到公开仓库。建议尽快：

1. **到百度智能云控制台重置（轮换）该组密钥** —— 公开过的密钥等同于失效；
2. 改为从环境变量读取，例如：

```js
const API_KEY = process.env.BAIDU_API_KEY;
const SECRET_KEY = process.env.BAIDU_SECRET_KEY;
```

3. 新增 `.env`（并确保被 `.gitignore` 忽略）或使用服务器环境变量注入。

> 另外，本仓库目前把 `my-project/node_modules/` 和 `rural_backend/node_modules/` 一并提交了（约 1200 个文件）。建议执行 `git rm -r --cached my-project/node_modules rural_backend/node_modules` 并补充根目录 `.gitignore`，既能大幅缩小仓库体积，也能避免依赖文件产生无意义 diff。

---

## 🗄️ 数据库表

数据库名：`ruralrevitalization`（`utf8mb4`）

### 市场价格模块（`market_price_setup.sql` 已提供）

| 表 | 用途 | 关键字段 |
| --- | --- | --- |
| `market_prices` | 各平台价格缓存（按 `product_name + source` 唯一） | `product_name, category, origin, unit, price_high, price_low, price_avg, sales_volume, heat_score, source` |
| `trending_products` | 每日热度排行 | `product_name, rank_position, sales_this_month, growth_rate, heat_trend, updated_date` |
| `price_history` | 价格历史（趋势分析用） | `product_name, price, source, recorded_date` |

### 业务表（由 `server.js` 的 SQL 反推，建议补建表脚本）

| 表 | 用途 | 字段（依据现有查询推断） |
| --- | --- | --- |
| `school_users` | 校方（学生 / 教师）用户 | `user_id, name, avatar, school, student_id` |
| `farmers` | 果农用户 | `user_id, name, avatar, address, bio` |
| `products` | 水果商品 | `id, user_id, name, origin, price, images(JSON 数组), created_at` |
| `questions` | 问答帖子 | `id, user_id, content, images(JSON 数组), tags, created_at` |

> `products.images` 与 `questions.images` 均以 **JSON 字符串** 存储图片地址/文件名数组，读取时由后端 `JSON.parse` 转回数组。

---

## 🔌 API 接口

基地址：`http://<你的后端地址>:3000`，所有接口返回 JSON，统一带 `success` 字段。

### 用户

| 方法 | 路径 | 说明 | 主要参数 |
| --- | --- | --- | --- |
| `POST` | `/api/register` | 分角色注册 | `user_type`(`school`\|`farmer`), `user_id`, `name`, `avatar`, `school`+`student_id`（校方必填）, `address`（果农必填）, `bio` |

### AI 识别与商品

| 方法 | 路径 | 说明 | 主要参数 |
| --- | --- | --- | --- |
| `POST` | `/api/recognize` | 果蔬图片识别（multipart） | `image`（文件字段） |
| `GET` | `/api/products` | 商品列表（联表果农昵称/头像） | — |
| `POST` | `/api/products` | 发布商品 | `user_id`, `name`, `origin`, `price`(>0), `images`(非空数组) |
| `GET` | `/uploads/<filename>` | 上传图片静态访问 | — |

**`/api/recognize` 返回示例**

```json
{
  "success": true,
  "results": [{ "name": "猕猴桃", "confidence": 92.3 }],
  "message": "识别到 猕猴桃（置信度 92.3%）"
}
```

### 问答

| 方法 | 路径 | 说明 | 主要参数 |
| --- | --- | --- | --- |
| `GET` | `/api/questions` | 问题列表（最近 20 条，联表提问者信息） | — |
| `POST` | `/api/questions` | 提交问题（multipart，可选带图） | `user_id`, `content`, `tags`, `image`（可选） |

> `GET /api/questions` 会把 `user_type` 标准化为 `1`（学生）/ `2`（果农），并把 `images` 从 JSON 字符串解析为数组返回。

### 市场价格

| 方法 | 路径 | 说明 | 主要参数 |
| --- | --- | --- | --- |
| `GET` | `/api/market/search` | 关键词查询汇总与平台对比 | `keyword` |
| `GET` | `/api/market/trending` | 热度排行榜 | — |
| `GET` | `/api/market/details` | 单品详情 | `product` |
| `GET` | `/api/market/price-history` | 价格历史 | `product`, `days`（默认 30） |
| `GET` | `/api/market/suggestions` | 搜索联想 | `q` |
| `POST` | `/api/market/refresh` | 刷新采集某关键词并返回最新汇总 | `keyword` |

**调用示例**

```bash
curl "http://localhost:3000/api/market/search?keyword=秭归脐橙"
curl -X POST "http://localhost:3000/api/market/refresh" \
     -H "Content-Type: application/json" \
     -d '{"keyword":"秭归脐橙"}'
```

---

## 🧭 开发说明

- **新增页面**：在 `my-project/src/pages/` 下建同名目录与 `.vue`，然后到 `src/pages.json` 的 `pages` 数组登记；注意本项目页面统一使用 `navigationStyle: custom`（自绘导航栏），别依赖系统导航栏标题。
- **接口调用**：沿用现有写法（`uni.uploadFile` 传文件 / `uni.request` 传 JSON），调用前用 `uni.getStorageSync('user_id')` 取登录态。
- **图片存储**：上传后落到 `rural_backend/uploads/`（问答图片在 `uploads/questions/`），数据库只存文件名或 URL；跨端展示时需要拼接完整域名。
- **动态布局**：页面尺寸与字号按 `rpx` 与窗口信息动态计算，相关经验沉淀在 [`docs/页面整体布局动态调整.md`](docs/页面整体布局动态调整.md)。
- **文档先行**：每个功能模块基本都在 `docs/` 里留了一份实现指南，动手前建议先读对应文档。

---

## 🚧 已知问题与待办

- [ ] `src/pages/AIGenerate/AIGenerate.vue` 与 `src/pages/Links/Links.vue` 为**空占位文件**，尚未实现
- [ ] 多处跳转指向**尚未创建且未在 `pages.json` 登记**的页面：`QA`（乡亲问答）、`QuestionDetail`、`Profile`、`Login`、`EditProfile`、`MyQuestions`、`MyOrders`、`MyProducts`、`Settings`；首页「乡亲问答」入口与个人中心各菜单项目前会跳转失败（首页「助农大使」入口实际指向已实现的 `MarketPrice` 页）
- [ ] 后端缺少 `/api/upload-image` 与 `/api/upload-avatar` 接口，但前端 `PublishProducts.vue`、`LoginRegistration.vue` 已在调用（目前指向另一台云服务器）——**需补齐或统一到同一服务**
- [ ] 用户 / 商品 / 问答四张业务表**缺少建表脚本**，新环境无法一键初始化
- [ ] 前端请求地址硬编码为局域网 IP，建议抽到统一的 `config.js` 或 `.env`
- [ ] 登录注册目前为**简化实现**，缺少密码、Token / JWT 与鉴权中间件
- [ ] `server.js` 中"检查用户是否存在"的校验逻辑被注释掉，提交问题时不校验用户合法性
- [ ] 密码与第三方密钥明文硬编码，需要环境变量化 + 密钥轮换（见上文「关于密钥」）
- [ ] `node_modules` 已入库，需清理并补根目录 `.gitignore`
- [ ] 市场价格 Provider 为占位数据，未接入真实电商数据源
- [ ] 无自动化测试与 CI

## 🗺️ 后续规划

1. **AI 能力深化**：AI 问答机器人（常见问题先答、难题转人工）、内容审核与自动打标、基于产量与需求热度的 **动态定价建议**
2. **信任与激励体系**：果农数字身份卡（村庄 / 果园 / 评价 / 帮扶次数）、钻石专家等头衔与认证徽章、积分与打赏
3. **社区温度功能**：「认领一棵树」、助农故事短视频、校方采购公示
4. **工程化**：完整建表脚本 + 迁移、统一配置管理、单元测试与 CI、依赖瘦身
5. **生态延展**：农产品溯源、高校科研对接（农学院课题）、政府补贴申领通道

---

## 📚 文档索引

`docs/` 目录下的设计与开发文档：

| 文档 | 内容 |
| --- | --- |
| [AI共创平台—乡亲问答_方案.md](docs/AI共创平台—乡亲问答_方案.md) | 产品定位、核心优势、商业模式、KPI 与落地里程碑 |
| [项目优化建议.md](docs/项目优化建议.md) | 可行性分析、差异化打法、AI 深度赋能方向、风险应对、MVP 三阶段 |
| [乡亲问答QA页面复盘.md](docs/乡亲问答QA页面复盘.md) | 问答页面设计与实现复盘 |
| [市场价格功能_第一步实现指南.md](docs/市场价格功能_第一步实现指南.md) | 市场价格模块实现指南 |
| [第一步_操作指南_详细版.md](docs/第一步_操作指南_详细版.md) / [快速清单](docs/第一步_快速清单.md) / [完整总结](docs/第一步_完整总结.md) / [总结表格](docs/第一步_总结表格.md) | 首期开发步骤拆解（详尽版与速览版） |
| [UniApp前后端数据交互开发指南.md](docs/UniApp前后端数据交互开发指南.md) | 前后端联调、`uni.request` / `uni.uploadFile` 用法 |
| [uni-app迁移与动态布局指南.md](docs/uni-app迁移与动态布局指南.md) | 迁移过程与动态布局方案 |
| [页面整体布局动态调整.md](docs/页面整体布局动态调整.md) | 自适应布局与字号计算 |
| [uniapp配置方法.md](docs/uniapp配置方法.md) | uni-app 工程配置说明 |
| [图片生成公网URL来进行访问.md](docs/图片生成公网URL来进行访问.md) | 图片公网访问方案 |
| [YOLOv8_安全帽检测_最小部署指南.md](docs/YOLOv8_安全帽检测_最小部署指南.md) | 预留：视觉模型最小部署参考 |

---

## 🤝 贡献

欢迎提交 Issue 或 PR。建议流程：

1. Fork 本仓库并新建分支：`git checkout -b feature/your-feature`
2. 提交改动：`git commit -m "feat: 描述你的改动"`
3. 推送并发起 Pull Request，说明改动动机与验证方式

---

## 📄 许可协议

本仓库当前**尚未包含 `LICENSE` 文件**，如需开放使用建议补充一份 [MIT License](https://choosealicense.com/licenses/mit/)（在根目录新增 `LICENSE` 文件即可）。
在许可证明确之前，默认保留全部权利；如需用于商业用途或高校合作，欢迎联系作者沟通。

---

<p align="center">
  <b>桥的一头是土地与汗水，另一头是青春与知识。</b><br/>
  <sub>Made with ❤️ for 乡村振兴</sub>
</p>
