// server.js
const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();
const PORT = 3000;

// 图片上传 + 识别接口
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const FormData = require('form-data');
const axios = require('axios');
// 市场价格查询接口模块
const marketPriceAPI = require('./market_price_api');
const { refreshMarketData } = require('./market_price_ingest');
// 在 app = express() 之后添加
app.use('/uploads', express.static('uploads'));

// 允许跨域（让 UniApp 能请求）
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 🔥 连接 MySQL 数据库
const db = mysql.createConnection({
  host: 'localhost',
  port: 3306,
  user: 'root',              
  password: '123456',   
  database: 'ruralrevitalization'
});

// 测试连接
db.connect(err => {
  if (err) {
    console.error('❌ 数据库连接失败:', err.message);
    process.exit(1);
  }
  console.log('✅ 成功连接到数据库 ruralrevitalization！');
});


// 接口：用户注册
app.post('/api/register', (req, res) => {
  const { user_type, user_id, name, avatar, school, student_id, address, bio } = req.body;

  // 基础校验
  if (!user_type || !user_id || !name || !avatar) {
    return res.status(400).json({ success: false, error: '缺少必要参数' });
  }

  if (user_type === 'school') {
    if (!school || !student_id) {
      return res.status(400).json({ success: false, error: '校方需填写学校和学号' });
    }
    // 插入 school_users 表
    const sql = 'INSERT INTO school_users (user_id, name, avatar, school, student_id) VALUES (?, ?, ?, ?, ?)';
    const values = [user_id, name, avatar, school, student_id];
    db.query(sql, values, (err) => {
      if (err) {
        console.error('校方注册失败:', err);
        return res.status(500).json({ success: false, error: '注册失败' });
      }
      res.json({ success: true, message: '校方注册成功', user_id });
    });
  } 
  else if (user_type === 'farmer') {
    if (!address) {
      return res.status(400).json({ success: false, error: '果农需填写地址' });
    }
    // 插入 farmers 表
    const sql = 'INSERT INTO farmers (user_id, name, avatar, address, bio) VALUES (?, ?, ?, ?, ?)';
    const values = [user_id, name, avatar, address, bio || null];
    db.query(sql, values, (err) => {
      if (err) {
        console.error('果农注册失败:', err);
        return res.status(500).json({ success: false, error: '注册失败' });
      }
      res.json({ success: true, message: '果农注册成功', user_id });
    });
  } 
  else {
    res.status(400).json({ success: false, error: '无效的用户类型' });
  }
});
// 工具函数：生成唯一文件名
function generateFileName(originalName) {
  const ext = originalName.split('.').pop();
  return `upload_${Date.now()}.${ext}`;
}



// 确保 uploads 目录存在
if (!fs.existsSync('uploads')) {
  fs.mkdirSync('uploads');
}

// 配置 multer
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `upload_${Date.now()}${ext}`);
  }
});



const upload = multer({ storage });
// 引入百度AI果蔬识别模块
const { recognizeImage } = require('./baiduAI');
app.post('/api/recognize', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, error: '未上传图片' });
    }

    const imagePath = path.join(__dirname, 'uploads', req.file.filename);
    const results = await recognizeImage(imagePath);

    // 删除临时文件（可选）
    fs.unlinkSync(imagePath);

    res.json({
      success: true,
      results: results,
      message: `识别到 ${results[0].name}（置信度 ${results[0].confidence}%）`
    });
  } catch (err) {
    console.error('❌ 识别接口错误:', err);
    // 返回 JSON 错误，不要返回 HTML！
    res.status(500).json({ success: false, error: '服务内部错误' });
  }
});


// 接口：获取商品列表（仅关联 farmers 表的 name 和 avatar）
app.get('/api/products', (req, res) => {
  const sql = `
    SELECT 
      p.id,
      p.name,
      p.origin,
      p.price,
      p.images,
      f.name AS farmer_name,
      f.avatar AS farmer_avatar
    FROM products p
    LEFT JOIN farmers f ON p.user_id = f.user_id
    ORDER BY p.created_at DESC
  `;

  db.query(sql, (err, results) => {
    if (err) {
      console.error('❌ 查询商品失败:', err);
      return res.status(500).json({ success: false, error: '查询失败' });
    }
    res.json({
      success: true,
      products: results
    });
  });
});

// 接口：发布水果商品
app.post('/api/products', (req, res) => {
  const { user_id, name, origin, price, images } = req.body;
  if (!user_id || !name || !origin || price === undefined || price === null) {
    return res.status(400).json({ success: false, error: '缺少必要参数' });
  }
  const priceNum = parseFloat(price);
  if (isNaN(priceNum) || priceNum <= 0) {
    return res.status(400).json({ success: false, error: '价格必须是大于0的数字' });
  }

  if (!Array.isArray(images) || images.length === 0) {
    return res.status(400).json({ success: false, error: '请至少上传一张图片' });
  }
  const createdAt = new Date().toISOString().slice(0, 19).replace('T', ' ');
  const imagesJson = JSON.stringify(images);
  const sql = `
    INSERT INTO products (user_id, name, origin, price, images, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `;
  const values = [user_id, name.trim(), origin.trim(), priceNum, imagesJson, createdAt];
  db.query(sql, values, (err, result) => {
    if (err) {
      console.error('❌ 数据库插入失败:', err);
      return res.status(500).json({ success: false, error: '服务器内部错误' });
    }
    console.log(`✅ 水果发布成功！商品ID: ${result.insertId}, 用户ID: ${user_id}`);
    res.json({
      success: true,
      message: '水果信息发布成功',
      product_id: result.insertId
    });
  });
});

