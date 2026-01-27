import { PutObjectCommand } from "@aws-sdk/client-s3";
import { s3Client } from "./s3";

interface S3UploadOptions {
  folder: "damage-reports" | "car-listings" | "user-profiles";
  fileName: string;
  fileBuffer: Buffer;
  contentType: string;
  metadata?: Record<string, string>;
}

export async function uploadToS3({
  folder,
  fileName,
  fileBuffer,
  contentType,
  metadata = {},
}: S3UploadOptions): Promise<string> {
  if (!process.env.AWS_S3_BUCKET_NAME) {
    throw new Error("AWS_S3_BUCKET_NAME is not set");
  }

  // Generate unique key with timestamp and folder structure
  const timestamp = Date.now();
  const randomId = Math.random().toString(36).substring(2, 8);
  const key = `${folder}/${timestamp}-${randomId}-${fileName}`;

  try {
    const command = new PutObjectCommand({
      Bucket: process.env.AWS_S3_BUCKET_NAME,
      Key: key,
      Body: fileBuffer,
      ContentType: contentType,
      Metadata: metadata,
      // Set expiration for automatic cleanup
      Expires: new Date(Date.now() + parseInt(process.env.S3_IMAGE_EXPIRATION_DAYS || "90") * 24 * 60 * 60 * 1000),
    });

    await s3Client.send(command);

    // Return CloudFront URL instead of S3 direct URL
    const cloudFrontDomain = process.env.CLOUDFRONT_DOMAIN;
    const cdnUrl = cloudFrontDomain 
      ? `https://${cloudFrontDomain}/${key}`
      : `https://${process.env.AWS_S3_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`;
    
    console.log(`✅ File uploaded to S3 and cached on CloudFront: ${cdnUrl}`);
    return cdnUrl;
  } catch (error) {
    console.error("❌ S3 upload error:", error);
    throw new Error(`Failed to upload file to S3: ${error instanceof Error ? error.message : "Unknown error"}`);
  }
}
