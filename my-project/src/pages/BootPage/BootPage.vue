<template>
  <view class="container">
     <image
      class="bg-shadow"
      src="/static/shadow.png"
      mode="widthFix"
    ></image>
    <!-- 顶部标题区域 -->
    <view class="header">
      <view class="top-title" :class="{ 'title-show': isShow }">
        <text class="title-line">青禾</text>
        <text class="title-line">共耕</text>
      </view>
    </view>
<view class="slogan">让青春扎根乡土</view>
    <!-- 中间圆圈（居中） -->
    <view class="circle-wrapper">
      <view class="circle">
        <image
          class="logo"
          src="/static/Greenplants.png"
          mode="aspectFit"
        ></image>
      </view>
    </view>

    <view class="divider">
      <view class="line-left"></view>
      <view class="line-right"></view>
    </view>

<view class="footer">
  <view  class="btn-text" style="text-align: left;"  @click="goToRegister">注册</view>
  <view class="btn-text" style="text-align: right;" @click="testNavigation">进入</view>
</view>
  </view>
</template>

<script>
export default {
  data() {
    return { isShow: false };
  },
   methods: {
    goToRegister() {
      uni.navigateTo({ url: '/pages/LoginRegistration/LoginRegistration' });
    },

    testNavigation() {
      const userId = uni.getStorageSync('user_id');
      if (userId) {
        console.log('用户已注册，跳转首页');
        uni.navigateTo({ url: '/pages/Home/Home' });
      } else {
        uni.showModal({
          title: '提示',
          content: '您还未注册，请先进行注册',
          confirmText: '去注册',
          cancelText: '取消',
          success: (res) => { 
            if (res.confirm) { 
              uni.navigateTo({ url: '/pages/LoginRegistration/LoginRegistration' });
            }
          }
        });
      }
    }
},
  onLoad(options) {
  },
  onReady() {
    this.isShow = true;
  },
};
</script>

<style scoped>
/* BootPage.vue */
.title-line {
  font-family: 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
  font-size: 72rpx;
  color: #5A3B2F;
  display: block;
  line-height: 1.3;
  font-weight: bold;
  text-shadow: 1rpx 1rpx 2rpx rgba(0,0,0,0.1);
}

.slogan {
  font-family: 'Hiragino Sans GB', 'PingFang SC', 'Microsoft YaHei', serif;
  font-size: 32rpx;
  color: #5A3B2F;
  opacity: 0.8;
}

.container {
    position: relative;
  width: 100%;
  height: 100vh;
  background-color: #DEB887;
  display: flex;
  flex-direction: column;
  padding: 40rpx 40rpx 60rpx;
  box-sizing: border-box;
   overflow: hidden;
}
.bg-shadow {
 position: absolute;
  bottom: 80rpx;   /* 更深地从底部“长出来”，让叶子尖端能穿出圆圈 */
  right:0;
  left: -100rpx;           /* 横向铺满 */
  width: 100%;       /* 宽度 100% */
  max-width: 1200rpx; /* 适配大屏，避免拉伸变形 */
  opacity: 0.06;     /* 极低透明度，像环境光投影 */
  pointer-events: none; /* 不阻挡点击 */
  z-index: 0;        /* 在所有内容下方 */
  display: block;        /* 避免 inline 间隙 */
  height: auto;          /* 允许高度自适应 */
  transform: scale(2.0); /* 放大 2.0 倍，让叶子足够大以穿透圆圈 */
}

/* 头部标题容器 */
.header {
  align-self: flex-start;
  margin-top: 40rpx;
}

.top-title {
  margin-top: 20rpx;
  opacity: 0;
  transform: translateY(20rpx);
  transition: opacity 0.6s ease, transform 0.6s ease;
}
.top-title.title-show {
  opacity: 1;
  transform: translateY(0);
}

.title-line {
  font-family: 'JiangXiZhuoKai', 'KaiTi', serif;
  font-size: 72rpx;
  color: #5A3B2F;
  display: block;
  line-height: 1.3;
  text-shadow: 1rpx 1rpx 2rpx rgba(0,0,0,0.1);
}
.slogan {
  font-family: 'JiangXiZhuoKai', 'KaiTi', serif;
  font-size: 32rpx;
  margin-top: 70rpx;
  color: #5A3B2F;
  margin-left: auto; 
  opacity: 0.8;
}

/* 中间圆圈 */
.circle-wrapper {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.circle {
  width: 500rpx;
  height: 500rpx;
  background-color: #ffffff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.logo {
  width: 470rpx;
  height: 410rpx;
}


@keyframes grow {
  0% { transform: scale(0.9); }
  50% { transform: scale(1.1); }
  100% { transform: scale(0.9); }
}
/* 新增：装饰横线 */
.divider {
  width: 80%;
  max-width: 600rpx;
  display: flex;
  align-items: center;
  margin: 30rpx auto 40rpx; /* 上下留白 */
}

.line-left {
  height: 12rpx;
  width: 30%;
  background-color: #5A3B2F; /* 深棕 */
}

.line-right {
  flex: 1;
  height: 12rpx;
  background-color: rgba(90, 59, 47, 0.3); /* 浅棕半透明 */

}

.footer {
  display: flex;
  width: 100%;

  justify-content: space-between;
}

.btn-text {
  font-family: 'JiangXiZhuoKai', 'KaiTi', serif;
  font-size: 36rpx;
  color: #5A3B2F;
  padding: 20rpx 0;
  background-color: transparent;
  transition: opacity 0.2s ease;
  flex: 1;
  text-align: center;
}

.btn-text:first-child {
  text-align: left;
}

.btn-text:last-child {
  text-align: right;

}
</style>