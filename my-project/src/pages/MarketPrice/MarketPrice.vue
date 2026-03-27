<template>
  <view class="container">
    <!-- 顶部导航栏 -->
    <view class="navbar">
      <view class="nav-back" @click="goBack">←</view>
      <view class="nav-title">市场价格</view>
      <view class="nav-placeholder"></view>
    </view>

    <!-- 搜索区域 -->
    <view class="search-section">
      <view class="search-box">
        <input
          class="search-input"
          v-model.trim="keyword"
          placeholder="输入果蔬名称，或输入：热度"
          placeholder-class="placeholder"
          @confirm="onSearch"
          @input="onType"
        />
        <button class="btn-search" @click="onSearch" :disabled="loading">查询</button>
        <button class="btn-refresh" @click="refreshData" :disabled="loading || !keyword">刷新</button>
      </view>
      <view class="quick-actions">
        <button class="btn-secondary" @click="showTrending">热度榜</button>
        <button class="btn-secondary" @click="searchExamples('秭归脐橙')">秭归脐橙</button>
        <button class="btn-secondary" @click="searchExamples('阳光玫瑰葡萄')">阳光玫瑰</button>
      </view>

      <!-- 搜索联想 -->
      <view v-if="suggestionsVisible && suggestions.length" class="suggestions">
        <view v-for="(s, idx) in suggestions" :key="idx" class="suggestion-item" @click="applySuggestion(s)">
          {{ s }}
        </view>
      </view>
    </view>

    <!-- 加载与错误 -->
    <view v-if="loading" class="loading">查询中，请稍候…</view>
    <view v-if="error" class="error">{{ error }}</view>

    <!-- 搜索结果：汇总卡片 -->
    <view v-if="mode==='search' && result" class="card">
      <view class="card-header">
        <text class="title-text">{{ result.productName }}</text>
        <view class="tag">{{ result.category || '果蔬' }}</view>
      </view>
      <view class="meta-row">
        <text class="meta">产地：{{ result.origin || '—' }}</text>
        <text class="meta">单位：{{ result.unit || '斤' }}</text>
      </view>
      <view class="price-grid">
        <view class="price-item">
          <text class="label">最高价</text>
          <text class="price-high">¥{{ formatPrice(result.priceHigh) }}/{{ result.unit || '斤' }}</text>
        </view>
        <view class="price-item">
          <text class="label">最低价</text>
          <text class="price-low">¥{{ formatPrice(result.priceLow) }}/{{ result.unit || '斤' }}</text>
        </view>
        <view class="price-item">
          <text class="label">平均价</text>
          <text class="price-avg">¥{{ formatPrice(result.priceAvg) }}/{{ result.unit || '斤' }}</text>
        </view>
      </view>
      <view class="stats-row">
        <view class="stat-chip">热度：<text class="heat">{{ result.heatScore || 0 }}</text></view>
        <view class="stat-chip">月销量：<text class="sales">{{ formatNumber(result.salesVolume || 0) }}</text></view>
        <view class="stat-chip time">更新时间：{{ formatTime(result.lastUpdated) }}</view>
      </view>

      <view class="divider"></view>

      <view class="section-title">平台对比</view>
      <view class="platform-list">
        <view class="platform-item" v-for="(p, i) in result.platforms" :key="i">
          <view class="left">
            <view class="platform-name">{{ p.platform }}</view>
            <view class="platform-sub">热度 {{ p.heatScore || 0 }}｜销量 {{ formatNumber(p.sales || 0) }}</view>
          </view>
          <view class="right">
            <text class="platform-price">¥{{ formatPrice(p.price) }}</text>
            <text class="platform-range">(¥{{ formatPrice(p.priceLow) }} ~ ¥{{ formatPrice(p.priceHigh) }})</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 热度榜单 -->
    <view v-if="mode==='trending'" class="card">
      <view class="section-title">近一个月最畅销果蔬</view>
      <view v-if="trending.length" class="trending-list">
        <view class="trending-item" v-for="item in trending" :key="item.rank">
          <view class="rank">{{ item.rank }}</view>
          <view class="content">
            <view class="name">{{ item.name }}</view>
            <view class="sub">本月销量 {{ formatNumber(item.salesThisMonth || 0) }}｜增长 {{ item.growthRate }}% {{ item.trendIcon }}</view>
          </view>
          <button class="btn-mini" @click="searchExamples(item.name)">查看</button>
        </view>
      </view>
      <view v-else class="empty">暂无热度数据</view>
    </view>

    <!-- 空态 -->
    <view v-if="mode==='search' && !result && !loading && !error" class="empty">请输入关键词进行查询</view>
  </view>
</template>

