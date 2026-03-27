<template>
  <view class="container">
    <!-- 导航栏 -->
    <view class="navbar">
      <view class="nav-back" @click="goBack">←</view>
      <view class="nav-title">用户注册</view>
      <view class="nav-placeholder"></view>
    </view>

    <!-- 角色选择 -->
    <view v-if="!selectedRole" class="role-select">
      <view class="role-card" @click="selectRole('school')">
        <text class="role-title">校方</text>
        <text class="role-desc">学生/教师，购买水果或参与助农</text>
      </view>
      <view class="role-card" @click="selectRole('farmer')">
        <text class="role-title">果农</text>
        <text class="role-desc">发布水果，与高校对接</text>
      </view>
    </view>

    <!-- 注册表单 -->
    <view v-else class="form-card">
      <!-- 头像 -->
      <view class="avatar-section">
        <!-- 🔥 修正：绑定 this.avatar，点击时选择头像 -->
        <image :src="avatar" class="avatar" @click="chooseAvatar"></image>
        <text class="avatar-text">点击设置头像</text>
      </view>

      <!-- 姓名（公共） -->
      <view class="form-item">
        <text class="label">姓名</text>
        <input
          class="input"
          v-model="formData.name"
          placeholder="请输入真实姓名"
        />
      </view>

      <!-- 校方表单 -->
      <template v-if="selectedRole === 'school'">
        <view class="form-item">
          <text class="label">学校</text>
          <input
            class="input"
            v-model="formData.school"
            placeholder="例如：武汉工程大学"
          />
        </view>
        <view class="form-item">
          <text class="label">学号/工号</text>
          <input
            class="input"
            v-model="formData.student_id"
            placeholder="学生填学号，教师填工号"
          />
        </view>
      </template>

      <!-- 果农表单 -->
      <template v-else>
        <view class="form-item">
          <text class="label">地址</text>
          <input
            class="input"
            v-model="formData.address"
            placeholder="例如：湖北秭归县XX村"
          />
        </view>
        <view class="form-item">
          <text class="label">个人介绍</text>
          <textarea
            class="textarea"
            v-model="formData.bio"
            placeholder="介绍一下您的果园或种植经验（选填）"
            :maxlength="200"
          />
        </view>
      </template>

      <button class="submit-btn" @click="register">完成注册</button>
    </view>
  </view>
</template>

