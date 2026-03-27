// baiduAI.js
const axios = require('axios');
const fs = require('fs');

// 你的百度 AI 凭证
const API_KEY = 'yV3KAemChzv4q8Ap2qNNzb8t';
const SECRET_KEY = 'wuoIJm3dv5QGd5Zho8U1N6UeNKooXvp2';

let accessToken = null;
let tokenExpiresAt = 0;

// 获取 access_token
async function getAccessToken() {
  const now = Date.now();
  if (accessToken && now < tokenExpiresAt) {
    return accessToken;
  }

  const url = `https://aip.baidubce.com/oauth/2.0/token?grant_type=client_credentials&client_id=${API_KEY}&client_secret=${SECRET_KEY}`;
  try {
    const res = await axios.post(url);
    accessToken = res.data.access_token;
    tokenExpiresAt = now + (res.data.expires_in - 300) * 1000;
    console.log('✅ 百度 AI access_token 获取成功');
    return accessToken;
  } catch (err) {
    console.error('❌ 获取百度 access_token 失败:', err.message);
    throw new Error('百度 AI 认证失败');
  }
}

// 将图片转为 base64
function imageToBase64(imagePath) {
  const bitmap = fs.readFileSync(imagePath);
  return Buffer.from(bitmap).toString('base64');
}

// 调用果蔬识别接口
async function recognizeImage(imagePath) {
  const token = await getAccessToken();
  const url = `https://aip.baidubce.com/rest/2.0/image-classify/v1/classify/ingredient?access_token=${token}`;

  const base64Image = imageToBase64(imagePath);
  const params = new URLSearchParams();
  params.append('image', base64Image);
  params.append('baike_num', '0'); // 不返回百科信息

  try {
    const res = await axios.post(url, params.toString(), {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      timeout: 10000
    });

    // 解析返回结果
    if (res.data.result && res.data.result.length > 0) {
      const top = res.data.result[0];
      return [{
        name: top.name || '未知水果',
        confidence: parseFloat((top.score * 100).toFixed(1))
      }];
    } else {
      return [{ name: '未识别到水果', confidence: 0 }];
    }
  } catch (err) {
    console.error('❌ 果蔬识别失败:', err.message);
    return [{ name: '识别失败', confidence: 0 }];
  }
}

module.exports = { recognizeImage };