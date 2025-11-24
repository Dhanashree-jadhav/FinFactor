const Cache = require('../../utils/cache');

describe('Cache Utility - Unit Tests', () => {
  let cache;

  beforeEach(() => {
    // Create a new cache instance with default settings for each test
    cache = new Cache(100, 24 * 60 * 60 * 1000);
  });

  describe('get() method', () => {
    test('returns null for non-existent keys', () => {
      const result = cache.get('non-existent-key');
      expect(result).toBeNull();
    });

    test('returns cached value for existing key', () => {
      cache.set('test-key', 'test-value');
      const result = cache.get('test-key');
      expect(result).toBe('test-value');
    });

    test('returns null for expired entries', () => {
      // Create cache with very short TTL (1ms)
      const shortCache = new Cache(100, 1);
      shortCache.set('test-key', 'test-value');
      
      // Wait for expiry
      return new Promise(resolve => {
        setTimeout(() => {
          const result = shortCache.get('test-key');
          expect(result).toBeNull();
          resolve();
        }, 10);
      });
    });
  });

  describe('set() method', () => {
    test('stores values correctly', () => {
      cache.set('key1', 'value1');
      expect(cache.get('key1')).toBe('value1');
    });

    test('stores different data types', () => {
      cache.set('string', 'text');
      cache.set('number', 42);
      cache.set('object', { foo: 'bar' });
      cache.set('array', [1, 2, 3]);

      expect(cache.get('string')).toBe('text');
      expect(cache.get('number')).toBe(42);
      expect(cache.get('object')).toEqual({ foo: 'bar' });
      expect(cache.get('array')).toEqual([1, 2, 3]);
    });

    test('overwrites existing key', () => {
      cache.set('key1', 'value1');
      cache.set('key1', 'value2');
      expect(cache.get('key1')).toBe('value2');
    });
  });

  describe('has() method', () => {
    test('returns false for non-existent keys', () => {
      expect(cache.has('non-existent')).toBe(false);
    });

    test('returns true for existing keys', () => {
      cache.set('test-key', 'test-value');
      expect(cache.has('test-key')).toBe(true);
    });

    test('returns false for expired entries', () => {
      const shortCache = new Cache(100, 1);
      shortCache.set('test-key', 'test-value');
      
      return new Promise(resolve => {
        setTimeout(() => {
          expect(shortCache.has('test-key')).toBe(false);
          resolve();
        }, 10);
      });
    });
  });

  describe('eviction at max capacity', () => {
    test('evicts oldest entry when max size is reached', () => {
      const smallCache = new Cache(3, 24 * 60 * 60 * 1000);
      
      // Fill cache to capacity
      smallCache.set('key1', 'value1');
      smallCache.set('key2', 'value2');
      smallCache.set('key3', 'value3');
      
      // Access key2 and key3 to make key1 the oldest
      smallCache.get('key2');
      smallCache.get('key3');
      
      // Add new entry, should evict key1
      smallCache.set('key4', 'value4');
      
      expect(smallCache.has('key1')).toBe(false);
      expect(smallCache.has('key2')).toBe(true);
      expect(smallCache.has('key3')).toBe(true);
      expect(smallCache.has('key4')).toBe(true);
    });
  });

  describe('clear() method', () => {
    test('removes all entries', () => {
      cache.set('key1', 'value1');
      cache.set('key2', 'value2');
      cache.set('key3', 'value3');
      
      cache.clear();
      
      expect(cache.size()).toBe(0);
      expect(cache.has('key1')).toBe(false);
      expect(cache.has('key2')).toBe(false);
      expect(cache.has('key3')).toBe(false);
    });
  });

  describe('size() method', () => {
    test('returns correct cache size', () => {
      expect(cache.size()).toBe(0);
      
      cache.set('key1', 'value1');
      expect(cache.size()).toBe(1);
      
      cache.set('key2', 'value2');
      expect(cache.size()).toBe(2);
      
      cache.clear();
      expect(cache.size()).toBe(0);
    });
  });
});
