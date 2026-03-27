/**
 * 市场价格数据采集与归一化模块
 * 
 * 说明：
 * - 统一从多个平台（京东/拼多多/天猫等）采集数据，归一化后写入数据库
 * - 支持两种来源：官方/第三方 API（推荐） 与 轻量抓取（仅示例，不建议生产）
 * - 为了便于先跑通流程，默认使用“模拟/占位”返回。你提供 API Key 后即可接入真实数据。
 */

const axios = require('axios');

// 映射：平台标识 → 中文名
const PLATFORM_NAME = { jd: '京东', pdd: '拼多多', tmall: '天猫' };

// 工具：计算价格区间和均价
function summarizePrices(prices = []) {
  const nums = prices.map(Number).filter(n => !isNaN(n) && n > 0);
  if (!nums.length) return { high: null, low: null, avg: null };
  const high = Math.max(...nums);
  const low = Math.min(...nums);
  const avg = +(nums.reduce((a, b) => a + b, 0) / nums.length).toFixed(2);
  return { high, low, avg };
}

// 规范化条目
function normalizeEntry({ productName, category = '水果', origin = null, unit = '斤', prices = [], sales = 0, heat = 0, source }) {
  const { high, low, avg } = summarizePrices(prices);
  return {
    product_name: productName,
    category,
    origin,
    unit,
    price_high: high,
    price_low: low,
    price_avg: avg,
    sales_volume: sales,
    heat_score: heat,
    source
  };
}

// ========== Provider 示例（占位实现）===========
// 你可以：
// 1) 替换为官方 API 调用（建议）
// 2) 替换为第三方数据服务（聚合数据/天行数据等）
// 3) 或者接入你已有的内部数据源

async function providerJD(keyword) {
  // 示例：如果设置 JD_API_URL / JD_API_KEY 则调用真实 API
  const api = process.env.JD_API_URL;
  const key = process.env.JD_API_KEY;
  if (api && key) {
    try {
      const { data } = await axios.get(api, { params: { key, keyword } });
      // TODO: 根据真实返回解析
      // 这里假设 data.items: [{ price, sales, origin }]
      const prices = (data.items || []).map(i => i.price);
      const sales = (data.items || []).reduce((s, i) => s + (i.sales || 0), 0);
      const origin = (data.items || [])[0]?.origin || null;
      return normalizeEntry({ productName: keyword, origin, prices, sales, heat: 80, source: 'jd' });
    } catch (e) {
      console.warn('JD API 调用失败，使用占位数据:', e.message);
    }
  }
  // 占位：无 API Key 时返回示例数据
  return normalizeEntry({ productName: keyword, origin: '示例产地', prices: [6.8, 6.2, 6.5], sales: 5000, heat: 82, source: 'jd' });
}

async function providerPDD(keyword) {
  const api = process.env.PDD_API_URL;
  const key = process.env.PDD_API_KEY;
  if (api && key) {
    try {
      const { data } = await axios.get(api, { params: { key, keyword } });
      const prices = (data.items || []).map(i => i.price);
      const sales = (data.items || []).reduce((s, i) => s + (i.sales || 0), 0);
      const origin = (data.items || [])[0]?.origin || null;
      return normalizeEntry({ productName: keyword, origin, prices, sales, heat: 88, source: 'pdd' });
    } catch (e) {
      console.warn('PDD API 调用失败，使用占位数据:', e.message);
    }
  }
  return normalizeEntry({ productName: keyword, origin: '示例产地', prices: [5.9, 5.6, 6.1], sales: 7000, heat: 90, source: 'pdd' });
}

async function providerTmall(keyword) {
  const api = process.env.TMALL_API_URL;
  const key = process.env.TMALL_API_KEY;
  if (api && key) {
    try {
      const { data } = await axios.get(api, { params: { key, keyword } });
      const prices = (data.items || []).map(i => i.price);
      const sales = (data.items || []).reduce((s, i) => s + (i.sales || 0), 0);
      const origin = (data.items || [])[0]?.origin || null;
      return normalizeEntry({ productName: keyword, origin, prices, sales, heat: 76, source: 'tmall' });
    } catch (e) {
      console.warn('TMALL API 调用失败，使用占位数据:', e.message);
    }
  }
  return normalizeEntry({ productName: keyword, origin: '示例产地', prices: [7.2, 7.8, 7.5], sales: 3200, heat: 78, source: 'tmall' });
}

// 聚合：并发采集
async function collectAll(keyword) {
  const [jd, pdd, tmall] = await Promise.all([
    providerJD(keyword),
    providerPDD(keyword),
    providerTmall(keyword)
  ]);
  return [jd, pdd, tmall].filter(Boolean);
}

// 写入数据库：UPSERT + 价格历史
async function writeToDatabase(db, entries) {
  if (!entries?.length) return { upserted: 0 };
  const upsertSql = `
    INSERT INTO market_prices 
      (product_name, category, origin, unit, price_high, price_low, price_avg, sales_volume, heat_score, source, created_at, updated_at)
    VALUES 
      (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
    ON DUPLICATE KEY UPDATE 
      category = VALUES(category),
      origin = VALUES(origin),
      unit = VALUES(unit),
      price_high = VALUES(price_high),
      price_low = VALUES(price_low),
      price_avg = VALUES(price_avg),
      sales_volume = VALUES(sales_volume),
      heat_score = VALUES(heat_score),
      updated_at = NOW();
  `;

  const histSql = `
    INSERT INTO price_history (product_name, price, source, recorded_date, created_at)
    VALUES (?, ?, ?, CURDATE(), NOW())
  `;

  let count = 0;
  for (const e of entries) {
    await new Promise((resolve, reject) => {
      db.query(upsertSql, [
        e.product_name, e.category, e.origin, e.unit,
        e.price_high, e.price_low, e.price_avg,
        e.sales_volume, e.heat_score, e.source
      ], (err) => err ? reject(err) : resolve());
    });
    await new Promise((resolve, reject) => {
      db.query(histSql, [e.product_name, e.price_avg, e.source], (err) => err ? reject(err) : resolve());
    });
    count++;
  }
  return { upserted: count };
}

// 主入口：刷新某关键词
async function refreshMarketData(db, keyword) {
  const entries = await collectAll(keyword);
  const { upserted } = await writeToDatabase(db, entries);

  // 汇总为前端友好的结构
  const valid = entries.filter(e => e.price_avg != null);
  const priceHigh = Math.max(...valid.map(e => e.price_high));
  const priceLow = Math.min(...valid.map(e => e.price_low));
  const priceAvg = +(valid.reduce((s, e) => s + e.price_avg, 0) / valid.length).toFixed(2);
  const salesVolume = valid.reduce((s, e) => s + (e.sales_volume || 0), 0);
  const heatScore = Math.round(valid.reduce((s, e) => s + (e.heat_score || 0), 0) / valid.length);

  return {
    upserted,
    productName: keyword,
    category: valid[0]?.category || '水果',
    origin: valid[0]?.origin || null,
    unit: valid[0]?.unit || '斤',
    priceHigh, priceLow, priceAvg,
    salesVolume, heatScore,
    platforms: valid.map(e => ({
      platform: PLATFORM_NAME[e.source] || e.source,
      source: e.source,
      price: e.price_avg,
      priceHigh: e.price_high,
      priceLow: e.price_low,
      sales: e.sales_volume,
      heatScore: e.heat_score
    })),
    lastUpdated: new Date().toISOString()
  };
}

module.exports = { refreshMarketData };

