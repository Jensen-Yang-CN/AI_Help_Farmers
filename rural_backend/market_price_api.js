/**
 * 市场价格查询 API
 * 这个文件包含所有与市场价格相关的接口
 * 在 server.js 中引入并使用
 */

// ============================================
// 1. 搜索农产品接口
// ============================================
/**
 * GET /api/market/search?keyword=秭归脐橙
 * 功能：搜索农产品，返回该产品的价格统计信息
 */
function searchMarketPrice(db) {
  return (req, res) => {
    const { keyword } = req.query;

    if (!keyword || keyword.trim() === '') {
      return res.status(400).json({ 
        success: false, 
        error: '请输入搜索关键词' 
      });
    }

    // 查询该产品在所有平台的价格数据
    const sql = `
      SELECT 
        product_name,
        category,
        origin,
        unit,
        price_high,
        price_low,
        price_avg,
        sales_volume,
        heat_score,
        source
      FROM market_prices
      WHERE product_name LIKE ?
      ORDER BY heat_score DESC, sales_volume DESC
    `;

    db.query(sql, [`%${keyword}%`], (err, results) => {
      if (err) {
        console.error('❌ 搜索失败:', err);
        return res.status(500).json({ 
          success: false, 
          error: '搜索失败' 
        });
      }

      if (results.length === 0) {
        return res.json({ 
          success: true, 
          data: null,
          message: '未找到该产品' 
        });
      }

      // 聚合数据：计算所有平台的综合价格
      const firstResult = results[0];
      const platformData = results.map(row => ({
        platform: getPlatformName(row.source),
        source: row.source,
        price: row.price_avg,
        priceHigh: row.price_high,
        priceLow: row.price_low,
        sales: row.sales_volume,
        heatScore: row.heat_score
      }));

      // 计算综合数据
      const avgPrice = (results.reduce((sum, r) => sum + r.price_avg, 0) / results.length).toFixed(2);
      const maxPrice = Math.max(...results.map(r => r.price_high));
      const minPrice = Math.min(...results.map(r => r.price_low));
      const totalSales = results.reduce((sum, r) => sum + r.sales_volume, 0);
      const avgHeat = Math.round(results.reduce((sum, r) => sum + r.heat_score, 0) / results.length);

      res.json({
        success: true,
        data: {
          productName: firstResult.product_name,
          category: firstResult.category,
          origin: firstResult.origin,
          unit: firstResult.unit,
          priceHigh: parseFloat(maxPrice),
          priceLow: parseFloat(minPrice),
          priceAvg: parseFloat(avgPrice),
          salesVolume: totalSales,
          heatScore: avgHeat,
          platforms: platformData,
          lastUpdated: new Date().toISOString()
        }
      });
    });
  };
}

// ============================================
// 2. 热度排行接口
// ============================================
/**
 * GET /api/market/trending
 * 功能：获取近一个月最畅销的果蔬排行
 */
function getTrendingProducts(db) {
  return (req, res) => {
    const sql = `
      SELECT 
        product_name,
        rank_position,
        sales_this_month,
        growth_rate,
        heat_trend,
        updated_date
      FROM trending_products
      WHERE updated_date = CURDATE()
      ORDER BY rank_position ASC
      LIMIT 20
    `;

    db.query(sql, (err, results) => {
      if (err) {
        console.error('❌ 获取热度排行失败:', err);
        return res.status(500).json({ 
          success: false, 
          error: '获取热度排行失败' 
        });
      }

      if (results.length === 0) {
        // 如果没有今天的数据，返回最新的数据
        const fallbackSql = `
          SELECT 
            product_name,
            rank_position,
            sales_this_month,
            growth_rate,
            heat_trend,
            updated_date
          FROM trending_products
          ORDER BY updated_date DESC, rank_position ASC
          LIMIT 20
        `;
        
        db.query(fallbackSql, (err, fallbackResults) => {
          if (err) {
            return res.status(500).json({ 
              success: false, 
              error: '获取热度排行失败' 
            });
          }

          const data = fallbackResults.map(row => ({
            rank: row.rank_position,
            name: row.product_name,
            salesThisMonth: row.sales_this_month,
            growthRate: parseFloat(row.growth_rate),
            trend: row.heat_trend,
            trendIcon: getTrendIcon(row.heat_trend)
          }));

          res.json({
            success: true,
            data: data,
            message: '返回最新的热度排行数据'
          });
        });
      } else {
        const data = results.map(row => ({
          rank: row.rank_position,
          name: row.product_name,
          salesThisMonth: row.sales_this_month,
          growthRate: parseFloat(row.growth_rate),
          trend: row.heat_trend,
          trendIcon: getTrendIcon(row.heat_trend)
        }));

        res.json({
          success: true,
          data: data,
          updatedDate: results[0].updated_date
        });
      }
    });
  };
}

// ============================================
// 3. 产品详情接口
// ============================================
/**
 * GET /api/market/details?product=秭归脐橙
 * 功能：获取某个产品的详细信息（包括价格历史）
 */
