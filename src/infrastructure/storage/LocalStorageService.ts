/**
 * Local Storage Service - Infrastructure Layer
 * Handles all localStorage operations with error handling
 */

export interface StorageService<T> {
  get(key: string): Promise<T | null>;
  set(key: string, value: T): Promise<void>;
  remove(key: string): Promise<void>;
  clear(): Promise<void>;
}

export class LocalStorageService<T> implements StorageService<T> {
  async get(key: string): Promise<T | null> {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : null;
    } catch (error) {
      console.error(`Error reading from localStorage with key: ${key}`, error);
      return null;
    }
  }

  async set(key: string, value: T): Promise<void> {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error(`Error writing to localStorage with key: ${key}`, error);
      throw new Error('Gagal menyimpan data');
    }
  }

  async remove(key: string): Promise<void> {
    try {
      localStorage.removeItem(key);
    } catch (error) {
      console.error(`Error removing from localStorage with key: ${key}`, error);
      throw new Error('Gagal menghapus data');
    }
  }

  async clear(): Promise<void> {
    try {
      localStorage.clear();
    } catch (error) {
      console.error('Error clearing localStorage', error);
      throw new Error('Gagal membersihkan data');
    }
  }
}