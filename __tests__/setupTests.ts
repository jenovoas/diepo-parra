import '@testing-library/jest-dom';

if (!process.env.NEXTAUTH_SECRET) {
  // Dummy value for the test environment only, never a real secret.
  process.env.NEXTAUTH_SECRET = 'test-dummy-nextauth-secret';
}

import { TextEncoder, TextDecoder } from 'util';

global.TextEncoder = TextEncoder as unknown as typeof globalThis.TextEncoder;
global.TextDecoder = TextDecoder as unknown as typeof globalThis.TextDecoder;

// Mock Request for API routes
class MockRequest {
  url: string | URL;
  init?: RequestInit;

  constructor(input: string | URL, init?: RequestInit) {
    this.url = input;
    this.init = init;
    // Add other properties as needed for your tests
  }
}

global.Request = MockRequest as unknown as typeof Request;
