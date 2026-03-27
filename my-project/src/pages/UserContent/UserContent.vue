<template>
  <view class="container">
    <!-- 导航栏 -->
    <view class="navbar">
      <view class="nav-back" @click="goBack">←</view>
      <view class="nav-title">我的</view>
      <view class="nav-placeholder"></view>
    </view>

    <!-- 用户信息卡片 -->
    <view class="profile-card">
      <view class="profile-header">
        <image :src="userInfo.avatar" class="avatar"></image>
        <view class="user-info">
          <text class="user-name">{{ userInfo.name }}</text>
          <text class="user-type" :class="{'type-school': userInfo.type === 'student', 'type-farmer': userInfo.type === 'farmer'}">
            {{ userInfo.type === 'student' ? '学生' : '果农' }}
          </text>
        </view>
      </view>

      <!-- 用户详情 -->
      <view class="profile-detail">
        <view class="detail-row">
          <text class="label">ID</text>
          <text class="value">{{ userInfo.user_id }}</text>
        </view>
        <view class="detail-row">
          <text class="label">注册时间</text>
          <text class="value">{{ userInfo.created_at }}</text>
        </view>
        <view v-if="userInfo.type === 'student'" class="detail-row">
          <text class="label">学校</text>
          <text class="value">{{ userInfo.school }}</text>
        </view>
        <view v-else class="detail-row">
          <text class="label">地址</text>
          <text class="value">{{ userInfo.address }}</text>
        </view>
      </view>

      <!-- 编辑按钮 -->
      <button class="edit-btn" @click="editProfile">编辑资料</button>
    </view>

    <!-- 功能入口 -->
    <view class="menu-section">
      <view class="menu-item" @click="goToPage('/pages/MyQuestions/MyQuestions')">
        <text class="menu-icon">❓</text>
        <text class="menu-text">我的提问</text>
        <text class="menu-arrow">></text>
      </view>
      <view class="menu-item" @click="goToPage('/pages/MyOrders/MyOrders')" v-if="userInfo.type === 'student'">
        <text class="menu-icon">📦</text>
        <text class="menu-text">我的订单</text>
        <text class="menu-arrow">></text>
      </view>
      <view class="menu-item" @click="goToPage('/pages/MyProducts/MyProducts')" v-if="userInfo.type === 'farmer'">
        <text class="menu-icon">🍎</text>
        <text class="menu-text">我的商品</text>
        <text class="menu-arrow">></text>
      </view>
      <view class="menu-item" @click="goToPage('/pages/Settings/Settings')">
        <text class="menu-icon">⚙️</text>
        <text class="menu-text">设置</text>
        <text class="menu-arrow">></text>
      </view>
    </view>

    <!-- 退出登录按钮 -->
    <view class="logout-section">
      <button class="logout-btn" @click="logout">退出登录</button>
    </view>
  </view>
</template>

<script>
export default {
  data() {
    return {
      userInfo: {
        user_id: '251027183137',
        name: '张同学',
        avatar: 'https://randomuser.me/api/portraits/men/41.jpg',
        type: 'student', // 'student' or 'farmer'
        school: '武汉工程大学',
        address: '湖北省武汉市',
        created_at: '2025-04-05'
      }
    };
  },
  onLoad() {
    this.loadUserInfo();
  },
  methods: {
    goBack() {
      uni.navigateBack();
    },

    // 加载用户信息（从本地缓存或后端）
    loadUserInfo() {
      const userId = uni.getStorageSync('user_id');
      if (!userId) {
        uni.showToast({ title: '请先登录', icon: 'none' });
        setTimeout(() => {
          uni.redirectTo({ url: '/pages/Login/Login' });
        }, 1000);
        return;
      }
    },

    editProfile() {
      uni.navigateTo({ url: '/pages/EditProfile/EditProfile' });
    },

    goToPage(url) {
      uni.navigateTo({ url });
    },

    logout() {
      uni.showModal({
        title: '确认退出',
        content: '确定要退出登录吗？',
        success: (res) => {
          if (res.confirm) {
            uni.clearStorageSync(); // 清除登录态
            uni.redirectTo({ url: '/pages/Login/Login' });
          }
        }
      });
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

.profile-card {
  background: linear-gradient(135deg, #DEB887, #E6D0A8);
  border-radius: 20rpx;
  margin: 30rpx;
  padding: 40rpx;
  box-shadow: 0 4rpx 12rpx rgba(90, 59, 47, 0.08);
}

.profile-header {
  display: flex;
  align-items: center;
  margin-bottom: 30rpx;
}

.avatar {
  width: 120rpx;
  height: 120rpx;
  border-radius: 50%;
  border: 4rpx solid #fff;
  margin-right: 20rpx;
  object-fit: cover;
}

.user-info {
  flex: 1;
}

.user-name {
  font-family: 'JiangXiZhuoKai', 'KaiTi', serif;
  font-size: 36rpx;
  color: #5A3B2F;
  display: block;
  margin-bottom: 8rpx;
}

.user-type {
  display: inline-block;
  padding: 4rpx 12rpx;
  border-radius: 16rpx;
  font-size: 24rpx;
  color: white;
}

.type-school {
  background-color: #4A6B3F;
}

.type-farmer {
  background-color: #8B5E3C;
}

.profile-detail {
  background-color: rgba(255, 255, 255, 0.6);
  border-radius: 16rpx;
  padding: 20rpx;
  margin-bottom: 30rpx;
}

.detail-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 16rpx;
  font-size: 28rpx;
  color: #5A3B2F;
}

.detail-row:last-child {
  margin-bottom: 0;
}

.label {
  color: #777;
}

.edit-btn {
  width: 100%;
  height: 80rpx;
  background-color: #4A6B3F;
  color: white;
  border-radius: 16rpx;
  font-size: 32rpx;
}

.menu-section {
  background-color: #ffffff;
  margin: 0 30rpx 30rpx;
  border-radius: 20rpx;
  box-shadow: 0 4rpx 12rpx rgba(90, 59, 47, 0.08);
  overflow: hidden;
}

.menu-item {
  display: flex;
  align-items: center;
  padding: 30rpx;
  border-bottom: 1rpx solid #eee;
}

.menu-item:last-child {
  border-bottom: none;
}

.menu-icon {
  font-size: 40rpx;
  margin-right: 20rpx;
}

.menu-text {
  flex: 1;
  font-size: 30rpx;
  color: #333;
}

.menu-arrow {
  font-size: 32rpx;
  color: #999;
}

.logout-section {
  padding: 0 30rpx;
}

.logout-btn {
  width: 100%;
  height: 90rpx;
  background-color: #F87171;
  color: white;
  border-radius: 16rpx;
  font-size: 32rpx;
}
</style>