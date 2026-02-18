import { devVerificationStore } from '../src/modules/dev/verification.store';

describe('Dev Verification Store', () => {
  let store: any;

  beforeEach(() => {
    // Access the store instance
    store = devVerificationStore;
    store['verifications'].clear();
  });

  describe('addVerification', () => {
    it('should add a verification to the store', () => {
      store.addVerification('test@example.com', 'test-token');
      
      const verification = store.getVerification('test@example.com');
      expect(verification).toBeDefined();
      expect(verification.email).toBe('test@example.com');
      expect(verification.token).toBe('test-token');
      expect(verification.createdAt).toBeInstanceOf(Date);
    });

    it('should overwrite existing verification for same email', () => {
      store.addVerification('test@example.com', 'token-1');
      store.addVerification('test@example.com', 'token-2');
      
      const verification = store.getVerification('test@example.com');
      expect(verification.token).toBe('token-2');
    });
  });

  describe('getVerification', () => {
    it('should return undefined for non-existent email', () => {
      const verification = store.getVerification('nonexistent@example.com');
      expect(verification).toBeUndefined();
    });
  });

  describe('getAllVerifications', () => {
    it('should return all verifications', () => {
      store.addVerification('test1@example.com', 'token-1');
      store.addVerification('test2@example.com', 'token-2');
      store.addVerification('test3@example.com', 'token-3');
      
      const verifications = store.getAllVerifications();
      expect(verifications).toHaveLength(3);
      expect(verifications.map((v: any) => v.email)).toContain('test1@example.com');
      expect(verifications.map((v: any) => v.email)).toContain('test2@example.com');
      expect(verifications.map((v: any) => v.email)).toContain('test3@example.com');
    });
  });

  describe('removeVerification', () => {
    it('should remove a verification from the store', () => {
      store.addVerification('test@example.com', 'test-token');
      
      expect(store.getVerification('test@example.com')).toBeDefined();
      
      const result = store.removeVerification('test@example.com');
      expect(result).toBe(true);
      expect(store.getVerification('test@example.com')).toBeUndefined();
    });

    it('should return false when trying to remove non-existent verification', () => {
      const result = store.removeVerification('nonexistent@example.com');
      expect(result).toBe(false);
    });
  });

  describe('clearOldVerifications', () => {
    it('should remove verifications older than one hour', () => {
      const now = new Date();
      const twoHoursAgo = new Date(now.getTime() - 2 * 60 * 60 * 1000);
      const thirtyMinutesAgo = new Date(now.getTime() - 30 * 60 * 1000);
      
      // Add old verification
      store['verifications'].set('old@example.com', {
        email: 'old@example.com',
        token: 'old-token',
        createdAt: twoHoursAgo
      });
      
      // Add recent verification
      store['verifications'].set('recent@example.com', {
        email: 'recent@example.com',
        token: 'recent-token',
        createdAt: thirtyMinutesAgo
      });
      
      store.clearOldVerifications();
      
      expect(store.getVerification('old@example.com')).toBeUndefined();
      expect(store.getVerification('recent@example.com')).toBeDefined();
    });
  });
});