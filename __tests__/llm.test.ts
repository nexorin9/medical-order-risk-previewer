/**
 * LLM 模块单元测试
 */

const { LLMClient, createLLMClient } = require('../src/llm/client');
const { getLLMConfig } = require('../src/llm/config');

describe('LLMClient', () => {
  let client: any;

  beforeAll(() => {
    // 使用 mock 模式（没有 API key）
    client = createLLMClient();
  });

  describe('isConfigured', () => {
    it('应该返回 false 当没有 API key 时', () => {
      expect(client.isConfigured()).toBe(false);
    });
  });

  describe('mockGenerateContent', () => {
    it('应该返回 mock 响应当没有配置 API key 时', async () => {
      const messages = [{ role: 'user' as const, content: '你好' }];
      const result = await client.generateContent(messages);

      expect(result).toContain('模拟');
      expect(result).toBeDefined();
    });

    it('应该根据关键词生成不同的 mock 响应', async () => {
      const messages = [{ role: 'user' as const, content: '拒付风险' }];
      const result = await client.generateContent(messages);

      expect(result).toContain('拒付');
      expect(result).toContain('风险');
    });
  });

  describe('generateRiskExplanation', () => {
    it('应该生成拒付原因解释', async () => {
      const order = {
        itemName: '抗生素输液',
        dose: '1g',
        frequency: '每日两次',
      };
      const result = await client.generateRiskExplanation(order, 'inappropriate_drug', '抗生素使用限制');

      expect(typeof result).toBe('string');
      expect(result.length).toBeGreaterThan(0);
    });
  });

  describe('generateSuggestion', () => {
    it('应该生成改进建议', async () => {
      const order = {
        itemName: '抗生素输液',
        dose: '1g',
        frequency: '每日两次',
      };
      const result = await client.generateSuggestion(order, 'inappropriate_drug', 75);

      expect(typeof result).toBe('string');
      expect(result.length).toBeGreaterThan(0);
    });
  });
});

describe('LLMConfig', () => {
  describe('getLLMConfig', () => {
    it('应该返回配置对象', () => {
      const config = getLLMConfig();

      expect(config).toBeDefined();
      expect(config.model).toBeDefined();
      expect(config.temperature).toBeGreaterThanOrEqual(0);
    });
  });
});
