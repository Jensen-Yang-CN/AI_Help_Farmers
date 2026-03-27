<template>
  <view class="container">
    <!-- 顶部导航栏 -->
    <view class="navbar">
      <view class="nav-title">青禾共耕</view>
      <view class="nav-icons">
        <text class="icon" @click="showNotification">🔔</text>
        <text class="icon" @click="goToProfile">👤</text>
      </view>
    </view>

    <!-- 搜索框 -->
    <view class="search-box">
      <text class="search-icon">🔍</text>
      <input
        type="text"
        placeholder="搜索水果、问题或果农"
        placeholder-style="color:#999"
        @confirm="onSearch"
      />
    </view>

    <!-- 轮播图 Banner -->
    <swiper
      class="banner-swiper"
      :indicator-dots="true"
      :autoplay="true"
      :interval="5000"
      :duration="500"
      @change="onBannerChange"
    >
      <swiper-item v-for="(banner, index) in bannerData" :key="banner.id">
        <image :src="banner.image" class="banner-image"></image>
        <view class="banner-overlay">
          <text class="banner-title">{{ banner.title }}</text>
          <text class="banner-tag">{{ banner.tag }}</text>
        </view>
      </swiper-item>
    </swiper>

    <!-- 功能入口 Grid -->
    <view class="feature-grid">
      <view
        v-for="feature in featureData"
        :key="feature.id"
        class="feature-item"
        @click="navigateTo(feature.path)"
      >
        <view :class="['feature-icon', feature.color]">
          <text :class="'fa-solid ' + feature.icon"></text>
        </view>
        <text class="feature-title">{{ feature.title }}</text>
      </view>
    </view>

    <!-- 最新问答 -->
    <view class="section">
      <view class="section-header">
        <text class="section-title">最新问答</text>
        <navigator url="/pages/Ask/Ask" class="section-more">查看全部 ></navigator>
      </view>
      <view class="qa-list">
        <view v-for="qa in qaData" :key="qa.id" class="qa-card">
          <view class="qa-question">
            <text class="qa-icon">📸</text>
            <text class="qa-text">{{ qa.question }}</text>
          </view>
          <view class="qa-answer">
            <text class="answer-icon">🧑‍🌾</text>
            <text class="answerer">{{ qa.answerer }}回答：</text>
            <text class="answer-content">{{ qa.answer }}</text>
          </view>
          <view class="qa-stats">
            <text class="stat-item"><text>👍</text> {{ qa.likes }}人觉得有用</text>
            <text class="stat-item"><text>💬</text> {{ qa.comments }}条追问</text>
          </view>
        </view>
      </view>
      <view class="ask-button" @click="navigateTo('/pages/Ask/Ask')">
        <text>➕ 我也要提问</text>
      </view>
    </view>

    <!-- 今日推荐果农 -->
    <view class="section">
      <view class="section-header">
        <text class="section-title">今日推荐果农</text>
        <navigator url="/pages/Market/Market" class="section-more">更多果农 ></navigator>
      </view>
      <view class="farmer-list">
        <view v-for="farmer in farmerData" :key="farmer.id" class="farmer-card">
          <view class="farmer-header">
            <view class="farmer-avatar">{{ farmer.name.charAt(0) }}</view>
            <view class="farmer-info">
              <view class="farmer-name">{{ farmer.name }} · {{ farmer.title }}</view>
              <view class="farmer-level">{{ farmer.level }}</view>
              <view class="farmer-location">
                <text>📍</text> {{ farmer.location }}
              </view>
              <view class="farmer-story">“{{ farmer.story }}”</view>
              <view class="farmer-rating">
                <text>⭐ {{ farmer.rating }}（{{ farmer.reviews }}人评价）</text>
              </view>
            </view>
          </view>
          <view class="farmer-product">
            <image :src="farmer.image" class="product-image"></image>
            <view class="product-info">
              <text class="product-name">{{ farmer.productName }}</text>
              <view class="product-price">💰 {{ farmer.price }}元/斤</view>
              <view class="product-delivery">{{ farmer.delivery }}</view>
            </view>
            <button class="buy-button" @click="buyNow(farmer.productName)">立即下单</button>
          </view>
        </view>
      </view>
    </view>

    <!-- 底部 tabBar -->
    <view class="tab-bar">
      <view
        v-for="tab in tabBarData"
        :key="tab.id"
        class="tab-item"
        @click="switchTab(tab.path)"
      >
        <text
          :class="['tab-icon', tab.isActive ? 'active' : '']"
          :style="{ color: tab.isActive ? '#4A6B3F' : '#999' }"
        >
          <text :class="'fa-solid ' + tab.icon"></text>
        </text>
        <text
          class="tab-text"
          :style="{ color: tab.isActive ? '#4A6B3F' : '#999' }"
        >
          {{ tab.title }}
        </text>
      </view>
    </view>
  </view>
