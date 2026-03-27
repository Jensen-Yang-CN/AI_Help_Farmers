<script>
	export default {
		onLaunch: function() {
			console.log('App Launch')
		},
		onShow: function() {
			console.log('App Show')
		},
		onHide: function() {
			console.log('App Hide')
		}
	}
</script>

<style>
/* App.vue 或页面样式中 */
.title-line {
  font-family: 
    'PingFang SC',           /* iOS 最优雅 */
    'Hiragino Sans GB',      /* iOS 备选 */
    'STSong',               /* 中文宋体 */
    'STKaiti',              /* 中文楷体 */
    'Microsoft YaHei',      /* Windows/Android */
    'Noto Sans CJK SC',     /* Android 优化 */
    sans-serif;             /* 兜底 */
  font-size: 72rpx;
  color: #5A3B2F;
  display: block;
  line-height: 1.3;
}

/* 正文内容 */
.content-text {
  font-family: 
    'PingFang SC',           /* iOS 最优雅 */
    'Hiragino Sans GB',      /* iOS 备选 */
    'Microsoft YaHei',      /* Windows/Android */
    'Noto Sans CJK SC',     /* Android 优化 */
    'STSong',               /* 中文衬线 */
    serif;                  /* 兜底 */
  font-size: 28rpx;
  color: #333;
}
</style>
