import request from "supertest";
import express, { Request, Response } from "express";
import multer from "multer";

const mockSave = jest.fn();
jest.mock("@google-cloud/storage", () => {
  return {
    Storage: jest.fn().mockImplementation(() => ({
      bucket: jest.fn().mockReturnValue({
        file: jest.fn().mockReturnValue({
          save: mockSave,
        }),
        name: "apac-multimedia",
      }),
    })),
  };
});

import { uploadFile } from "../src/modules/multimedia/multimedia.controller";

describe("POST /uploadFile", () => {
  let app: express.Express;
  const upload = multer();

  beforeAll(() => {
    app = express();
    app.post("/uploadFile", upload.single("file"), (req: Request, res: Response) => uploadFile(req, res));
    process.env.GCP_PROJECT_ID = "test-project";
    // encode JSON credentials as base64 so controller can decode
    const creds = JSON.stringify({
      client_email: "test@example.com",
      private_key: "-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n",
    });
    process.env.GCP_SERVICE_ACCOUNT_JSON = Buffer.from(creds).toString("base64");
  });

  afterEach(() => {
    mockSave.mockReset();
  });

  it("400 if no file and/or no fileName", async () => {
    // no file & no fileName
    let res = await request(app).post("/uploadFile");
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "File and fileName are required" });

    // file but no fileName
    res = await request(app).post("/uploadFile").attach("file", Buffer.from("hey"), "hey.txt");
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "File and fileName are required" });

    // fileName but no file
    res = await request(app).post("/uploadFile").field("fileName", "foo.txt");
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "File and fileName are required" });
  });

  it("200 on successful upload", async () => {
    mockSave.mockResolvedValueOnce(undefined);

    const res = await request(app)
      .post("/uploadFile")
      .field("fileName", "test.txt")
      .attach("file", Buffer.from("hello world"), "test.txt");

    expect(mockSave).toHaveBeenCalledWith(
      expect.any(Buffer),
      expect.objectContaining({
        metadata: { contentType: "text/plain" },
        resumable: false,
      })
    );
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ message: "File uploaded successfully" });
  });

  it("500 if GCS bucket.save() throws", async () => {
    mockSave.mockRejectedValueOnce(new Error("bucket failure"));

    const res = await request(app)
      .post("/uploadFile")
      .field("fileName", "fail.txt")
      .attach("file", Buffer.from("oops"), "fail.txt");

    expect(res.status).toBe(500);
    expect(res.body).toEqual({ error: "Failed to access GCS bucket" });
  });
});
