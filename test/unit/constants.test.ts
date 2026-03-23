/**
 * 常量单元测试
 */

import {
  VERSION,
  PROJECT_NAME,
  DEFAULT_PORT,
  DEFAULT_LLM_MODEL,
  DEFAULT_LLM_TEMPERATURE,
  RISK_THRESHOLD_MEDIUM,
  RISK_THRESHOLD_HIGH,
  DEFAULT_CACHE_TTL,
  API_PREFIX,
} from '../../src/constants';

describe('Constants', () => {
  describe('VERSION', () => {
    it('应该定义版本号', () => {
      expect(VERSION).toBe('1.0.0');
      expect(typeof VERSION).toBe('string');
    });
  });

  describe('PROJECT_NAME', () => {
    it('应该定义项目名称', () => {
      expect(PROJECT_NAME).toBe('Medical Order Risk Previewer');
      expect(typeof PROJECT_NAME).toBe('string');
    });
  });

  describe('DEFAULT_PORT', () => {
    it('应该定义默认端口', () => {
      expect(DEFAULT_PORT).toBe(3000);
      expect(typeof DEFAULT_PORT).toBe('number');
    });
  });

  describe('DEFAULT_LLM_MODEL', () => {
    it('应该定义默认 LLM 模型', () => {
      expect(DEFAULT_LLM_MODEL).toBe('claude-3-sonnet-20240229');
      expect(typeof DEFAULT_LLM_MODEL).toBe('string');
    });
  });

  describe('DEFAULT_LLM_TEMPERATURE', () => {
    it('应该定义默认温度参数', () => {
      expect(DEFAULT_LLM_TEMPERATURE).toBe(0.7);
      expect(typeof DEFAULT_LLM_TEMPERATURE).toBe('number');
    });
  });

  describe('RISK_THRESHOLD_MEDIUM', () => {
    it('应该定义中风险阈值', () => {
      expect(RISK_THRESHOLD_MEDIUM).toBe(31);
      expect(typeof RISK_THRESHOLD_MEDIUM).toBe('number');
    });
  });

  describe('RISK_THRESHOLD_HIGH', () => {
    it('应该定义高风险阈值', () => {
      expect(RISK_THRESHOLD_HIGH).toBe(61);
      expect(typeof RISK_THRESHOLD_HIGH).toBe('number');
    });
  });

  describe('DEFAULT_CACHE_TTL', () => {
    it('应该定义默认缓存 TTL', () => {
      expect(DEFAULT_CACHE_TTL).toBe(300);
      expect(typeof DEFAULT_CACHE_TTL).toBe('number');
    });
  });

  describe('API_PREFIX', () => {
    it('应该定义 API 路由前缀', () => {
      expect(API_PREFIX).toBe('/api/v1');
      expect(typeof API_PREFIX).toBe('string');
    });
  });
});
