/**
 * 这个文件展示了如何修改 server.js
 * 
 * 步骤：
 * 1. 在 server.js 的顶部（其他 require 之后）添加这一行：
 *    const marketPriceAPI = require('./market_price_api');
 * 
 * 2. 在 app.listen(PORT, ...) 之前添加下面的代码
 */

// ============================================
// 市场价格查询接口
// ============================================

// 1. 搜索农产品接口
// 请求示例：GET http://192.168.31.213:3000/api/market/search?keyword=秭归脐橙
app.get('/api/market/search', marketPriceAPI.searchMarketPrice(db));

// 2. 热度排行接口
// 请求示例：GET http://192.168.31.213:3000/api/market/trending
app.get('/api/market/trending', marketPriceAPI.getTrendingProducts(db));

// 3. 产品详情接口
// 请求示例：GET http://192.168.31.213:3000/api/market/details?product=秭归脐橙
app.get('/api/market/details', marketPriceAPI.getProductDetails(db));

// 4. 价格历史接口
// 请求示例：GET http://192.168.31.213:3000/api/market/price-history?product=秭归脐橙&days=30
app.get('/api/market/price-history', marketPriceAPI.getPriceHistory(db));

// 5. 搜索建议接口
// 请求示例：GET http://192.168.31.213:3000/api/market/suggestions?q=秭
app.get('/api/market/suggestions', marketPriceAPI.getSearchSuggestions(db));

console.log('✅ 市场价格查询接口已注册');

// ============================================
// 然后是原有的 app.listen(...) 代码
// ============================================