// 接口：获取问题列表（用于问答首页）
app.get('/api/questions', (req, res) => {
  // 联合查询 school_users 和 farmers，统一为 asker
  const sql = `
    SELECT 
      q.id,
      q.user_id,
      q.content,
      q.images,
      q.tags,
      q.created_at,
      u.name AS asker_name,
      u.avatar AS asker_avatar,
      u.user_type
    FROM questions q
    LEFT JOIN (
      SELECT user_id, name, avatar, 'school' AS user_type FROM school_users
      UNION ALL
      SELECT user_id, name, avatar, 'farmer' AS user_type FROM farmers
    ) u ON q.user_id = u.user_id
    ORDER BY q.created_at DESC
    LIMIT 20
  `;

  db.query(sql, (err, results) => {
    if (err) {
      console.error('❌ 查询问题列表失败:', err);
      return res.status(500).json({ success: false, error: '查询失败' });
    }

    // 标准化 user_type：'school' → 1（学生），'farmer' → 2（果农）
    // 同时处理 images 字段（从 JSON 字符串转为数组）
    const questions = results.map(row => {
      let imagesArray = [];
      try {
        // 尝试解析 images 字段（它可能是 JSON 字符串）
        imagesArray = JSON.parse(row.images || '[]');
      } catch (e) {
        console.warn('⚠️ 解析图片失败:', e.message);
        imagesArray = []; // 解析失败时返回空数组
      }

      return {
        id: row.id,
        user_id: row.user_id,
        content: row.content,
        images: imagesArray, // 返回数组格式
        tags: row.tags,
        created_at: row.created_at,
        asker_name: row.asker_name,
        asker_avatar: row.asker_avatar,
        user_type: row.user_type === 'school' ? 1 : 2 // 1=学生，2=果农
      };
    });

    res.json({ success: true, questions });
  });
});

function base64ToFile(base64Str, folder = 'uploads/questions') {
  if (!base64Str) return null;
  if (!fs.existsSync(folder)) fs.mkdirSync(folder, { recursive: true });

  const filename = `q_${Date.now()}.jpg`;
  const filepath = path.join(folder, filename);
  const buffer = Buffer.from(base64Str, 'base64');
  fs.writeFileSync(filepath, buffer);
  return filename; // 只返回文件名
}

// 文件上传配置（复用你已有的 upload）
app.post('/api/questions', upload.single('image'), (req, res) => {
  const { user_id, content, tags = '' } = req.body;

  if (!user_id || !content?.trim()) {
    return res.status(400).json({ success: false, error: '缺少必要参数' });
  }

  // 检查用户是否存在（farmers 或 school_users）
  // const checkUserSql = `
  //   SELECT 1 FROM school_users WHERE user_id = ?
  //   UNION
  //   SELECT 1 FROM farmers WHERE user_id = ?
  // `;
  // db.query(checkUserSql, [user_id, user_id], (err, userResults) => {
  // if (userResults.length === 0) {
  //   return res.status(400).json({ success: false, error: '用户不存在' });
  // }

    // 保存图片文件名（如果有）
    let imagesJson = '[]';
    if (req.file) {
      imagesJson = JSON.stringify([req.file.filename]);
    }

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
  // });
});

// 启动服务器(url: 'http://localhost:3000/api/students',这里的localhost改成局域网IP地址)
// ============================================
// 市场价格查询接口（基于模拟数据表）
// ============================================
app.get('/api/market/search', marketPriceAPI.searchMarketPrice(db));
app.get('/api/market/trending', marketPriceAPI.getTrendingProducts(db));
app.get('/api/market/details', marketPriceAPI.getProductDetails(db));
app.get('/api/market/price-history', marketPriceAPI.getPriceHistory(db));
app.get('/api/market/suggestions', marketPriceAPI.getSearchSuggestions(db));
console.log('✅ 市场价格查询接口已注册');

// 刷新指定关键词的市场数据（采集→归一化→落库→返回最新汇总）
app.post('/api/market/refresh', async (req, res) => {
  try {
    const keyword = (req.body?.keyword || req.query?.keyword || '').trim();
    if (!keyword) {
      return res.status(400).json({ success: false, error: '缺少关键词 keyword' });
    }
    const data = await refreshMarketData(db, keyword);
    return res.json({ success: true, data });
  } catch (e) {
    console.error('❌ 刷新市场数据失败:', e);
    return res.status(500).json({ success: false, error: '刷新失败' });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 后端运行在 http://localhost:${PORT}`);
  console.log(`🔗 测试接口: http://localhost:${PORT}/api/students`);
});