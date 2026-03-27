<template>
  <view class="container">
    <!-- 导航栏 -->
    <view class="navbar">
      <view class="nav-back" @click="goBack">←</view>
      <view class="nav-title">发布水果</view>
      <view class="nav-action" @click="submitForm">发布</view>
    </view>

    <!-- 表单卡片 -->
    <view class="form-card">
      <!-- 水果名称 -->
      <view class="form-item">
        <text class="label">水果名称</text>
        <input
          class="input"
          v-model="formData.name"
          placeholder="例如：秭归脐橙"
          placeholder-style="color:#ccc"
        />
      </view>

      <!-- 产地 -->
      <view class="form-item">
        <text class="label">产地</text>
        <view class="input-with-icon">
          <input
            class="input"
            v-model="formData.origin"
            placeholder="例如：湖北秭归县"
            placeholder-style="color:#ccc"
          />
          <view class="icon-location">📍</view>
        </view>
      </view>

      <!-- 价格 -->
      <view class="form-item">
        <text class="label">价格</text>
        <view class="input-price">
          <input
            class="input"
            type="digit"
            v-model="formData.price"
            placeholder="请输入"
            placeholder-style="color:#ccc"
          />
          <text class="price-unit">元/斤</text>
        </view>
      </view>

      <!-- 上传照片 -->
      <view class="form-item">
        <text class="label">水果照片</text>
        <view class="upload-area" @click="chooseImage">
          <view v-if="!formData.images.length" class="upload-placeholder">
            <view class="upload-icon">+</view>
            <text class="upload-text">点击上传照片</text>
          </view>
          <view v-else class="image-preview">
            <image
              v-for="(img, index) in formData.images"
              :key="index"
              :src="img"
              class="preview-img"
            ></image>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
export default {
  data() {
    return {
      formData: {
        name: '',
        origin: '',
        price: '',
        images: [] // 本地临时路径
      },
      // 🔥 模拟用户ID：用注册时间戳（你后续从登录态获取）
      mockUserId: null // 25年9月10日13:13:03 注册
    };
  },
  onLoad() {
    this.mockUserId = uni.getStorageSync('user_id'); 
    console.log('模拟用户ID:', this.mockUserId);
  },
  methods: {
    goBack() {
      uni.navigateBack();
    },

    // 选择图片
    chooseImage() {
      uni.chooseImage({
        count: 3,
        sourceType: ['album', 'camera'],
        sizeType: ['compressed'], // 🔥 关键：自动压缩图片
        success: (res) => {
          this.formData.images = res.tempFilePaths;
        }
      });
      },
    async uploadImages() {
      if (this.formData.images.length === 0) {
        return [];
      }
      
      const uploadedUrls = [];
      const uploadPromises = this.formData.images.map(imagePath => {
        return new Promise((resolve, reject) => {
          uni.uploadFile({
            url: 'http://8.148.230.227:3000/api/upload-image', // 🔥 改为你的云服务器 IP
            filePath: imagePath,
            name: 'image', // 后端 multer.single('image') 对应
            success: (uploadRes) => {
              try {
                const data = JSON.parse(uploadRes.data);
                if (data.success && data.url) {
                  console.log('上传了',data.url);
                  resolve(data.url); // 返回公网 URL
                } else {
                  reject(new Error(data.error || '上传失败'));
                }
              } catch (e) {
                reject(new Error('响应解析失败'));
              }
            },
            fail: (err) => {
              reject(err);
            }
          });
        });
      });
      try {
        const results = await Promise.all(uploadPromises);
        return results; // 返回所有公网 URL 数组
      } catch (err) {
        console.error('图片上传失败:', err);
        throw new Error('图片上传失败');
      }
    },
    // 提交表单
async submitForm() {
  // 表单校验（保持不变）
  if (!this.formData.name.trim()) {
    uni.showToast({ title: '请输入水果名称', icon: 'none' });
    return;
  }
  if (!this.formData.origin.trim()) {
    uni.showToast({ title: '请输入产地', icon: 'none' });
    return;
  }
  if (!this.formData.price || parseFloat(this.formData.price) <= 0) {
    uni.showToast({ title: '请输入有效价格', icon: 'none' });
    return;
  }
  if (this.formData.images.length === 0) {
    uni.showToast({ title: '请上传至少一张照片', icon: 'none' });
    return;
  }

  try {
    // 1. 上传图片
    const imageUrls = await this.uploadImages();

    // 2. 提交商品信息
    uni.showLoading({ title: '发布中...' });

    // ✅ 修正：data 字段包裹请求体
    uni.request({
      url: 'http://192.168.31.213:3000/api/products',
      method: 'POST',
      header: {
        'Content-Type': 'application/json' // 告诉后端是 JSON 格式
      },
      data: { // ✅ 关键：用 data 包裹
        user_id: this.mockUserId, // 使用模拟用户ID
        name: this.formData.name,
        origin: this.formData.origin,
        price: parseFloat(this.formData.price), // 转为数字
        images: imageUrls
      },
      success: (res) => {
        uni.hideLoading();
        if (res.data && res.data.success) {
          console.log('发布成功:', res.data);
          uni.showToast({ title: '发布成功！', icon: 'success' });
          setTimeout(() => {
            uni.navigateBack();
          }, 1000);
        } else {
          uni.showToast({ title: res.data?.error || '发布失败', icon: 'none' });
        }
      },
      fail: (err) => {
        uni.hideLoading();
        console.error('请求失败:', err);
        uni.showToast({ title: '网络错误', icon: 'none' });
      }
    });

  } catch (err) {
    uni.hideLoading();
    uni.showToast({ title: '上传失败', icon: 'none' });
  }
}
  },
};
</script>