</template>

<script>
export default {
  data() {
    return {
      // 轮播图数据
      bannerData: [
        {
          id: 1,
          title: "秭归果农王大爷：这筐橙子，是我给武大学生的谢礼",
          image: "https://space.coze.cn/api/coze_space/gen_image?image_size=landscape_16_9&prompt=Farmer%20with%20basket%20of%20oranges%2C%20smiling%2C%20countryside%20background%2C%20warm%20lighting&sign=dc22af84888de4b9aaf44480ce7152a5",
          tag: "#助农故事"
        },
        {
          id: 2,
          title: "AI 帮你识别：这是建始猕猴桃，自然成熟！",
          image: "https://space.coze.cn/api/coze_space/gen_image?image_size=landscape_16_9&prompt=Close-up%20of%20kiwi%20fruit%2Con%20wooden%20table%2C%20natural%20lighting%2C%20fresh%20and%20organic&sign=5cdb6abb52b65fb1aea64a858c0ccaa8",
          tag: "#AI识果"
        },
        {
          id: 3,
          title: "今日直达：襄阳板栗，从枝头到宿舍仅 12 小时",
          image: "https://space.coze.cn/api/coze_space/gen_image?image_size=landscape_16_9&prompt=Fresh%20chestnuts%20in%20basket%2C%20farm%20background%2C%20autumn%20season%2C%20warm%20colors&sign=578a11799de5851f88b605fb72fa61f7",
          tag: "#校园直供"
        }
      ],
      // 功能入口数据
      featureData: [
        {
          id: 1,
          icon: "fa-camera",
          title: "拍照提问",
          path: "/pages/Ask/Ask",
          color: "bg-green-100 text-green-600"
        },
        {
          id: 2,
          icon: "fa-shopping-basket",
          title: "今日直供",
          path: "/pages/Market/Market",
          color: "bg-orange-100 text-orange-600"
        },
        {
          id: 3,
          icon: "fa-comments",
          title: "乡亲问答",
          path: "/pages/QA/QA",
          color: "bg-blue-100 text-blue-600"
        },
        {
          id: 4,
          icon: "fa-seedling",
          title: "助农大使",
          path: "/pages/MarketPrice/MarketPrice",
          color: "bg-purple-100 text-purple-600"
        }
      ],
      // 问答数据
      qaData: [
        {
          id: 1,
          question: "这个猕猴桃有酒味，还能吃吗？",
          answer: "这是自然发酵，甜度高，放心吃！",
          answerer: "果农李叔",
          likes: 23,
          comments: 5
        },
        {
          id: 2,
          question: "板栗外壳有黑斑？",
          answer: "这是虫蛀痕迹，建议剥开检查果仁是否完好，如果果仁没有损坏还是可以食用的。",
          answerer: "专家王工",
          likes: 18,
          comments: 3
        },
        {
          id: 3,
          question: "新鲜莲子怎么保存时间更长？",
          answer: "新鲜莲子最好是现买现吃，如果需要保存，可以放在冰箱冷藏层，最多保存3-5天。",
          answerer: "洪湖张大姐",
          likes: 34,
          comments: 8
        }
      ],
      // 果农推荐数据
      farmerData: [
        {
          id: 1,
          name: "张大山",
          title: "秭归脐橙种植户",
          location: "湖北秭归县郭家坝镇",
          story: "孙子在武大读书，我想让他的同学也尝尝家乡的甜",
          rating: 4.9,
          reviews: 32,
          level: "钻石专家",
          productName: "秭归脐橙 · 自然成熟",
          price: 5.8,
          delivery: "武汉高校今日达",
          image: "https://space.coze.cn/api/coze_space/gen_image?image_size=square&prompt=Oranges%20on%20tree%2C%20farm%20in%20background%2C%20sunny%20day&sign=77ee6cdcfedd3b086252f73bb9fa8646"
        },
        {
          id: 2,
          name: "李秋水",
          title: "恩施猕猴桃种植达人",
          location: "湖北恩施州建始县",
          story: "坚守生态种植10年，只为一颗放心果",
          rating: 4.8,
          reviews: 25,
          level: "特产达人",
          productName: "建始猕猴桃 · 绿心有机",
          price: 12.5,
          delivery: "湖北全境次日达",
          image: "https://space.coze.cn/api/coze_space/gen_image?image_size=square&prompt=Kiwi%20fruits%20on%20vine%2C%20organic%20farm%2C%20lush%20green%20background&sign=94c688e71c258711e8c4bdccf921e87a"
        }
      ],
      // 底部导航数据
      tabBarData: [
        {
          id: 1,
          icon: "fa-home",
          title: "首页",
          path: "/pages/Home/Home",
          isActive: true
        },
        {
          id: 2,
          icon: "fa-comments",
          title: "问答",
          path: "/pages/Forums/Forums",
          isActive: false
        },
        {
          id: 3,
          icon: "fa-shopping-bag",
          title: "商城",
          path: "/pages/Market/Market",
          isActive: false
        },
        {
          id: 4,
          icon: "fa-user",
          title: "我的",
          path: "/pages/PublishProducts/PublishProducts",
          isActive: false
        }
      ]
    };
  },
  methods: {
    // 轮播图切换
    onBannerChange(e) {
      console.log('当前轮播图索引:', e.detail.current);
    },

    // 导航到页面
    navigateTo(path) {
      uni.navigateTo({ url: path });
    },

    // 切换 tabBar
switchTab(path) {
  uni.navigateTo({ url: path });
},

    // 搜索
    onSearch(e) {
      console.log('搜索内容:', e.detail.value);
      uni.showToast({ title: '搜索功能待开发', icon: 'none' });
    },

    // 立即下单
    buyNow(productName) {
      uni.showToast({ title: `已将${productName}加入购物车`, icon: 'success' });
    },

    // 显示通知
    showNotification() {
      uni.showToast({ title: '通知功能待开发', icon: 'none' });
    },

    // 跳转到个人中心
    goToProfile() {
      uni.navigateTo({ url: '/pages/Profile/Profile' });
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

/* 全局样式 */
.container {
  width: 100%;
  min-height: 100vh;
  background-color: #f9f5f0;
  padding-top: 88rpx;
  box-sizing: border-box;
}

/* 导航栏 */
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

.nav-icons {
  display: flex;
  gap: 30rpx;
}

.icon {
  font-size: 32rpx;
  color: #5A3B2F;
}

/* 搜索框 */
.search-box {
  margin: 20rpx 30rpx;
  display: flex;
  align-items: center;
  background-color: #ffffff;
  border-radius: 40rpx;
  padding: 10rpx 20rpx;
  box-shadow: 0 4rpx 12rpx rgba(90, 59, 47, 0.08);
}

.search-icon {
  font-size: 28rpx;
  color: #999;
  margin-right: 10rpx;
}

.search-box input {
  flex: 1;
  font-size: 28rpx;
  color: #333;
  padding: 10rpx 0;
}

/* 轮播图 */
.banner-swiper {
  height: 300rpx;
  margin: 20rpx 30rpx;
  border-radius: 20rpx;
  overflow: hidden;
  box-shadow: 0 4rpx 12rpx rgba(90, 59, 47, 0.1);
}

.banner-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.banner-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 20rpx;
  background: linear-gradient(to top, rgba(0,0,0,0.6), transparent);
  color: white;
}

.banner-title {
  font-size: 28rpx;
  line-height: 1.4;
  margin-bottom: 10rpx;
}

.banner-tag {
  font-size: 24rpx;
  background-color: rgba(255,255,255,0.3);
  padding: 4rpx 8rpx;
  border-radius: 8rpx;
  margin-left: 10rpx;
}

/* 功能入口 */
.feature-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20rpx;
  margin: 20rpx 30rpx;
}

.feature-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20rpx;
  background-color: #ffffff;
  border-radius: 20rpx;
  box-shadow: 0 4rpx 12rpx rgba(90, 59, 47, 0.08);
}

