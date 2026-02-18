import { Storage } from "@google-cloud/storage";
import { Request, Response } from "express";

export const uploadFile = async (req: Request, res: Response) => {
  let fileData: Express.Multer.File;
  let fileName: string;
  try {
    const body = req.body;
    const file: Express.Multer.File = req.file!;
    if (!file || !body.fileName) {
      res.status(400).json({ error: "File and fileName are required" });
      return;
    }

    fileData = file;
    fileName = body.fileName;
  } catch (error) {
    console.error("Error uploading file:", error);
    res.status(500).json({ error: "Failed to upload file" });
    return;
  }

  const raw = process.env.GCP_SERVICE_ACCOUNT_JSON!;
  const creds = JSON.parse(Buffer.from(raw, "base64").toString("utf8"));
  const storage = new Storage({ credentials: creds });

  const bucket = storage.bucket("apac-multimedia");
  const gcsFile = bucket.file(fileName);

  try {
    await gcsFile.save(fileData.buffer, {
      metadata: {
        contentType: fileData.mimetype,
      },
      resumable: false,
    });
  } catch (error) {
    console.error("Error accessing GCS bucket:", error);
    res.status(500).json({ error: "Failed to access GCS bucket" });
    return;
  }
  console.log(`${fileName} uploaded to ${bucket.name}`);
  res.status(200).json({ message: `File uploaded successfully` });
};
