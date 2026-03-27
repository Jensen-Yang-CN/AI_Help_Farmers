<template>
  <view class="container">
    <!-- 顶部导航栏 -->
    <view class="navbar">
      <view class="nav-back" @click="goBack">←</view>
      <view class="nav-title">乡亲问答</view>
      <view class="nav-add" @click="goToAsk">+ 发帖</view>
    </view>

    <!-- 搜索框 -->
    <view class="search-box">
      <text class="search-icon">🔍</text>
      <input
        class="search-input"
        v-model="searchQuery"
        placeholder="搜问题、水果或果农"
        @confirm="onSearch"
      />
    </view>

    <!-- 分类标签 -->
    <scroll-view scroll-x class="category-scroll">
      <view class="category-list">
        <view
          v-for="cat in categories"
          :key="cat.id"
          class="category-item"
          :class="{ active: cat.id === activeCategory }"
          @click="switchCategory(cat.id)"
        >
          {{ cat.name }}
        </view>
      </view>
    </scroll-view>

    <!-- 问题列表 -->
    <view class="qa-list">
      <view
        v-for="qa in questionList"
        :key="qa.id"
        class="qa-card"
        @click="goToDetail(qa.id)"
      >
        <!-- 提问者信息 -->
        <view class="asker-info">
          <image :src="qa.asker.avatar" class="asker-avatar"></image>
          <view class="asker-details">
            <text class="asker-name">{{ qa.asker.name }}</text>
            <text class="asker-type">{{ qa.asker.type === 'farmer' ? '果农' : '学生' }}</text>
            <text class="ask-time">{{ qa.time }}</text>
          </view>
        </view>

        <!-- 问题内容 -->
        <view class="question-content">
          <text class="question-text">{{ qa.question }}</text>
          <image
            v-if="qa.image"
            :src="qa.image"
            class="question-image"
            mode="aspectFit"
          ></image>
        </view>

        <!-- 解答摘要 -->
        <view v-if="qa.answers.length > 0" class="answer-summary">
          <text class="summary-text">已被 {{ qa.answers.length }} 人解答</text>
          <view class="latest-answer">
            <text class="answerer"> {{ qa.answers[0].name }}:</text>
            <text class="answer-content"> {{ qa.answers[0].content }}</text>
          </view>
        </view>
        <view v-else class="answer-summary waiting">
          <text class="waiting-text">等待解答...</text>
        </view>

        <!-- 互动数据 -->
        <view class="interaction-stats">
          <text class="stat-item">
            <text class="icon">👍</text> {{ qa.likes }}
          </text>
          <text class="stat-item">
            <text class="icon">💬</text> {{ qa.comments }}
          </text>
        </view>
      </view>
    </view>

    <!-- 空状态 -->
    <view v-if="questionList.length === 0" class="empty-state">
      <text class="empty-text">暂无相关问题</text>
      <text class="empty-desc">快去发布第一个帖子吧！</text>
    </view>

    <!-- 底部占位 -->
    <view class="footer-spacer"></view>
  </view>
</template>