function getProductDetails(db) {
  return (req, res) => {
    const { product } = req.query;

    if (!product || product.trim() === '') {
      return res.status(400).json({ 
        success: false, 
        error: '请指定产品名称' 
      });
    }

    // 查询产品的基本信息
    const basicSql = `
      SELECT 
        product_name,
        category,
        origin,
        unit,
        price_high,
        price_low,
        price_avg,
        sales_volume,
        heat_score,
        source
      FROM market_prices
      WHERE product_name = ?
      ORDER BY heat_score DESC
    `;

    db.query(basicSql, [product], (err, basicResults) => {
      if (err) {
        console.error('❌ 查询产品详情失败:', err);
        return res.status(500).json({ 
          success: false, 
          error: '查询失败' 
        });
      }

      if (basicResults.length === 0) {
        return res.json({ 
          success: true, 
          data: null,
          message: '未找到该产品' 
        });
      }

      // 查询价格历史（近30天）
      const historySql = `
        SELECT 
          price,
          source,
          recorded_date
        FROM price_history
        WHERE product_name = ?
        AND recorded_date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
        ORDER BY recorded_date ASC
      `;

      db.query(historySql, [product], (err, historyResults) => {
        if (err) {
          console.error('❌ 查询价格历史失败:', err);
          historyResults = [];
        }

        const firstResult = basicResults[0];
        const platformData = basicResults.map(row => ({
          platform: getPlatformName(row.source),
          source: row.source,
          price: row.price_avg,
          priceHigh: row.price_high,
          priceLow: row.price_low,
          sales: row.sales_volume,
          heatScore: row.heat_score
        }));

        // 整理价格历史数据
        const priceHistory = historyResults.map(row => ({
          date: row.recorded_date,
          price: parseFloat(row.price),
          source: row.source
        }));

        res.json({
          success: true,
          data: {
            productName: firstResult.product_name,
            category: firstResult.category,
            origin: firstResult.origin,
            unit: firstResult.unit,
            priceHigh: parseFloat(firstResult.price_high),
            priceLow: parseFloat(firstResult.price_low),
            priceAvg: parseFloat(firstResult.price_avg),
            salesVolume: firstResult.sales_volume,
            heatScore: firstResult.heat_score,
            platforms: platformData,
            priceHistory: priceHistory,
            lastUpdated: new Date().toISOString()
          }
        });
      });
    });
  };
}

// ============================================
// 4. 价格历史接口（用于图表展示）
// ============================================
/**
 * GET /api/market/price-history?product=秭归脐橙&days=30
 * 功能：获取某个产品的价格历史数据
 */
function getPriceHistory(db) {
  return (req, res) => {
    const { product, days = 30 } = req.query;

    if (!product || product.trim() === '') {
      return res.status(400).json({ 
        success: false, 
        error: '请指定产品名称' 
      });
    }

    const dayNum = Math.min(Math.max(parseInt(days) || 30, 7), 365); // 限制在7-365天

    const sql = `
      SELECT 
        price,
        source,
        recorded_date
      FROM price_history
      WHERE product_name = ?
      AND recorded_date >= DATE_SUB(CURDATE(), INTERVAL ? DAY)
      ORDER BY recorded_date ASC, source ASC
    `;

    db.query(sql, [product, dayNum], (err, results) => {
      if (err) {
        console.error('❌ 查询价格历史失败:', err);
        return res.status(500).json({ 
          success: false, 
          error: '查询失败' 
        });
      }

      if (results.length === 0) {
        return res.json({ 
          success: true, 
          data: [],
          message: '暂无价格历史数据' 
        });
      }

      // 按平台分组
      const groupedBySource = {};
      results.forEach(row => {
        if (!groupedBySource[row.source]) {
          groupedBySource[row.source] = [];
        }
        groupedBySource[row.source].push({
          date: row.recorded_date,
          price: parseFloat(row.price)
        });
      });

      const data = Object.entries(groupedBySource).map(([source, prices]) => ({
        source: getPlatformName(source),
        data: prices
      }));

      res.json({
        success: true,
        data: data,
        productName: product,
        days: dayNum
      });
    });
  };
}

// ============================================
// 5. 搜索建议接口（自动完成）
// ============================================
/**
 * GET /api/market/suggestions?q=秭
 * 功能：获取搜索建议（自动完成）
 */
function getSearchSuggestions(db) {
  return (req, res) => {
    const { q } = req.query;

    if (!q || q.trim() === '') {
      return res.json({ 
        success: true, 
        data: [] 
      });
    }

    const sql = `
      SELECT DISTINCT product_name
      FROM market_prices
      WHERE product_name LIKE ?
      LIMIT 10
    `;

    db.query(sql, [`%${q}%`], (err, results) => {
      if (err) {
        console.error('❌ 获取搜索建议失败:', err);
        return res.status(500).json({ 
          success: false, 
          error: '获取建议失败' 
        });
      }

      const suggestions = results.map(row => row.product_name);

      res.json({
        success: true,
        data: suggestions
      });
    });
  };
}

// ============================================
// 辅助函数
// ============================================

/**
 * 获取平台名称
 */
function getPlatformName(source) {
  const platformMap = {
    'jd': '京东',
    'pdd': '拼多多',
    'tmall': '天猫',
    'douyin': '抖音',
    'kuaishou': '快手'
  };
  return platformMap[source] || source;
}

/**
 * 获取趋势图标
 */
function getTrendIcon(trend) {
  const trendMap = {
    'up': '📈',
    'down': '📉',
    'stable': '➡️'
  };
  return trendMap[trend] || '➡️';
}

// ============================================
// 导出所有接口
// ============================================
module.exports = {
  searchMarketPrice,
  getTrendingProducts,
  getProductDetails,
  getPriceHistory,
  getSearchSuggestions
};