.feature-icon {
  width: 80rpx;
  height: 80rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 40rpx;
  margin-bottom: 10rpx;
}

.bg-green-100 {
  background-color: #ecfdf5;
  color: #10b981;
}

.text-green-600 {
  color: #059669;
}

.bg-orange-100 {
  background-color: #fff7ed;
  color: #f57c00;
}

.text-orange-600 {
  color: #ea580c;
}

.bg-blue-100 {
  background-color: #f0f9ff;
  color: #0ea5e9;
}

.text-blue-600 {
  color: #0284c7;
}

.bg-purple-100 {
  background-color: #f5f3ff;
  color: #a855f7;
}

.text-purple-600 {
  color: #9333ea;
}

.feature-title {
  font-size: 24rpx;
  color: #333;
  text-align: center;
}

/* 最新问答 */
.section {
  margin: 20rpx 30rpx;
  background-color: #ffffff;
  border-radius: 20rpx;
  box-shadow: 0 4rpx 12rpx rgba(90, 59, 47, 0.08);
  padding: 20rpx;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20rpx;
}

.section-title {
  font-size: 32rpx;
  color: #5A3B2F;
  font-weight: bold;
}

.section-more {
  font-size: 24rpx;
  color: #4A6B3F;
}

.qa-list {
  margin-bottom: 20rpx;
}

