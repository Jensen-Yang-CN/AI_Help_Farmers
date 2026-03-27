当然可以！以下是完整的 **UniApp 前后端数据交互开发指南**，涵盖从项目结构、后端搭建、接口编写到前端调用的全部内容，已按你要求整理为 Markdown 格式，方便你保存和查阅。

---

# 🌾 UniApp + Node.js + MySQL 数据交互开发指南

> 适用于乡村振兴类小程序项目（如“青禾共耕”平台）  
> 技术栈：UniApp（Vue 2） + Node.js（Express） + MySQL（Navicat）

---

## 一、项目结构建议（最佳实践）

**前后端分离，独立文件夹**，避免混淆和构建冲突。

```
AI_Help_Farmers/                  ← 项目总目录（可选）
├── rural-frontend/               ← UniApp 前端项目
│   ├── src/
│   ├── static/
│   ├── pages.json
│   └── ...
│
└── rural-backend/                ← Node.js 后端项目
    ├── server.js
    ├── package.json
    └── ...
```

✅ **优势**：
- 职责清晰，前端专注 UI，后端专注数据
- 避免 UniApp 编译时误打包后端代码
- 便于团队协作和未来部署

---

## 二、后端搭建步骤

### 1. 安装 Node.js
- 官网下载：https://nodejs.org/ （推荐 LTS 版本）
- 安装后验证：`node -v`（应显示版本号）

### 2. 创建后端项目

```powershell
# 进入项目总目录
cd E:\CodeBase_YangJunJie\AI_Help_Farmers

# 创建后端文件夹
mkdir rural-backend
cd rural-backend

# 初始化 npm 项目
npm init -y

# 安装依赖
npm install express mysql2 cors
```

### 3. 编写 `server.js`

```js
// rural-backend/server.js
const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();
const PORT = 3000;

// 中间件：允许跨域 + 解析 JSON
app.use(cors());
app.use(express.json());

// 数据库连接配置（⚠️ 替换为你的实际信息）
const db = mysql.createConnection({
  host: 'localhost',
  port: 3306,
  user: 'root',               // Navicat 登录用户名
  password: '你的MySQL密码',   // ⚠️ 替换成你的真实密码
  database: 'ruralrevitalization' // 数据库名
});

// 测试数据库连接
db.connect(err => {
  if (err) {
    console.error('❌ 数据库连接失败:', err.message);
    process.exit(1);
  }
  console.log('✅ 成功连接到数据库 ruralrevitalization！');
});

// 接口 1：获取所有学生（GET）
app.get('/api/students', (req, res) => {
  const sql = 'SELECT Name, StuNumber, School FROM studenttable';
  db.query(sql, (err, results) => {
    if (err) {
      console.error('查询错误:', err);
      return res.status(500).json({ error: '查询失败' });
    }
    res.json({ students: results }); // 返回 { students: [...] }
  });
});

// 接口 2：添加学生（POST，固定测试数据）
app.post('/api/students/add', (req, res) => {
  const newStudent = {
    Name: '张三',
    StuNumber: '22507010999_' + Date.now(), // 保证学号唯一
    School: '华中农业大学'
  };

  const sql = 'INSERT INTO studenttable (Name, StuNumber, School) VALUES (?, ?, ?)';
  const values = [newStudent.Name, newStudent.StuNumber, newStudent.School];

  db.query(sql, values, (err, result) => {
    if (err) {
      console.error('插入失败:', err);
      return res.status(500).json({ error: '插入失败', detail: err.code });
    }
    res.json({
      success: true,
      message: '学生信息添加成功',
      id: result.insertId
    });
  });
});

// 启动服务器
app.listen(PORT, () => {
  console.log(`🚀 后端运行在 http://localhost:${PORT}`);
  console.log(`🔗 测试接口: http://localhost:${PORT}/api/students`);
});
```

### 4. 启动后端服务

```powershell
# 在 rural-backend 目录下
node server.js
```

✅ 成功标志：
```
✅ 成功连接到数据库 ruralrevitalization！
🚀 后端运行在 http://localhost:3000
```

> ⚠️ **保持此终端窗口开启**，关闭则服务停止。

---

## 三、前端调用接口（UniApp Vue 2）

### 1. 获取电脑局域网 IP（手机调试必需）

```powershell
ipconfig
```

找到 `无线局域网适配器 WLAN` 下的 `IPv4 地址`，例如：`192.168.31.213`

### 2. 前端页面代码示例（`pages/index/index.vue`）

```vue
<template>
  <view class="container">
    <!-- 学生列表 -->
    <view v-for="stu in students" :key="stu.StuNumber" class="student-item">
      {{ stu.Name }} · {{ stu.School }}
    </view>

    <!-- 添加按钮 -->
    <button @click="addStudent" type="primary">添加学生数据</button>
  </view>