<script>
export default {
  data() {
    return {
      baseURL: 'http://192.168.31.213:3000',
      keyword: '',
      loading: false,
      error: '',
      mode: 'search', // search | trending
      result: null,
      trending: [],
      // 搜索建议
      suggestions: [],
      suggestionsVisible: false,
      suggestTimer: null
    };
  },
  methods: {
    goBack() { uni.navigateBack(); },
    formatPrice(v) {
      const n = Number(v);
      if (isNaN(n)) return '-';
      return n.toFixed(2);
    },
    formatNumber(n) {
      if (n >= 10000) return (n / 10000).toFixed(1) + '万';
      return n;
    },
    formatTime(iso) {
      if (!iso) return '';
      try {
        const d = new Date(iso);
        const mm = String(d.getMonth()+1).padStart(2, '0');
        const dd = String(d.getDate()).padStart(2, '0');
        const hh = String(d.getHours()).padStart(2, '0');
        const mi = String(d.getMinutes()).padStart(2, '0');
        return `${d.getFullYear()}-${mm}-${dd} ${hh}:${mi}`;
      } catch(e) { return ''; }
    },

    onType() {
      this.error = '';
      if (this.suggestTimer) clearTimeout(this.suggestTimer);
      if (!this.keyword) {
        this.suggestions = [];
        this.suggestionsVisible = false;
        return;
      }
      // “热度”不做联想
      if (this.keyword === '热度') { this.suggestionsVisible = false; return; }
      this.suggestTimer = setTimeout(() => {
        uni.request({
          url: `${this.baseURL}/api/market/suggestions`,
          method: 'GET',
          data: { q: this.keyword },
          success: (res) => {
            if (res.data?.success) {
              this.suggestions = res.data.data || [];
              this.suggestionsVisible = this.suggestions.length > 0;
            }
          },
          fail: () => { this.suggestionsVisible = false; }
        });
      }, 250);
    },
    applySuggestion(text) {
      this.keyword = text;
      this.suggestionsVisible = false;
      this.onSearch();
    },

    onSearch() {
      this.suggestionsVisible = false;
      const kw = (this.keyword || '').trim();
      if (!kw) {
        this.error = '请输入关键词';
        return;
      }
      if (kw === '热度') {
        this.showTrending();
        return;
      }
      this.mode = 'search';
      this.loading = true; this.error = ''; this.result = null;
      uni.request({
        url: `${this.baseURL}/api/market/search`,
        method: 'GET',
        data: { keyword: kw },
        success: (res) => {
          if (res.data?.success && res.data.data) {
            this.result = res.data.data;
          } else {
            this.result = null;
            this.error = res.data?.message || '未找到该产品';
          }
        },
        fail: () => { this.error = '网络错误，请稍后重试'; },
        complete: () => { this.loading = false; }
      });
    },

    showTrending() {
      this.mode = 'trending';
      this.loading = true; this.error=''; this.trending = [];
      uni.request({
        url: `${this.baseURL}/api/market/trending`,
        method: 'GET',
        success: (res) => {
          if (res.data?.success) {
            this.trending = res.data.data || [];
          } else {
            this.error = '暂时无法获取热度数据';
          }
        },
        fail: () => { this.error = '网络错误，请稍后重试'; },
        complete: () => { this.loading = false; }
      });
    },

    searchExamples(name) {
      this.keyword = name;
      this.onSearch();
    },

    refreshData() {
      const kw = (this.keyword || '').trim();
      if (!kw) {
        this.error = '请输入关键词';
        return;
      }
      this.loading = true; this.error = '';
      uni.request({
        url: `${this.baseURL}/api/market/refresh`,
        method: 'POST',
        data: { keyword: kw },
        success: (res) => {
          if (res.data?.success && res.data.data) {
            // 刷新成功后，直接展示最新汇总
            this.mode = 'search';
            this.result = res.data.data;
            uni.showToast({ title: '已刷新', icon: 'success' });
          } else {
            this.error = res.data?.error || '刷新失败，请稍后重试';
          }
        },
        fail: () => { this.error = '网络错误，请稍后重试'; },
        complete: () => { this.loading = false; }
      });
    }
  }
};
</script>

