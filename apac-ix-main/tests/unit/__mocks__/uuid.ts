// Mock for uuid
let counter = 0;

export const v4 = jest.fn(() => `mock-uuid-${++counter}`);
