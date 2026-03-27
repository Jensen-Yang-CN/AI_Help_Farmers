<template>
  <view class="container">
    <!-- 顶部导航栏 -->
    <view class="navbar">
      <view class="nav-back" @click="goBack">←</view>
      <view class="nav-title">商城</view>
      <view class="nav-placeholder"></view>
    </view>

    <!-- 商品列表 -->
    <view class="product-list" v-if="products.length > 0">
      <view
        v-for="product in products"
        :key="product.id"
        class="product-card"
      >
        <!-- 商品图片 -->
        <image
          :src="getFirstImage(product.images)"
          class="product-image"
        ></image>

        <!-- 商品信息 -->
        <view class="product-info">
          <view class="product-name">{{ product.name }}</view>
          <view class="product-origin">📍 {{ product.origin }}</view>
          
          <!-- 果农信息 -->
          <view class="farmer-info">
            <image :src="product.farmer_avatar || '/static/default-avatar.png'" class="farmer-avatar" />
            <text class="farmer-name">{{ product.farmer_name || '匿名果农' }}</text>
          </view>
        </view>

        <!-- 价格 -->
        <view class="product-footer">
          <text class="price">¥{{ product.price }}/斤</text>
        </view>
      </view>
    </view>

    <view v-else class="empty-state">
      <text class="empty-text">暂无商品</text>
    </view>
  </view>
</template>

<script>
export default {
  data() {
    return {
      products: []
    };
  },
  onLoad() {
    this.loadProducts();
  },
  methods: {
    goBack() {
      uni.navigateBack();
    },
    loadProducts() {
      uni.request({
        url: 'http://192.168.31.213:3000/api/products',
        method: 'GET',
        success: (res) => {
          if (res.data?.success) {
            this.products = res.data.products;
          } else {
            this.products = [];
          }
        },
        fail: (err) => {
          console.error('加载失败:', err);
          this.products = [];
        }
      });
    },

    getFirstImage(imagesStr) {
      try {
        const images = JSON.parse(imagesStr.replace(/""/g, '"'));
        return images[0] || '/static/default-avatar.png';
      } catch (e) {
        return '/static/default-avatar.png';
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
.nav-title {
  font-family: 'JiangXiZhuoKai', 'KaiTi', serif;
  font-size: 36rpx;
  color: #5A3B2F;
}

.nav-back {
  font-size: 36rpx;
  color: #5A3B2F;
}


.nav-placeholder {
  width: 32rpx;
}
.product-list {
  padding: 0 30rpx 120rpx;
}

.product-card {
  background-color: #ffffff;
  border-radius: 20rpx;
  overflow: hidden;
  margin-bottom: 30rpx;
  box-shadow: 0 4rpx 12rpx rgba(90, 59, 47, 0.08);
}

.product-image {
  width: 100%;
  height: 300rpx;
  object-fit: cover;
}

.product-info {
  padding: 20rpx;
}

.product-name {
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 8rpx;
}

.product-origin {
  font-size: 26rpx;
  color: #777;
  margin-bottom: 12rpx;
}

.farmer-info {
  display: flex;
  align-items: center;
}

.farmer-avatar {
  width: 50rpx;
  height: 50rpx;
  border-radius: 50%;
  object-fit: cover;
  margin-right: 12rpx;
}

.farmer-name {
  font-size: 26rpx;
  color: #5A3B2F;
}

.product-footer {
  padding: 0 20rpx 20rpx;
}

.price {
  font-size: 30rpx;
  color: #4A6B3F;
  font-weight: bold;
}

.empty-state {
  text-align: center;
  margin-top: 200rpx;
}

.empty-text {
  font-size: 32rpx;
  color: #5A3B2F;
}
</style>