<style scoped>
.container {
  width: 100%;
  min-height: 100vh;
  background-color: #f9f5f0; /* 背景米色 */
  padding-top: 88rpx;
  box-sizing: border-box;
}
.navbar {
  position: fixed; top: 0; left: 0; right: 0;
  height: 88rpx; background: #DEB887; /* 亚麻色 */
  display: flex; align-items: center; justify-content: space-between;
  padding: 0 30rpx; box-sizing: border-box; z-index: 10;
}
.nav-title { font-family: 'JiangXiZhuoKai','KaiTi',serif; font-size: 36rpx; color: #5A3B2F; }
.nav-back { font-size: 36rpx; color: #5A3B2F; }
.nav-placeholder { width: 32rpx; }

.search-section { padding: 24rpx 30rpx 8rpx; }
.search-box { background: #fff; border: 2rpx solid #e0d8c8; border-radius: 16rpx; display: flex; align-items: center; padding: 10rpx; }
.search-input { flex: 1; padding: 12rpx; font-size: 28rpx; color: #333; }
.placeholder { color: #999; }
.btn-search { margin-left: 12rpx; background: #4A6B3F; color: #fff; border-radius: 12rpx; font-size: 26rpx; padding: 10rpx 20rpx; }
.quick-actions { margin-top: 12rpx; display: flex; gap: 12rpx; flex-wrap: wrap; }
.btn-secondary { background: #DEB887; color: #5A3B2F; border-radius: 12rpx; font-size: 24rpx; padding: 8rpx 16rpx; }

.suggestions { background: #fff; border: 2rpx solid #e0d8c8; border-top: none; border-radius: 0 0 12rpx 12rpx; margin: 0 0 8rpx; overflow: hidden; }
.suggestion-item { padding: 16rpx 20rpx; font-size: 28rpx; color: #333; border-top: 2rpx solid #f0ebe2; }
.suggestion-item:active { background: #f9f5f0; }

.loading { text-align: center; color: #5A3B2F; margin: 30rpx 0; }
.error { text-align: center; color: #ef4444; margin: 30rpx 0; }
.empty { text-align: center; color: #5A3B2F; margin: 40rpx 0; }

.card { background: #fff; margin: 16rpx 30rpx; padding: 24rpx; border-radius: 20rpx; box-shadow: 0 4rpx 12rpx rgba(90,59,47,0.08); }
.card-header { display: flex; align-items: center; gap: 12rpx; margin-bottom: 8rpx; }
.title-text { font-family: 'JiangXiZhuoKai','KaiTi',serif; font-size: 34rpx; color: #5A3B2F; }
.tag { background: #ecfdf5; color: #059669; font-size: 22rpx; padding: 4rpx 10rpx; border-radius: 8rpx; }
.meta-row { display:flex; justify-content: space-between; color: #777; font-size: 24rpx; margin-bottom: 10rpx; }

.price-grid { display: grid; grid-template-columns: repeat(3,1fr); gap: 12rpx; margin: 10rpx 0 6rpx; }
.price-item { background: #f9f5f0; border: 2rpx solid #e0d8c8; border-radius: 12rpx; padding: 14rpx; display: flex; flex-direction: column; align-items: center; }
.label { color: #5A3B2F; font-size: 24rpx; margin-bottom: 6rpx; }
.price-high { color: #ef4444; font-weight: 700; font-size: 30rpx; }
.price-low { color: #059669; font-weight: 700; font-size: 30rpx; }
.price-avg { color: #4A6B3F; font-weight: 700; font-size: 30rpx; }

.stats-row { display:flex; flex-wrap: wrap; gap: 10rpx; margin-top: 10rpx; }
.stat-chip { background: #f9f5f0; border: 2rpx solid #e0d8c8; border-radius: 999rpx; padding: 8rpx 14rpx; font-size: 22rpx; color: #5A3B2F; }
.stat-chip .heat { color: #f59e0b; font-weight: 600; }
.stat-chip .sales { color: #4A6B3F; font-weight: 600; }
.stat-chip.time { color: #777; }

.divider { height: 2rpx; background: #e0d8c8; margin: 18rpx 0; }
.section-title { font-size: 28rpx; color: #5A3B2F; margin-bottom: 10rpx; }

.platform-list { display: flex; flex-direction: column; gap: 10rpx; }
.platform-item { display:flex; align-items: center; justify-content: space-between; padding: 12rpx; background: #fff; border: 2rpx solid #e0d8c8; border-radius: 12rpx; }
.platform-name { font-size: 28rpx; color: #333; }
.platform-sub { font-size: 22rpx; color: #777; }
.platform-price { color: #4A6B3F; font-weight: 700; font-size: 30rpx; }
.platform-range { color: #777; font-size: 22rpx; margin-left: 8rpx; }

.trending-list { display: flex; flex-direction: column; gap: 10rpx; }
.trending-item { display:flex; align-items: center; gap: 12rpx; padding: 12rpx; border: 2rpx solid #e0d8c8; border-radius: 12rpx; }
.rank { width: 46rpx; height: 46rpx; border-radius: 50%; background: #DEB887; color: #5A3B2F; font-weight: 700; display:flex; align-items:center; justify-content:center; }
.content { flex: 1; }
.name { font-size: 28rpx; color: #333; }
.sub { font-size: 22rpx; color: #777; }
.btn-mini { background: #DEB887; color: #5A3B2F; border-radius: 999rpx; padding: 6rpx 14rpx; font-size: 22rpx; }
</style>