<script>
export default {
  data() {
    return {
      selectedRole: '',
      avatar: '/static/default_avatar.png', // 默认头像
      formData: {
        name: '',
        school: '',
        student_id: '',
        address: '',
        bio: ''
      }
    };
  },
  methods: {
    goBack() {
      uni.navigateBack();
    },

    selectRole(role) {
      this.selectedRole = role;
      // 选择角色后，自动获取微信头像
      this.getWechatAvatar();
    },

    // 🔥 获取微信头像（使用 getUserProfile）
    getWechatAvatar() {
      uni.getUserProfile({
        desc: '用于设置头像',
        success: (res) => {
          // ✅ 成功获取微信头像 URL
          this.avatar = res.userInfo.avatarUrl;
          console.log('✅ 获取微信头像:', this.avatar);
        },
        fail: (err) => {
          console.warn('⚠️ 用户拒绝授权获取头像:', err);
          // 用户拒绝授权，保持默认头像
          this.avatar = '/static/default_avatar.png';
        }
      });
    },

    // 🔥 选择头像（从相册或相机）
    chooseAvatar() {
      uni.showActionSheet({
        itemList: ['从相册选择', '拍照'],
        success: (res) => {
          if (res.tapIndex === 0) {
            // 从相册选择
            this.selectImageFromAlbum();
          } else {
            // 拍照
            this.takePhoto();
          }
        }
      });
    },

    selectImageFromAlbum() {
      uni.chooseImage({
        count: 1,
        sourceType: ['album'],
        sizeType: ['compressed'], // 🔥 上传前压缩，减小体积
        success: (res) => {
          this.avatar = res.tempFilePaths[0]; // 更新本地预览
          console.log('✅ 选择头像:', this.avatar);
        },
        fail: (err) => {
          console.error('❌ 选择图片失败:', err);
        }
      });
    },

    takePhoto() {
      uni.chooseImage({
        count: 1,
        sourceType: ['camera'],
        sizeType: ['compressed'], // 🔥 上传前压缩
        success: (res) => {
          this.avatar = res.tempFilePaths[0]; // 更新本地预览
          console.log('✅ 拍照头像:', this.avatar);
        },
        fail: (err) => {
          console.error('❌ 拍照失败:', err);
        }
      });
    },

// 🔥 上传头像到云服务器（核心逻辑）
async uploadAvatar() {
  if (!this.avatar) {
    throw new Error('没有可上传的头像');
  }

  return new Promise((resolve, reject) => {
    uni.uploadFile({
      url: 'http://8.148.230.227:3000/api/upload-avatar', // 你的云服务器接口
      filePath: this.avatar, // 本地临时路径
      name: 'avatar', // 与后端 multer.single('avatar') 对应
      success: (uploadRes) => {
        // ✅ 修正：先检查 HTTP 状态码
        if (uploadRes.statusCode !== 200) {
          console.error('❌ 上传失败（HTTP状态码非200）:', uploadRes);
          return reject(new Error('上传失败'));
        }

        // ✅ 修正：尝试解析响应体
        try {
          const data = JSON.parse(uploadRes.data);
          if (data.success && data.url) {
            console.log('✅ 头像上传成功:', data.url);
            resolve(data.url); // 🔥 返回公网 URL
          } else {
            // 后端返回了 success: false
            console.error('❌ 后端返回失败:', data);
            reject(new Error(data.error || '上传失败'));
          }
        } catch (e) {
          // 响应体不是 JSON（比如返回了 HTML 错误页）
          console.error('❌ 响应解析失败:', uploadRes.data);
          reject(new Error('服务器响应格式错误'));
        }
      },
      fail: (err) => {
        console.error('❌ 上传请求失败:', err);
        reject(new Error('网络请求失败'));
      }
    });
  });
},
    // 生成 user_id（12位时间戳）
    generateUserId() {
      const now = new Date();
      const yy = String(now.getFullYear()).slice(-2);
      const mm = String(now.getMonth() + 1).padStart(2, '0');
      const dd = String(now.getDate()).padStart(2, '0');
      const hh = String(now.getHours()).padStart(2, '0');
      const ii = String(now.getMinutes()).padStart(2, '0');
      const ss = String(now.getSeconds()).padStart(2, '0');
      return `${yy}${mm}${dd}${hh}${ii}${ss}`;
    },

    // 注册
    async register() {
      // 校验逻辑（保持不变）
      if (!this.formData.name.trim()) {
        uni.showToast({ title: '请输入姓名', icon: 'none' });
        return;
      }

      if (this.selectedRole === 'school') {
        if (!this.formData.school.trim()) {
          uni.showToast({ title: '请输入学校', icon: 'none' });
          return;
        }
        if (!this.formData.student_id.trim()) {
          uni.showToast({ title: '请输入学号/工号', icon: 'none' });
          return;
        }
      } else {
        if (!this.formData.address.trim()) {
          uni.showToast({ title: '请输入地址', icon: 'none' });
          return;
        }
      }

      try {
        // 🔥 关键：先上传头像，获取云服务器 URL
        const avatarUrl = await this.uploadAvatar();

        const userId = this.generateUserId();
        const data = {
          user_type: this.selectedRole,
          user_id: userId,
          name: this.formData.name,
          avatar: avatarUrl // ✅ 使用上传后的新 URL
        };

        if (this.selectedRole === 'school') {
          data.school = this.formData.school;
          data.student_id = this.formData.student_id;
        } else {
          data.address = this.formData.address;
          data.bio = this.formData.bio || '';
        }

        uni.showLoading({ title: '注册中...' });
        uni.request({
          url: 'http://192.168.31.213:3000/api/register', // 你的本地后端接口
          method: 'POST',
          header: { 'Content-Type': 'application/json' },
           data,
          success: (res) => {
            uni.hideLoading();
            if (res.data?.success) {
              uni.setStorageSync('user_id', userId);
              uni.setStorageSync('user_type', this.selectedRole);
              uni.showToast({ title: '注册成功！', icon: 'success' });
              setTimeout(() => uni.reLaunch({ url: '/pages/Home/Home' }), 1000);
            } else {
              uni.showToast({ title: res.data?.error || '注册失败', icon: 'none' });
            }
          },
          fail: (err) => {
            uni.hideLoading();
            console.error('❌ 注册请求失败:', err);
            uni.showToast({ title: '网络错误', icon: 'none' });
          }
        });
      } catch (err) {
        uni.hideLoading();
        console.error('❌ 注册失败:', err);
        uni.showToast({ title: err.message || '头像上传失败', icon: 'none' });
      }
    }
  }
};
</script>

<style scoped>
/* 你的现有样式保持不变 */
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

.role-select {
  padding: 60rpx 40rpx;
  display: flex;
  flex-direction: column;
  gap: 40rpx;
}

.role-card {
  background: #ffffff;
  padding: 40rpx;
  border-radius: 20rpx;
  box-shadow: 0 4rpx 12rpx rgba(90, 59, 47, 0.1);
  text-align: center;
}

.role-title {
  font-size: 36rpx;
  font-weight: bold;
  color: #5A3B2F;
  display: block;
  margin-bottom: 16rpx;
}

.role-desc {
  font-size: 28rpx;
  color: #777;
  display: block;
}

.form-card {
  background: #ffffff;
  margin: 30rpx;
  padding: 40rpx;
  border-radius: 20rpx;
  box-shadow: 0 4rpx 12rpx rgba(90, 59, 47, 0.08);
}

.avatar-section {
  text-align: center;
  margin-bottom: 40rpx;
}

.avatar {
  width: 160rpx;
  height: 160rpx;
  border-radius: 50%;
  object-fit: cover;
  border: 4rpx solid #DEB887;
}

.avatar-text {
  margin-top: 16rpx;
  font-size: 28rpx;
  color: #777;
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

.textarea {
  width: 100%;
  height: 160rpx;
  padding: 24rpx;
  border: 2rpx solid #e0d8c8;
  border-radius: 16rpx;
  font-size: 28rpx;
  box-sizing: border-box;
  resize: none;
}

.submit-btn {
  width: 100%;
  height: 90rpx;
  background-color: #4A6B3F;
  color: white;
  border-radius: 16rpx;
  font-size: 32rpx;
  margin-top: 20rpx;
}
</style>