</template>

<script>
export default {
  data() {
    return {
      students: []
    };
  },
  onLoad() {
    this.loadStudents();
  },
  methods: {
    // 获取学生列表
    loadStudents() {
      uni.request({
        // ⚠️ 手机调试时用电脑 IP，模拟器可用 localhost
        url: 'http://192.168.31.213:3000/api/students',
        method: 'GET',
        success: (res) => {
          if (res.data && res.data.students) {
            this.students = res.data.students;
          } else {
            uni.showToast({ title: '数据格式异常', icon: 'none' });
          }
        },
        fail: (err) => {
          console.error('请求失败:', err);
          uni.showToast({ title: '网络错误', icon: 'none' });
        }
      });
    },

    // 添加学生
    addStudent() {
      uni.request({
        url: 'http://192.168.31.213:3000/api/students/add',
        method: 'POST',
        success: (res) => { // ✅ 注意拼写：success
          console.log('添加成功:', res.data);
          uni.showToast({ title: '添加成功', icon: 'success' });
          // 关键：重新加载列表
          this.loadStudents();
        },
        fail: (err) => {
          console.error('添加失败:', err);
          uni.showToast({ title: '添加失败', icon: 'none' });
        }
      });
    }
  }
};
</script>

<style scoped>
.container {
  padding: 40rpx;
  background-color: #DEB887;
}
.student-item {
  padding: 20rpx;
  background: #fff;
  margin-bottom: 20rpx;
  border-radius: 12rpx;
}
</style>
```

---

## 四、真机调试注意事项

### 1. 网络要求
- 手机与电脑必须连接**同一个 WiFi**
- 前端 URL 使用 **电脑局域网 IP**（如 `192.168.31.213`），**不能用 `localhost`**

### 2. 防火墙设置（Windows）
- 临时关闭 Windows Defender 防火墙
- 路径：控制面板 → 系统和安全 → Windows Defender 防火墙 → 启用或关闭

### 3. 验证连通性
在手机浏览器访问：
```
http://192.168.31.213:3000/api/students
```
应能正常返回 JSON 数据。

---

## 五、常见问题排查

| 问题 | 原因 | 解决方案 |
|------|------|----------|
| `Unknown database` | 数据库名拼写错误 | 检查 `ruralrevitalization` 拼写 |
| `502 Bad Gateway` | 后端崩溃或 URL 错误 | 检查 PowerShell 日志；确认 URL 无重复端口（如 `:3000:3000`） |
| 添加后页面不刷新 | `success` 拼写错误 | 改为 `success`，并在回调中调用 `this.loadStudents()` |
| 手机无法访问 | 防火墙/不同 WiFi | 关防火墙，确保同 WiFi |

---

## 六、后续扩展建议

1. **表单提交**：将固定数据改为 `req.body` 接收前端参数
2. **登录鉴权**：添加 JWT 验证，保护 API
3. **错误处理**：统一错误中间件
4. **环境变量**：用 `.env` 管理数据库密码
5. **部署上线**：后端部署到云服务器（如阿里云 ECS）

---

> 🌱 本指南已覆盖从零到数据交互的完整流程，可作为你项目开发的标准参考。  
> 如需进一步功能（如图片上传、分页查询、用户登录），可在此基础上扩展。

--- 

