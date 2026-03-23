export const VERSION = '1.0.0';

/**
 * 项目名称
 */
export const PROJECT_NAME = 'Medical Order Risk Previewer';

/**
 * 应用名称（兼容）
 */
export const APP_NAME = PROJECT_NAME;

/**
 * 应用描述
 */
export const APP_DESCRIPTION =
  '从HIS系统获取医嘱数据，构建医保拒付规则库，用LLM对话模拟医保审核员进行预审';

/**
 * 默认端口
 */
export const DEFAULT_PORT = 3000;

/**
 * 默认 LLM 模型
 */
export const DEFAULT_LLM_MODEL = 'claude-3-sonnet-20240229';

/**
 * 默认 LLM 温度参数
 */
export const DEFAULT_LLM_TEMPERATURE = 0.7;

/**
 * 默认配置
 */
export const DEFAULT_CONFIG = {
  rulesDirectory: 'data/rules',
  llmTimeout: 30000,
  batchSize: 10,
  maxConcurrency: 5,
  cacheMaxSize: 1000,
  cacheMaxAge: 30 * 60 * 1000, // 30分钟
};

/**
 * 风险评分阈值（中风险阈值，高风险阈值）
 */
export const RISK_THRESHOLD_MEDIUM = 31;
export const RISK_THRESHOLD_HIGH = 61;

/**
 * 风险评分阈值（兼容老版本）
 */
export const RISK_THRESHOLDS = {
  low: RISK_THRESHOLD_MEDIUM,
  medium: RISK_THRESHOLD_HIGH,
};

/**
 * 默认缓存 TTL（秒）
 */
export const DEFAULT_CACHE_TTL = 300;

/**
 * API 路由前缀
 */
export const API_PREFIX = '/api/v1';
