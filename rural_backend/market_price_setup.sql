-- ============================================
-- 市场价格查询功能 - 数据库表创建脚本
-- ============================================
-- 在 Navicat 或 MySQL 客户端中执行此脚本

-- 1. 市场价格表（缓存电商数据）
CREATE TABLE IF NOT EXISTS market_prices (
  id INT AUTO_INCREMENT PRIMARY KEY,
  product_name VARCHAR(100) NOT NULL,           -- 产品名称（如"秭归脐橙"）
  category VARCHAR(50),                         -- 分类（水果/蔬菜）
  origin VARCHAR(100),                          -- 产地
  unit VARCHAR(20) DEFAULT '斤',                -- 单位（斤/个/kg）
  price_high DECIMAL(10, 2),                    -- 最高价
  price_low DECIMAL(10, 2),                     -- 最低价
  price_avg DECIMAL(10, 2),                     -- 平均价
  sales_volume INT DEFAULT 0,                   -- 销量
  heat_score INT DEFAULT 0,                     -- 热度分数（0-100）
  source VARCHAR(50),                           -- 数据来源（jd/pdd/tmall）
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_product (product_name, source),
  INDEX idx_product_name (product_name),
  INDEX idx_heat_score (heat_score)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. 热度排行表（每日更新）
CREATE TABLE IF NOT EXISTS trending_products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  product_name VARCHAR(100) NOT NULL,
  rank_position INT,                            -- 排名
  sales_this_month INT,                         -- 本月销量
  growth_rate DECIMAL(5, 2),                    -- 增长率（%）
  heat_trend VARCHAR(20),                       -- 趋势（up/down/stable）
  updated_date DATE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_trending (product_name, updated_date),
  INDEX idx_rank (rank_position),
  INDEX idx_updated_date (updated_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. 价格历史表（用于趋势分析）
CREATE TABLE IF NOT EXISTS price_history (
  id INT AUTO_INCREMENT PRIMARY KEY,
  product_name VARCHAR(100) NOT NULL,
  price DECIMAL(10, 2),
  source VARCHAR(50),
  recorded_date DATE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_product_date (product_name, recorded_date),
  INDEX idx_source (source)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- 插入模拟数据（用于测试）
-- ============================================

-- 清空现有数据（可选）
-- DELETE FROM market_prices;
-- DELETE FROM trending_products;
-- DELETE FROM price_history;

-- 插入市场价格数据
INSERT INTO market_prices (product_name, category, origin, unit, price_high, price_low, price_avg, sales_volume, heat_score, source) VALUES
('秭归脐橙', '水果', '湖北秭归', '斤', 8.5, 4.2, 6.3, 15000, 85, 'jd'),
('秭归脐橙', '水果', '湖北秭归', '斤', 7.9, 3.8, 5.9, 18000, 88, 'pdd'),
('秭归脐橙', '水果', '湖北秭归', '斤', 9.2, 5.5, 7.5, 12000, 82, 'tmall'),
('阳光玫瑰葡萄', '水果', '新疆吐鲁番', '斤', 18.5, 12.0, 15.2, 25000, 92, 'jd'),
('阳光玫瑰葡萄', '水果', '新疆吐鲁番', '斤', 16.8, 10.5, 13.8, 28000, 95, 'pdd'),
('阳光玫瑰葡萄', '水果', '新疆吐鲁番', '斤', 19.5, 14.0, 16.8, 20000, 90, 'tmall'),
('山东苹果', '水果', '山东烟台', '斤', 6.5, 3.5, 5.0, 30000, 78, 'jd'),
('山东苹果', '水果', '山东烟台', '斤', 5.8, 2.9, 4.3, 35000, 80, 'pdd'),
('山东苹果', '水果', '山东烟台', '斤', 7.2, 4.5, 5.8, 25000, 75, 'tmall'),
('云南芒果', '水果', '云南攀枝花', '斤', 12.0, 7.5, 9.8, 18000, 82, 'jd'),
('云南芒果', '水果', '云南攀枝花', '斤', 11.2, 6.8, 9.0, 22000, 85, 'pdd'),
('云南芒果', '水果', '云南攀枝花', '斤', 13.5, 8.5, 11.0, 15000, 80, 'tmall'),
('浙江草莓', '水果', '浙江嘉兴', '斤', 28.0, 18.0, 23.0, 8000, 88, 'jd'),
('浙江草莓', '水果', '浙江嘉兴', '斤', 25.5, 16.0, 20.8, 10000, 90, 'pdd'),
('浙江草莓', '水果', '浙江嘉兴', '斤', 32.0, 22.0, 27.0, 6000, 85, 'tmall'),
('四川猕猴桃', '水果', '四川成都', '斤', 14.0, 8.0, 11.0, 12000, 75, 'jd'),
('四川猕猴桃', '水果', '四川成都', '斤', 12.8, 7.2, 10.0, 14000, 78, 'pdd'),
('四川猕猴桃', '水果', '四川成都', '斤', 15.5, 9.5, 12.5, 10000, 72, 'tmall'),
('福建龙眼', '水果', '福建漳州', '斤', 10.5, 6.0, 8.2, 9000, 68, 'jd'),
('福建龙眼', '水果', '福建漳州', '斤', 9.8, 5.5, 7.6, 11000, 70, 'pdd');

-- 插入热度排行数据
INSERT INTO trending_products (product_name, rank_position, sales_this_month, growth_rate, heat_trend, updated_date) VALUES
('阳光玫瑰葡萄', 1, 50000, 45.2, 'up', CURDATE()),
('秭归脐橙', 2, 45000, 32.1, 'up', CURDATE()),
('山东苹果', 3, 38000, 12.5, 'stable', CURDATE()),
('浙江草莓', 4, 24000, 28.3, 'up', CURDATE()),
('云南芒果', 5, 22000, 8.5, 'stable', CURDATE()),
('四川猕猴桃', 6, 18000, -5.2, 'down', CURDATE()),
('福建龙眼', 7, 15000, 3.2, 'stable', CURDATE()),
('陕西梨', 8, 12000, 15.8, 'up', CURDATE()),
('江西脐橙', 9, 10000, -8.5, 'down', CURDATE()),
('海南菠萝', 10, 8000, 22.1, 'up', CURDATE());

-- 插入价格历史数据（近30天）
INSERT INTO price_history (product_name, price, source, recorded_date) VALUES
('秭归脐橙', 6.3, 'jd', DATE_SUB(CURDATE(), INTERVAL 30 DAY)),
('秭归脐橙', 6.2, 'jd', DATE_SUB(CURDATE(), INTERVAL 25 DAY)),
('秭归脐橙', 6.4, 'jd', DATE_SUB(CURDATE(), INTERVAL 20 DAY)),
('秭归脐橙', 6.5, 'jd', DATE_SUB(CURDATE(), INTERVAL 15 DAY)),
('秭归脐橙', 6.4, 'jd', DATE_SUB(CURDATE(), INTERVAL 10 DAY)),
('秭归脐橙', 6.3, 'jd', DATE_SUB(CURDATE(), INTERVAL 5 DAY)),
('秭归脐橙', 6.3, 'jd', CURDATE()),
('阳光玫瑰葡萄', 15.0, 'pdd', DATE_SUB(CURDATE(), INTERVAL 30 DAY)),
('阳光玫瑰葡萄', 15.2, 'pdd', DATE_SUB(CURDATE(), INTERVAL 25 DAY)),
('阳光玫瑰葡萄', 15.5, 'pdd', DATE_SUB(CURDATE(), INTERVAL 20 DAY)),
('阳光玫瑰葡萄', 15.8, 'pdd', DATE_SUB(CURDATE(), INTERVAL 15 DAY)),
('阳光玫瑰葡萄', 16.0, 'pdd', DATE_SUB(CURDATE(), INTERVAL 10 DAY)),
('阳光玫瑰葡萄', 16.2, 'pdd', DATE_SUB(CURDATE(), INTERVAL 5 DAY)),
('阳光玫瑰葡萄', 13.8, 'pdd', CURDATE());

