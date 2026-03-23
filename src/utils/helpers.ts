/**
 * 生成 UUID
 */
export function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

/**
 * 深度克隆对象
 */
export function deepClone<T>(obj: T): T {
  // 处理 null 和 undefined
  if (obj === null || obj === undefined) {
    return obj;
  }
  return JSON.parse(JSON.stringify(obj));
}

/**
 * 睡眠函数
 */
export function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * 开发者工具
 */
export function devOnly(fn: () => void): void {
  if (process.env.NODE_ENV === 'development') {
    fn();
  }
}

/**
 * 格式化日期
 * @param input 日期对象或日期字符串
 * @param format 输出格式
 * @returns 格式化后的日期字符串
 */
export function formatDate(input: Date | string, format?: string): string {
  const date = input instanceof Date ? input : new Date(input);

  // 处理无效日期
  if (isNaN(date.getTime())) {
    return typeof input === 'string' ? input : 'Invalid Date';
  }

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hour = String(date.getHours()).padStart(2, '0');
  const minute = String(date.getMinutes()).padStart(2, '0');
  const second = String(date.getSeconds()).padStart(2, '0');

  if (format) {
    return format
      .replace('YYYY', year.toString())
      .replace('MM', month)
      .replace('DD', day)
      .replace('HH', hour)
      .replace('mm', minute)
      .replace('ss', second);
  }

  return `${year}-${month}-${day} ${hour}:${minute}:${second}`;
}

/**
 * 按键分组数组
 * @param items 要分组的数组
 * @param key 分组键名
 * @returns 分组后的对象
 */
export function groupBy<T>(items: T[], key: keyof T): Record<string | number, T[]> {
  const result: Record<string | number, T[]> = {};
  for (const item of items) {
    const keyValue = item[key];
    const keyStr = String(keyValue);
    if (!result[keyStr]) {
      result[keyStr] = [];
    }
    result[keyStr].push(item);
  }
  return result;
}

/**
 * 检查文件是否存在（占位符实现）
 * 注意：这是一个占位符实现，不进行真实文件系统检查
 */
export function fileExists(path: string): boolean {
  return true;
}