<style scoped>

.title-text {
  font-family: 'JiangXiZhuoKai', 'STKaiti', 'KaiTi', serif;
}

.normal-text {
  font-family: 'JiangXiZhuoKai', 'STSong', 'SimSun', serif;
}

/* 样式保持不变（你已有的） */
.container {
  width: 100%;
  min-height: 100vh;
  background-color: #f9f5f0;
  padding-top: 88rpx;
  box-sizing: border-box;
}

.navbar {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 88rpx;
  background-color: #DEB887;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 30rpx;
  box-sizing: border-box;
  z-index: 999;
}

.nav-back {
  font-size: 36rpx;
  color: #5A3B2F;
}

.nav-title {
  font-family: 'JiangXiZhuoKai', 'KaiTi', serif;
  font-size: 36rpx;
  color: #5A3B2F;
}

.nav-action {
  font-size: 32rpx;
  color: #4A6B3F;
  font-weight: bold;
}

.form-card {
  background-color: #ffffff;
  margin: 30rpx;
  padding: 40rpx;
  border-radius: 20rpx;
  box-shadow: 0 4rpx 12rpx rgba(90, 59, 47, 0.08);
}

.form-item {
  margin-bottom: 40rpx;
}

.label {
  display: block;
  font-size: 30rpx;
  color: #5A3B2F;
  margin-bottom: 16rpx;
  font-weight: bold;
}

.input {
  width: 100%;
  height: 80rpx;
  padding: 0 24rpx;
  border: 2rpx solid #e0d8c8;
  border-radius: 16rpx;
  font-size: 28rpx;
  box-sizing: border-box;
}

.input-with-icon {
  position: relative;
}

.icon-location {
  position: absolute;
  right: 24rpx;
  top: 50%;
  transform: translateY(-50%);
  color: #999;
  font-size: 32rpx;
}

.input-price {
  display: flex;
  align-items: center;
}

.price-unit {
  margin-left: 16rpx;
  color: #777;
  font-size: 28rpx;
}

.upload-area {
  border: 2rpx dashed #d0c6b0;
  border-radius: 16rpx;
  padding: 40rpx 0;
  text-align: center;
}

.upload-placeholder {
  color: #aaa;
}

.upload-icon {
  font-size: 48rpx;
  margin-bottom: 16rpx;
  color: #DEB887;
}

.upload-text {
  font-size: 28rpx;
  color: #999;
}

.image-preview {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
  justify-content: center;
}

.preview-img {
  width: 160rpx;
  height: 160rpx;
  border-radius: 12rpx;
  object-fit: cover;
}
</style>