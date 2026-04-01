/**
 * Global Functions for Adverra Tool
 * Security: Encrypted token storage using Web Crypto API
 */

const GlobalFunctions = {
  // ============================================
  // ENCRYPTED TOKEN STORAGE (AES-GCM)
  // ============================================

  /**
   * Generate a random salt for key derivation
   */
  generateSalt() {
    return crypto.getRandomValues(new Uint8Array(16));
  },

  /**
   * Derive encryption key from password using PBKDF2
   */
  async deriveKey(password, salt) {
    const enc = new TextEncoder();
    const keyMaterial = await crypto.subtle.importKey(
      'raw',
      enc.encode(password),
      { name: 'PBKDF2' },
      false,
      ['deriveKey']
    );

    return crypto.subtle.deriveKey(
      {
        name: 'PBKDF2',
        salt: salt,
        iterations: 100000,
        hash: 'SHA-256'
      },
      keyMaterial,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt']
    );
  },

  /**
   * Encrypt token using AES-GCM
   * Returns object with ciphertext, iv, and salt (all base64 encoded)
   */
  async encryptToken(token, masterPassword) {
    try {
      const salt = this.generateSalt();
      const key = await this.deriveKey(masterPassword, salt);
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const enc = new TextEncoder();

      const ciphertext = await crypto.subtle.encrypt(
        { name: 'AES-GCM', iv: iv },
        key,
        enc.encode(token)
      );

      return {
        ciphertext: btoa(String.fromCharCode(...new Uint8Array(ciphertext))),
        iv: btoa(String.fromCharCode(...iv)),
        salt: btoa(String.fromCharCode(...salt))
      };
    } catch (error) {
      console.error('Token encryption failed:', error);
      throw error;
    }
  },

  /**
   * Decrypt token from stored format
   */
  async decryptToken(encryptedData, masterPassword) {
    try {
      const { ciphertext, iv, salt } = encryptedData;

      const key = await this.deriveKey(masterPassword, new Uint8Array(atob(salt)));
      const decrypted = await crypto.subtle.decrypt(
        { name: 'AES-GCM', iv: new Uint8Array(atob(iv)) },
        key,
        new Uint8Array(atob(ciphertext))
      );

      const dec = new TextDecoder();
      return dec.decode(decrypted);
    } catch (error) {
      console.error('Token decryption failed:', error);
      return null;
    }
  },

  /**
   * Save encrypted token to localStorage
   */
  async saveTokenEncrypted(token, masterPassword) {
    const encrypted = await this.encryptToken(token, masterPassword);
    localStorage.setItem('token_poweredit_enc', JSON.stringify(encrypted));
    return true;
  },

  /**
   * Load and decrypt token from localStorage
   */
  async loadTokenDecrypted(masterPassword) {
    const stored = localStorage.getItem('token_poweredit_enc');
    if (!stored) return null;

    const encryptedData = JSON.parse(stored);
    return await this.decryptToken(encryptedData, masterPassword);
  },

  /**
   * Clear token from storage
   */
  clearToken() {
    localStorage.removeItem('token_poweredit_enc');
  },

  // ============================================
  // TOKEN MANAGEMENT (UNENCRYPTED - for backward compatibility)
  // ============================================

  /**
   * Get token from localStorage (unencrypted - legacy)
   * @deprecated Use loadTokenDecrypted() instead
   */
  getToken() {
    return localStorage.getItem('token_poweredit');
  },

  /**
   * Set token in localStorage (unencrypted - legacy)
   * @deprecated Use saveTokenEncrypted() instead
   */
  setToken(token) {
    localStorage.setItem('token_poweredit', token);
  },

  // ============================================
  // UTILITY FUNCTIONS
  // ============================================

  /**
   * Prompt user for master password and migrate old token to encrypted storage
   */
  async migrateTokenToEncrypted() {
    const oldToken = this.getToken();
    if (!oldToken) return false;

    const password = prompt('กรุณากรอกรหัสผ่านเพื่อเข้ารหัส token:', '');
    if (!password) return false;

    await this.saveTokenEncrypted(oldToken, password);
    this.clearToken(); // Remove unencrypted version
    return true;
  },

  /**
   * Check if encrypted token exists
   */
  hasEncryptedToken() {
    return !!localStorage.getItem('token_poweredit_enc');
  },

  /**
   * Get token (tries encrypted first, then legacy)
   */
  async getTokenSmart(password) {
    // Try encrypted first
    if (this.hasEncryptedToken()) {
      const token = await this.loadTokenDecrypted(password);
      if (token) return token;
    }

    // Fallback to legacy
    return this.getToken();
  }
};

// Export to window
window.GlobalFunctions = GlobalFunctions;
