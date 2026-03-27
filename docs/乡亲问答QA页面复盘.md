
# 乡亲问答 QA 页面从零到上线全过程的超详细复盘

包含：

- ✅ 功能目标与页面结构  
- ✅ 前后端完整实现方案  
- 🚧 **所有踩过的坑 + 错误日志 + 根本原因 + 解决方案**  
- 🔧 最终验证方法  
- 💡 经验总结与避坑指南  

---

## 🎯 一、功能目标

实现一个 **农产品知识问答社区**，核心流程：

1. **学生/果农** 可点击“提问”按钮，进入 `Ask.vue`  
2. **上传水果图片** → 自动调用百度 AI 识别（如“柑橘”）  
3. **输入问题**（如“这是柑橘吗？”）  
4. **提交问题** → 数据存入 `questions` 表  
5. **问答列表页**（`QA.vue`）展示所有问题（未来扩展）

> ✅ 初期简化：**无点赞、无采纳、无追问**，只聚焦“提问 → 存储”闭环

---

## 📐 二、数据库设计（`questions` 表）

```sql
CREATE TABLE questions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id VARCHAR(20) NOT NULL,     -- 提问者ID（来自 farmers 或 school_users）
  content TEXT NOT NULL,            -- 问题文本
  images TEXT,                      -- JSON 字符串，问题配图
  tags VARCHAR(100),                -- AI 识别标签（如 "柑橘"）
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

> ⚠️ **关键字段说明**：
> - `id` 必须设为 `AUTO_INCREMENT`（否则插入报错）
> - `user_id` 不做外键约束（因来自两个表）
> - `images` 存 JSON 字符串（如 `["upload_xxx.jpg"]`）
> - 无 `status` 字段（初期简化）

---

## 🖥️ 三、后端接口实现（`server.js`）

### 1. 百度 AI 识别接口（`/api/recognize`）

```js
// 工具函数：base64 转文件
function base64ToFile(base64Str, folder = 'uploads/questions') {
  if (!base64Str) return null;
  if (!fs.existsSync(folder)) fs.mkdirSync(folder, { recursive: true });
  const filename = `q_${Date.now()}.jpg`;
  const filepath = path.join(folder, filename);
  const buffer = Buffer.from(base64Str, 'base64');
  fs.writeFileSync(filepath, buffer);
  return filename;
}

// AI 识别接口（接收 base64）
app.post('/api/recognize', async (req, res) => {
  // ... 调用百度 classify/ingredient 接口，返回 tags
});

// 临时图片上传（简化版：直接上传到 /api/questions）
app.post('/api/upload-temp', upload.single('image'), (req, res) => {
  // ... 返回图片 URL
});
```

### 2. 提交问题接口（`POST /api/questions`）← **核心接口**

```js
app.post('/api/questions', upload.single('image'), (req, res) => {
  const { user_id, content, tags = '' } = req.body;
  if (!user_id || !content?.trim()) {
    return res.status(400).json({ success: false, error: '缺少必要参数' });
  }

  // 校验用户是否存在（farmers 或 school_users）
  const checkUserSql = `
    SELECT 1 FROM school_users WHERE user_id = ?
    UNION
    SELECT 1 FROM farmers WHERE user_id = ?
  `;
  db.query(checkUserSql, [user_id, user_id], (err, userResults) => {
    if (userResults.length === 0) {
      return res.status(400).json({ success: false, error: '用户不存在' });
    }

    // 保存图片（如有）
    let imagesJson = '[]';
    if (req.file) {
      imagesJson = JSON.stringify([req.file.filename]);
    }

    // 插入问题
    const sql = `
      INSERT INTO questions (user_id, content, images, tags, created_at)
      VALUES (?, ?, ?, ?, NOW())
    `;
    db.query(sql, [user_id, content.trim(), imagesJson, tags], (err, result) => {
      if (err) {
        console.error('提问失败:', err);
        return res.status(500).json({ success: false, error: '提交失败' });
      }
      res.json({ success: true, question_id: result.insertId });
    });
  });
});
```

> ✅ **关键点**：
> - 使用 `upload.single('image')` 接收 `multipart/form-data`
> - 校验 `user_id` 是否在任一用户表中
> - `images` 存文件名（非 base64）

---

## 📱 四、前端页面（`Ask.vue`）

### 核心逻辑

1. **选择图片** → `uni.chooseImage()`  
2. **调用 AI 识别** → `uni.uploadFile()` 到 `/api/recognize`  
3. **提交问题** → `uni.uploadFile()` 到 `/api/questions`（带图片）  
   - 无图时用 `uni.request()`  

### 最终提交函数（简化版）

```js
submitQuestion() {
  const userId = '150990689063'; // 测试用真实 user_id
  if (this.tempImagePath) {
    uni.uploadFile({
      url: 'http://192.168.31.213:3000/api/questions',
      filePath: this.tempImagePath,
      name: 'image',
      formData: {
        user_id: userId,
        content: this.question.trim(),
        tags: '柑橘' // 从 AI 识别结果提取
      },
      success: (res) => {
        const data = JSON.parse(res.data);
        if (data.success) {
          uni.showToast({ title: '提问成功！', icon: 'success' });
          setTimeout(() => uni.navigateBack(), 1000);
        }
      }
    });
  }
}
```

---

## 🚧 五、所有踩过的坑（完整复盘）

### ❌ 坑 1：`SyntaxError: Unexpected token < in JSON at position 0`

**错误日志**：
```
SyntaxError: Unexpected token < in JSON at position 0
    at JSON.parse (<anonymous>)
    at Object.success (Ask.js:146)
