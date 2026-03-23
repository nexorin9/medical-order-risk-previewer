// Type declarations for lru-cache
declare module 'lru-cache' {
  export interface Options<K, V> {
    maxSize?: number;
    maxAge?: number;
    dispose?: (key: K, value: V) => void;
    stale?: boolean;
  }

  export interface LRU<K, V> {
    get(key: K): V | undefined;
    set(key: K, value: V): void;
    has(key: K): boolean;
    delete(key: K): void;
    clear(): void;
    size: number;
    maxSize: number;
  }

  export default class LRU<K, V> {
    constructor(options: Options<K, V>);
    get(key: K): V | undefined;
    set(key: K, value: V): void;
    has(key: K): boolean;
    delete(key: K): void;
    clear(): void;
    size: number;
  }
}
