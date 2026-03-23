/**
 * 工具函数单元测试
 */

import { generateUUID, deepClone, formatDate, groupBy, fileExists } from '../../src/utils';

describe('Utils', () => {
  describe('generateUUID', () => {
    it('应该生成有效的 UUID v4 字符串', () => {
      const uuid = generateUUID();

      expect(typeof uuid).toBe('string');
      expect(uuid.length).toBe(36);
      expect(uuid).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[0-9a-f]{4}-[0-9a-f]{12}$/);
    });

    it('每次调用应该生成唯一的 UUID', () => {
      const uuid1 = generateUUID();
      const uuid2 = generateUUID();
      const uuid3 = generateUUID();

      expect(uuid1).not.toBe(uuid2);
      expect(uuid2).not.toBe(uuid3);
      expect(uuid1).not.toBe(uuid3);
    });
  });

  describe('deepClone', () => {
    it('应该深拷贝简单对象', () => {
      const obj = { a: 1, b: 'test' };
      const cloned = deepClone(obj);

      expect(cloned).toEqual(obj);
      expect(cloned).not.toBe(obj);
    });

    it('应该深拷贝嵌套对象', () => {
      const obj = {
        a: 1,
        b: {
          c: 2,
          d: [3, 4],
        },
      };
      const cloned = deepClone(obj);

      expect(cloned).toEqual(obj);
      expect(cloned).not.toBe(obj);
      expect(cloned.b).not.toBe(obj.b);
      expect(cloned.b.d).not.toBe(obj.b.d);
    });

    it('应该深拷贝数组', () => {
      const arr = [1, 2, { a: 3 }];
      const cloned = deepClone(arr);

      expect(cloned).toEqual(arr);
      expect(cloned).not.toBe(arr);
      expect(cloned[2]).not.toBe(arr[2]);
    });

    it('应该处理 null 和 undefined', () => {
      expect(deepClone(null)).toBe(null);
      expect(deepClone(undefined)).toBe(undefined);
    });

    it('应该处理基本类型', () => {
      expect(deepClone(42)).toBe(42);
      expect(deepClone('test')).toBe('test');
      expect(deepClone(true)).toBe(true);
    });
  });

  describe('formatDate', () => {
    it('应该格式化日期为默认格式 YYYY-MM-DD HH:mm:ss', () => {
      const date = new Date('2026-03-24T15:30:45');
      const formatted = formatDate(date);

      expect(formatted).toBe('2026-03-24 15:30:45');
    });

    it('应该支持自定义日期字符串', () => {
      const formatted = formatDate('2026-03-24T15:30:45');

      expect(formatted).toBe('2026-03-24 15:30:45');
    });

    it('应该支持自定义格式', () => {
      const date = new Date('2026-03-24T15:30:45');
      const formatted = formatDate(date, 'YYYY/MM/DD');

      expect(formatted).toBe('2026/03/24');
    });

    it('应该处理无效日期', () => {
      const formatted = formatDate('invalid-date');

      expect(formatted).toBe('invalid-date');
    });
  });

  describe('groupBy', () => {
    it('应该按键分组数组', () => {
      const items = [
        { category: 'A', value: 1 },
        { category: 'B', value: 2 },
        { category: 'A', value: 3 },
      ];

      const result = groupBy(items, 'category');

      expect(result).toEqual({
        A: [
          { category: 'A', value: 1 },
          { category: 'A', value: 3 },
        ],
        B: [{ category: 'B', value: 2 }],
      });
    });

    it('应该处理空数组', () => {
      const result = groupBy([], 'key');

      expect(result).toEqual({});
    });

    it('应该处理对象键不是字符串的情况', () => {
      const items = [
        { id: 1, value: 'a' },
        { id: 2, value: 'b' },
        { id: 1, value: 'c' },
      ];

      const result = groupBy(items, 'id');

      expect(result).toEqual({
        '1': [{ id: 1, value: 'a' }, { id: 1, value: 'c' }],
        '2': [{ id: 2, value: 'b' }],
      });
    });
  });

  describe('fileExists', () => {
    it('应该返回 true（占位符实现）', () => {
      // 注意：这是一个占位符实现，不进行真实文件系统检查
      expect(fileExists('any-path')).toBe(true);
    });
  });
});