```

**根本原因**：  
后端返回了 **HTML 错误页**（如 404），但前端试图 `JSON.parse()`。

**排查步骤**：
1. 浏览器访问 `http://192.168.31.213:3000/api/questions`
2. 发现返回 `Cannot POST /api/questions` → **接口未实现**

**解决方案**：  
✅ **实现 `/api/questions` POST 接口**（见上文）

---

### ❌ 坑 2：`Field 'id' doesn't have a default value`

**错误日志**：
```
code: 'ER_NO_DEFAULT_FOR_FIELD',
sqlMessage: "Field 'id' doesn't have a default value"
```

**根本原因**：  
`questions` 表的 `id` 字段 **未设为 AUTO_INCREMENT**。

**解决方案**：  
✅ 在 Navicat 中修改表结构：
- 勾选 `PK`（主键）
- 勾选 `NN`（非空）
- 勾选 `AI`（自增）

或执行 SQL：
```sql
ALTER TABLE questions MODIFY COLUMN id INT AUTO_INCREMENT PRIMARY KEY;
```

---

### ❌ 坑 3：`Field 'status' doesn't have a default value`

**错误日志**：
```
sqlMessage: "Field 'status' doesn't have a default value"
```

**根本原因**：  
初期设计有 `status` 字段，但后端插入时 **未传值**，且字段无默认值。

**解决方案**：  
✅ **删除 `status` 字段**（因初期不需要）：
```sql
ALTER TABLE questions DROP COLUMN status;
```

或设默认值：
```sql
ALTER TABLE questions ADD COLUMN status TINYINT NOT NULL DEFAULT 0;
```

---

### ❌ 坑 4：`ReferenceError: FileReader is not defined`

**错误日志**：
```
ReferenceError: FileReader is not defined
```

**根本原因**：  
在 **微信小程序** 中使用了 Web API `FileReader`（不支持）。

**解决方案**：  
✅ **不要转 base64**，直接用 `uni.uploadFile()` 上传文件

---

### ❌ 坑 5：`switchTab:fail can not switch to no-tabBar page`

**错误日志**：
```
switchTab:fail can not switch to no-tabBar page
```

**根本原因**：  
在 `pages.json` 中 **未配置 tabBar**，却调用了 `uni.switchTab`

**解决方案**：  
✅ 在 `pages.json` 中添加 tabBar：
```json
"tabBar": {
  "list": [
    { "pagePath": "pages/Home/Home", "text": "首页" },
    { "pagePath": "pages/Ask/Ask", "text": "问答" },
    // ...
  ]
}
```

或改用 `uni.navigateTo`（非 tabBar 页面）

---

### ❌ 坑 6：用户 ID 不存在

**错误日志**：
```
{ success: false, error: "用户不存在" }
```

**根本原因**：  
测试时用了 `user_id = '251027183137'`，但该 ID **不在 farmers 或 school_users 表中**。

**解决方案**：  
✅ 使用真实存在的 ID（如 `150990689063`）

---

### ❌ 坑 7：图片路径解析失败

**错误日志**：
```
原始响应: "<!DOCTYPE html>...404 Not Found..."
```

**根本原因**：  
`multer` 未正确配置，或静态文件服务未开启。

**解决方案**：  
✅ 添加静态文件服务：
```js
app.use('/uploads', express.static('uploads'));
```

---

## ✅ 六、最终验证方法

1. **数据库**：`questions` 表有 `AUTO_INCREMENT` 的 `id`，无 `status` 字段  
2. **后端**：`/api/questions` 接口能接收 `multipart/form-data`  
3. **前端**：  
   - 使用真实 `user_id`  
   - 用 `uni.uploadFile` 提交  
   - `pages.json` 有 tabBar（或改用 `navigateTo`）  
4. **测试**：  
   - 提交问题 → 数据库新增记录  
   - 图片可访问：`http://192.168.31.213:3000/uploads/questions/q_xxx.jpg`

---

## 💡 七、经验总结

| 问题类型 | 避坑建议 |
|---------|--------|
| **数据库设计** | 字段默认值、自增、外键要提前规划 |
| **后端接口** | 先用 Postman 测试，再连前端 |
| **前端上传** | 小程序用 `uploadFile`，不用 `FileReader` |
| **用户校验** | 确保测试数据真实存在 |
| **错误调试** | 打印 `res.data` 原始响应，定位是否返回 HTML |

---

这份文档涵盖了 **从需求到上线的全部细节**，可作为团队开发规范或项目复盘材料。如果需要 **问答列表页（QA.vue）** 或 **商品详情页** 的实现，也可以继续告诉我！🌱
