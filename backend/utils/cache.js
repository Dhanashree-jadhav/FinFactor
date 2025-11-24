/**
 * In-memory cache implementation with LRU eviction strategy
 * Stores key-value pairs with timestamps for TTL-based expiry
 */

class Cache {
  constructor(maxSize = 100, ttl = 24 * 60 * 60 * 1000) {
    this.maxSize = maxSize;
    this.ttl = ttl; // Time to live in milliseconds
    this.cache = new Map(); // Stores { key: { value, timestamp, accessCount } }
  }

  /**
   * Retrieves a cached value if it exists and hasn't expired
   * @param {string} key - The cache key
   * @returns {*} The cached value or null if not found/expired
   */
  get(key) {
    if (!this.cache.has(key)) {
      return null;
    }

    const entry = this.cache.get(key);
    const now = Date.now();

    // Check if entry has expired
    if (now - entry.timestamp > this.ttl) {
      this.cache.delete(key);
      return null;
    }

    // Update access count for LRU tracking
    entry.accessCount++;
    entry.lastAccessed = now;

    return entry.value;
  }

  /**
   * Stores a value in the cache with a timestamp
   * @param {string} key - The cache key
   * @param {*} value - The value to cache
   */
  set(key, value) {
    const now = Date.now();

    // If cache is at max capacity and key doesn't exist, evict oldest
    if (this.cache.size >= this.maxSize && !this.cache.has(key)) {
      this.evictOldest();
    }

    this.cache.set(key, {
      value,
      timestamp: now,
      accessCount: 0,
      lastAccessed: now
    });
  }

  /**
   * Checks if a valid (non-expired) cached entry exists
   * @param {string} key - The cache key
   * @returns {boolean} True if valid entry exists
   */
  has(key) {
    if (!this.cache.has(key)) {
      return false;
    }

    const entry = this.cache.get(key);
    const now = Date.now();

    // Check if entry has expired
    if (now - entry.timestamp > this.ttl) {
      this.cache.delete(key);
      return false;
    }

    return true;
  }

  /**
   * Evicts the least recently used entry from the cache
   */
  evictOldest() {
    if (this.cache.size === 0) {
      return;
    }

    let oldestKey = null;
    let oldestAccessTime = Infinity;

    // Find the entry with the oldest last access time
    for (const [key, entry] of this.cache.entries()) {
      if (entry.lastAccessed < oldestAccessTime) {
        oldestAccessTime = entry.lastAccessed;
        oldestKey = key;
      }
    }

    if (oldestKey !== null) {
      this.cache.delete(oldestKey);
    }
  }

  /**
   * Removes all entries from the cache
   */
  clear() {
    this.cache.clear();
  }

  /**
   * Returns the current size of the cache
   * @returns {number} Number of entries in cache
   */
  size() {
    return this.cache.size;
  }
}

module.exports = Cache;
