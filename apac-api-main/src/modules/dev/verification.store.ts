// In-memory store for development verification tokens
interface VerificationData {
  email: string;
  token: string;
  createdAt: Date;
}

class DevVerificationStore {
  private verifications: Map<string, VerificationData> = new Map();

  addVerification(email: string, token: string): void {
    this.verifications.set(email, {
      email,
      token,
      createdAt: new Date()
    });
  }

  getVerification(email: string): VerificationData | undefined {
    return this.verifications.get(email);
  }

  getAllVerifications(): VerificationData[] {
    return Array.from(this.verifications.values());
  }

  removeVerification(email: string): boolean {
    return this.verifications.delete(email);
  }

  clearOldVerifications(): void {
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    for (const [email, data] of this.verifications.entries()) {
      if (data.createdAt < oneHourAgo) {
        this.verifications.delete(email);
      }
    }
  }
}

export const devVerificationStore = new DevVerificationStore();