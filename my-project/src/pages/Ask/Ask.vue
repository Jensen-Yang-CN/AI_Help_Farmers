<template>
  <view class="container">
    <!-- 导航栏 -->
    <view class="navbar">
      <view class="nav-back" @click="goBack">←</view>
      <view class="nav-title">拍照提问</view>
      <view class="nav-placeholder"></view>
    </view>

    <!-- 上传区域 -->
    <view class="upload-section">
      <view class="upload-box" @click="chooseImage">
        <view v-if="!imagePreview" class="upload-placeholder">
          <text class="upload-icon">📷</text>
          <text class="upload-text">点击上传水果照片</text>
        </view>
        <image
          v-else
          :src="imagePreview"
          class="preview-image"
        ></image>
      </view>

      <!-- 识别结果 -->
      <view v-if="recognitionResult" class="recognition-result">
        <text class="result-text">AI 识别结果：{{ recognitionResult }}</text>
      </view>
    </view>

    <!-- 问题输入 -->
    <view class="question-section">
      <textarea
        class="question-input"
        v-model="question"
        placeholder="例如：这个猕猴桃有酒味，还能吃吗？"
        :maxlength="200"
      ></textarea>
      <text class="char-count">{{ question.length }}/200</text>
    </view>

    <!-- 提交按钮 -->
    <button class="submit-btn" @click="submitQuestion" :disabled="!canSubmit">
      提交问题
    </button>
  </view>
</template>

<script >
export default {
  data() {
    return {
      imagePreview: '',        // 本地预览图
      tempImagePath: '',       // 临时文件路径
      recognitionResult: '',   // AI 识别结果
      question: ''             // 问题内容
    };
  },
  computed: {
    canSubmit() {
      return this.question.trim().length > 0;
    }
  },
  methods: {
    goBack() {
      uni.navigateBack();
    },

    // 选择图片
    chooseImage() {
      uni.chooseImage({
        count: 1,
        sizeType: ['compressed'], // 压缩图片
        sourceType: ['album', 'camera'],
        success: (res) => {
          const path = res.tempFilePaths[0];
          this.imagePreview = path;
          this.tempImagePath = path;
          this.recognitionResult = '识别中...';
          this.recognizeImage(path);
        }
      });
    },

    // 调用后端识别接口
    recognizeImage(imagePath) {
      uni.showLoading({ title: 'AI 识别中...' });
      uni.uploadFile({
        url: 'http://192.168.31.213:3000/api/recognize', 
        filePath: imagePath,
        name: 'image',
        success: (res) => {
          const data = JSON.parse(res.data);
          if (data.success && data.results && data.results.length > 0) {
            const topResult = data.results[0];
            if (topResult.confidence < 10) {
              this.recognitionResult = '未识别到有效水果，请重试';
            } else {
              this.recognitionResult = `${topResult.name}（置信度 ${topResult.confidence}%）`;
              this.question = `这是${topResult.name}吗？`;
            }
          }
        },
        fail: (err) => {
          console.error('识别失败:', err);
          this.recognitionResult = '网络错误';
          uni.showToast({ title: '网络错误', icon: 'none' });
        },
        complete: () => {
          uni.hideLoading();
        }
      });
    },
  //提交问题
    submitQuestion() {
      if (!this.question.trim()) {
        uni.showToast({ title: '请输入问题', icon: 'none' });
        return;
      }

      const userId=uni.getStorageSync('user_id');//之后真正使用的时候用缓存的用户ID
      // const userId = '150990689063'; // 测试用固定用户 ID
      if (!userId) {
        uni.showToast({ title: '请先登录', icon: 'none' });
        return;
      }

      uni.showLoading({ title: '提交中...' });

      // 提取标签（从 AI 识别结果）
      let tags = [];
      if (this.recognitionResult && this.recognitionResult.includes('（置信度')) {
        const fruitName = this.recognitionResult.split('（')[0].replace('AI 识别结果：', '').trim();
        if (fruitName) tags = [fruitName];
      }

      // 有图片就用 uploadFile，没有就用 request
      if (this.tempImagePath) {
        uni.uploadFile({
          url: 'http://192.168.31.213:3000/api/questions',
          filePath: this.tempImagePath,
          name: 'image', // 后端用 upload.single('image')
          formData: {
            user_id: userId,
            content: this.question.trim(),
            tags: tags.join(',')
          },
          success: (res) => {
            console.log('原始相应',res.data);
            // uni.hideLoading();
            const data = JSON.parse(res.data);
            if (data.success) {
              uni.showToast({ title: '提问成功！', icon: 'success' });
              setTimeout(() => uni.navigateBack(), 1000);
            } else {
              uni.showToast({ title: data.error || '提交失败', icon: 'none' });
            }
          },
          fail: (err) => {
            uni.hideLoading();
            console.error('提交失败:', err);
            uni.showToast({ title: '网络错误', icon: 'none' });
          }
        });
      } 
    }
  }
};
</script>

<style scoped>
.title-text {
  font-family: 'JiangXiZhuoKai', 'STKaiti', 'KaiTi', serif;
}

.normal-text {
  font-family: 'JiangXiZhuoKai', 'STSong', 'SimSun', serif;
}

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

.nav-placeholder {
  width: 32rpx;
}

/* 上传区域 */
.upload-section {
  padding: 40rpx 30rpx;
}

.upload-box {
  width: 100%;
  height: 400rpx;
  background-color: #ffffff;
  border-radius: 20rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4rpx 12rpx rgba(90, 59, 47, 0.08);
}

.upload-placeholder {
  text-align: center;
}

.upload-icon {
  font-size: 60rpx;
  color: #DEB887;
  margin-bottom: 20rpx;
}

.upload-text {
  font-size: 28rpx;
  color: #999;
}

.preview-image {
  width: 100%;
  height: 100%;
  object-fit: contain;
  padding: 20rpx;
}

.recognition-result {
  margin-top: 20rpx;
  padding: 20rpx;
  background-color: #ecfdf5;
  border-radius: 16rpx;
  text-align: center;
}

.result-text {
  font-size: 28rpx;
  color: #059669;
}

/* 问题输入 */
.question-section {
  padding: 0 30rpx;
  margin-top: 30rpx;
  position: relative;
}

.question-input {
  width: 100%;
  height: 200rpx;
  padding: 24rpx;
  background-color: #ffffff;
  border-radius: 20rpx;
  font-size: 28rpx;
  box-sizing: border-box;
  box-shadow: 0 4rpx 12rpx rgba(90, 59, 47, 0.08);
}

.char-count {
  position: absolute;
  right: 40rpx;
  bottom: 20rpx;
  font-size: 24rpx;
  color: #999;
}

/* 提交按钮 */
.submit-btn {
  width: 90%;
  max-width: 600rpx;
  height: 90rpx;
  background-color: #4A6B3F;
  color: white;
  border-radius: 16rpx;
  font-size: 32rpx;
  margin: 40rpx auto;
  display: block;
}

.submit-btn:disabled {
  background-color: #ccc;
}
</style>