.qa-card {
  background-color: #f9f9f9;
  border-radius: 16rpx;
  padding: 20rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 2rpx 8rpx rgba(0,0,0,0.05);
}

.qa-question {
  display: flex;
  align-items: flex-start;
  margin-bottom: 10rpx;
}

.qa-icon {
  font-size: 28rpx;
  color: #f57c00;
  margin-right: 10rpx;
}

.qa-text {
  font-size: 28rpx;
  color: #333;
}

.qa-answer {
  display: flex;
  align-items: flex-start;
  margin-bottom: 10rpx;
}

.answer-icon {
  font-size: 28rpx;
  color: #10b981;
  margin-right: 10rpx;
}

.answerer {
  font-size: 24rpx;
  color: #777;
}

.answer-content {
  font-size: 28rpx;
  color: #333;
}

.qa-stats {
  display: flex;
  justify-content: space-between;
  font-size: 24rpx;
  color: #999;
}

.stat-item {
  display: flex;
  align-items: center;
}

.stat-item text {
  margin-right: 5rpx;
}

.ask-button {
  background-color: #DEB887;
  color: #5A3B2F;
  text-align: center;
  padding: 20rpx;
  border-radius: 16rpx;
  font-size: 28rpx;
  font-weight: bold;
  margin-top: 20rpx;
}

/* 今日推荐果农 */
.farmer-list {
  margin-bottom: 20rpx;
}

.farmer-card {
  background-color: #ffffff;
  border-radius: 20rpx;
  box-shadow: 0 4rpx 12rpx rgba(90, 59, 47, 0.08);
  margin-bottom: 20rpx;
  overflow: hidden;
}

.farmer-header {
  display: flex;
  padding: 20rpx;
  border-bottom: 2rpx solid #eee;
}

.farmer-avatar {
  width: 80rpx;
  height: 80rpx;
  border-radius: 50%;
  background-color: #DEB887;
  color: white;
  font-size: 32rpx;
  font-weight: bold;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 20rpx;
}

.farmer-info {
  flex: 1;
}

.farmer-name {
  font-size: 28rpx;
  color: #333;
  font-weight: bold;
  margin-bottom: 10rpx;
}

.farmer-level {
  font-size: 24rpx;
  background-color: #fef3c7;
  color: #f59e0b;
  padding: 4rpx 8rpx;
  border-radius: 8rpx;
  margin-left: 10rpx;
}

.farmer-location {
  font-size: 24rpx;
  color: #777;
  margin-bottom: 10rpx;
}

.farmer-story {
  font-size: 24rpx;
  color: #5A3B2F;
  font-style: italic;
  margin-bottom: 10rpx;
}

.farmer-rating {
  font-size: 24rpx;
  color: #777;
}

.farmer-product {
  display: flex;
  padding: 20rpx;
  align-items: center;
}

.product-image {
  width: 120rpx;
  height: 120rpx;
  border-radius: 12rpx;
  object-fit: cover;
  margin-right: 20rpx;
}

.product-info {
  flex: 1;
}

.product-name {
  font-size: 28rpx;
  color: #333;
  font-weight: bold;
  margin-bottom: 10rpx;
}

.product-price {
  font-size: 24rpx;
  color: #4A6B3F;
  font-weight: bold;
  margin-bottom: 5rpx;
}

.product-delivery {
  font-size: 24rpx;
  color: #777;
}

.buy-button {
  background-color: #4A6B3F;
  color: white;
  font-size: 24rpx;
  padding: 10rpx 20rpx;
  border-radius: 8rpx;
  font-weight: bold;
}

/* 底部 tabBar */
.tab-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 100rpx;
  background-color: #ffffff;
  display: flex;
  justify-content: space-around;
  align-items: center;
  border-top: 2rpx solid #eee;
  z-index: 999;
}

.tab-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 25%;
  padding: 10rpx 0;
}

.tab-icon {
  font-size: 40rpx;
  margin-bottom: 5rpx;
}

.tab-text {
  font-size: 24rpx;
  text-align: center;
}

.active {
  color: #4A6B3F !important;
}

/* 可以用 Unicode 替代一些照片当图标用 ，直接拿这图标扣到 icon里面编译不出来*/
.fa-camera::before { content: "📷"; } 
.fa-shopping-basket::before { content: "🛒"; } 
.fa-comments::before { content: "💬"; } 
.fa-seedling::before { content: "🌱"; } 
.fa-home::before { content: "🏠"; } 
.fa-user::before { content: "👤"; } 
.fa-shopping-bag::before { content: "🛍️"; }
</style>