// tests/google.test.ts
process.env.GOOGLE_CLIENT_ID = "test-client-id";

// Store the mock in a property so tests can access it
const mocks: { verifyIdToken?: jest.Mock } = {};

jest.mock("google-auth-library", () => {
  mocks.verifyIdToken = jest.fn();
  return {
    OAuth2Client: jest.fn().mockImplementation(() => ({
      verifyIdToken: mocks.verifyIdToken,
    })),
  };
});

import { handleGoogleAuth } from "../src/modules/auth/google";

describe("handleGoogleAuth", () => {
  let req: any;
  let res: any;
  let next: jest.Mock;

  beforeEach(() => {
    req = { body: {} };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
    next = jest.fn();
    mocks.verifyIdToken!.mockReset();
  });

  it("should return 400 if idToken is missing", async () => {
    await handleGoogleAuth(req, res, next);
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: "Missing ID Token" });
  });

  it("should return 401 if token verification fails", async () => {
    req.body.idToken = "fake-token";
    mocks.verifyIdToken!.mockRejectedValue(new Error("fail"));

    await handleGoogleAuth(req, res, next);

    expect(mocks.verifyIdToken).toHaveBeenCalledWith({
      idToken: "fake-token",
      audience: "test-client-id",
    });
    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ error: "Token verification failed" });
  });

  it("should return user info if token is valid", async () => {
    req.body.idToken = "valid-token";
    mocks.verifyIdToken!.mockResolvedValue({
      getPayload: () => ({ sub: "user123", email: "test@example.com" }),
    });

    await handleGoogleAuth(req, res, next);

    expect(mocks.verifyIdToken).toHaveBeenCalledWith({
      idToken: "valid-token",
      audience: "test-client-id",
    });
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        token: expect.any(String),
        user: expect.objectContaining({
          email: "test@example.com"
        })
      })
    );
  });

  it("should return 401 if payload is null", async () => {
    req.body.idToken = "valid-token";
    mocks.verifyIdToken!.mockResolvedValue({
      getPayload: () => null,
    });

    await handleGoogleAuth(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ error: "Token verification failed" });
  });
});