<script>
export default {
  data() {
    return {
      searchQuery: '',
      activeCategory: 1, // 默认：全部
      categories: [
        { id: 1, name: '全部' },
        { id: 2, name: '种植技巧' },
        { id: 3, name: '食用方法' },
        { id: 4, name: '品质鉴别' },
        { id: 5, name: '果农故事' }
      ],
      questionList: [
        // 示例数据（后续从后端 API 获取）
        {
          id: 1,
          asker: {
            name: '王大爷',
            avatar: 'https://randomuser.me/api/portraits/men/65.jpg',
            type: 'farmer'
          },
          question: '这个脐橙表面有小斑点，是病虫害吗？',
          image: 'https://example.com/orange_spots.jpg',
          time: '2小时前',
          likes: 12,
          comments: 5,
          answers: [
            { name: '张同学', content: '这是日灼斑，不影响食用，甜度反而更高！' },
            { name: '李专家', content: '建议用遮阳网，避免强光直射。' }
          ]
        },
        {
          id: 2,
          asker: {
            name: '李雨桐',
            avatar: 'https://randomuser.me/api/portraits/men/52.jpg',
            type: 'student'
          },
          question: '猕猴桃怎么保存能放更久？',
          image: null,
          time: '5小时前',
          likes: 8,
          comments: 3,
          answers: [
            { name: '徐果农', content: '常温下可放一周，冰箱冷藏可达一个月，但口感会变差。' }
          ]
        },
        {          id: 3,
          asker: {
            name: '张阿姨',
            avatar: 'https://randomuser.me/api/portraits/women/44.jpg',
            type: 'farmer'
          },
          question: '今年柿子收成好，但怎么卖出去？',
          image: 'https://example.com/persimmons.jpg',
          time: '昨天',
          likes: 5,
          comments: 12,
          answers: []
        }
      ]
    };
  },
  onLoad() {
    this.loadQuestions();
  },
  methods: {
    goBack() {
      uni.navigateBack();
    },

    goToAsk() {
      uni.navigateTo({ url: '/pages/Ask/Ask' });
    },

    goToDetail(qaId) {
      uni.navigateTo({ url: `/pages/QuestionDetail/QuestionDetail?id=${qaId}` });
    },

    onSearch() {
      console.log('搜索:', this.searchQuery);
      // TODO: 调用后端搜索接口
    },

    switchCategory(catId) {
      this.activeCategory = catId;
      this.loadQuestions(catId); // 传分类ID
    },

    loadQuestions(categoryId = null) {
      // TODO: 调用后端 API 获取问题列表
      // 示例伪代码
      const params = {
        category: categoryId,
        keywords: this.searchQuery
      };
      uni.request({
        url: 'http://192.168.31.213:3000/api/questions',
        method: 'GET',
        data: params,
        success: (res) => {
          if (res.data?.success) {
            this.questionList = res.data.questions;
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
  padding-top: 176rpx; /* 导航栏 + 搜索框 + 分类栏高度 */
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

.nav-add {
  font-size: 36rpx;
  color: #4A6B3F;
  font-weight: bold;
}

/* 搜索框 */
.search-box {
  position: fixed;
  top: 88rpx;
  left: 0;
  width: 100%;
  height: 88rpx;
  background-color: #f9f5f0;
  display: flex;
  align-items: center;
  padding: 0 30rpx;
  box-sizing: border-box;
  z-index: 998;
}

.search-icon {
  font-size: 32rpx;
  color: #999;
  margin-right: 16rpx;
}

.search-input {
  flex: 1;
  height: 60rpx;
  background-color: #e0d8c8;
  border-radius: 30rpx;
  padding: 0 24rpx;
  font-size: 28rpx;
  color: #333;
}

/* 分类标签 */
.category-scroll {
  position: fixed;
  top: 176rpx;
  left: 0;
  width: 100%;
  height: 80rpx;
  background-color: #f9f5f0;
  white-space: nowrap;
  padding: 0 20rpx;
  box-sizing: border-box;
  z-index: 997;
}

.category-list {
  display: inline-flex;
  align-items: center;
  gap: 30rpx;
}

.category-item {
  padding: 12rpx 24rpx;
  border-radius: 20rpx;
  font-size: 28rpx;
  color: #777;
  background-color: #e0d8c8;
}

.category-item.active {
  color: #DEB887;
  background-color: #5A3B2F;
}

/* 问题列表 */
.qa-list {
  padding: 0 30rpx;
  margin-top: 80rpx; /* 与固定定位的分类栏错开 */
}

.qa-card {
  background-color: #ffffff;
  border-radius: 20rpx;
  padding: 30rpx;
  margin-bottom: 30rpx;
  box-shadow: 0 4rpx 12rpx rgba(90, 59, 47, 0.08);
}

.asker-info {
  display: flex;
  align-items: center;
  margin-bottom: 20rpx;
}

.asker-avatar {
  width: 60rpx;
  height: 60rpx;
  border-radius: 50%;
  margin-right: 20rpx;
  object-fit: cover;
}

.asker-details {
  flex: 1;
}

.asker-name {
  font-size: 28rpx;
  color: #5A3B2F;
  font-weight: bold;
  display: block;
}

.asker-type {
  font-size: 24rpx;
  color: #4A6B3F;
  background-color: #ecfdf5;
  padding: 4rpx 8rpx;
  border-radius: 8rpx;
  margin-right: 12rpx;
}

.ask-time {
  font-size: 24rpx;
  color: #999;
}

.question-content {
  margin-bottom: 20rpx;
}

.question-text {
  font-size: 30rpx;
  color: #333;
  line-height: 1.5;
  display: block;
  margin-bottom: 16rpx;
}

.question-image {
  width: 100%;
  height: 200rpx;
  border-radius: 12rpx;
  object-fit: cover;
}

.answer-summary {
  padding: 20rpx;
  background-color: #f0f9ff;
  border-radius: 16rpx;
  margin-bottom: 20rpx;
}

.waiting {
  background-color: #fefce8;
}

.summary-text {
  font-size: 26rpx;
  color: #0ea5e9;
  margin-bottom: 8rpx;
  display: block;
}

.latest-answer {
  font-size: 26rpx;
  color: #333;
  line-height: 1.4;
}

.answerer {
  color: #4A6B3F;
  font-weight: bold;
}

.answer-content {
  color: #555;
}

.waiting-text {
  color: #f59e0b;
}

.interaction-stats {
  display: flex;
  justify-content: flex-end;
  gap: 30rpx;
}

.stat-item {
  font-size: 24rpx;
  color: #777;
  display: flex;
  align-items: center;
}

.icon {
  margin-right: 8rpx;
}

/* 空状态 */
.empty-state {
  text-align: center;
  margin-top: 200rpx;
}

.empty-text {
  font-size: 32rpx;
  color: #5A3B2F;
  display: block;
  margin-bottom: 16rpx;
}

.empty-desc {
  font-size: 28rpx;
  color: #999;
}

/* 底部占位（防止被 tabBar 遮挡） */
.footer-spacer {
  height: 120rpx;
}
</style>