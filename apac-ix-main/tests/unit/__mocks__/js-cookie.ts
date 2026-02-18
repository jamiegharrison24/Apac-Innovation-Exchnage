// Mock for js-cookie
const mockCookies: Record<string, string> = {};

const cookieMock = {
  get: jest.fn((name: string) => mockCookies[name] || undefined),
  set: jest.fn((name: string, value: string) => {
    mockCookies[name] = value;
  }),
  remove: jest.fn((name: string) => {
    delete mockCookies[name];
  }),
  clear: jest.fn(() => {
    Object.keys(mockCookies).forEach((key) => delete mockCookies[key]);
  }),
};

export default cookieMock;
