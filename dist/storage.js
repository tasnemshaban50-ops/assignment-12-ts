"use strict";
/**
 * A thin typed wrapper around localStorage.
 * T is whatever we store: here it is Task[].
 */
class StorageService {
    constructor(key) {
        this.key = key;
    }
    save(value) {
        try {
            localStorage.setItem(this.key, JSON.stringify(value));
        }
        catch (error) {
            console.error('Failed to save to localStorage:', error);
        }
    }
    /** Returns null when nothing is stored, or when the stored JSON is broken. */
    load() {
        try {
            const raw = localStorage.getItem(this.key);
            if (raw === null) {
                return null;
            }
            return JSON.parse(raw);
        }
        catch (error) {
            console.error('Failed to load from localStorage:', error);
            return null;
        }
    }
    clear() {
        localStorage.removeItem(this.key);
    }
}
