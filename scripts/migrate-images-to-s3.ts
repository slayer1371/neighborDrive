import { prisma } from "@/lib/prisma";
import { uploadToS3 } from "@/lib/s3-upload";

async function migrateImagesToS3() {
  console.log("🚀 Starting image migration to S3...\n");

  try {
    // Migrate CarListing images
    console.log("📦 Migrating CarListing images...");
    const carListingImages = await prisma.carImage.findMany();
    let carCount = 0;

    for (const image of carListingImages) {
      try {
        // Check if already S3 URL (skip if already migrated)
        if (image.imageUrl.startsWith("http")) {
          if (image.imageUrl.includes("s3") || image.imageUrl.includes("cloudfront")) {
            console.log(`⏭️  Skipping already migrated: ${image.id}`);
            continue;
          }

          // If it's an external URL, skip (user might want to re-upload)
          console.log(`⏭️  Skipping external URL: ${image.id}`);
          continue;
        }

        // Handle base64 images
        if (image.imageUrl.startsWith("data:image")) {
          // Extract base64 data
          const base64Data = image.imageUrl.split(",")[1];
          if (!base64Data) {
            console.log(`❌ Invalid base64 for image ${image.id}`);
            continue;
          }

          // Convert base64 to buffer
          const buffer = Buffer.from(base64Data, "base64");

          // Determine content type
          const contentType = image.imageUrl.includes("png")
            ? "image/png"
            : image.imageUrl.includes("jpeg")
              ? "image/jpeg"
              : "image/jpeg";

          // Upload to S3
          const s3Url = await uploadToS3({
            folder: "car-listings",
            fileName: `car-image-${image.id}.jpg`,
            fileBuffer: buffer,
            contentType,
            metadata: {
              migratedAt: new Date().toISOString(),
              originalId: image.id,
            },
          });

          // Update database
          await prisma.carListing.update({
            where: { id: image.id },
            data: { imageUrl: s3Url },
          });

          carCount++;
          console.log(`✅ Migrated car image ${carCount}/${carListingImages.length}`);
        }
      } catch (error) {
        console.error(`❌ Error migrating car image ${image.id}:`, error);
      }
    }

    console.log(`\n✅ CarListing migration complete: ${carCount} images migrated\n`);

    // Migrate DamageReport images
    console.log("📦 Migrating DamageReport images...");
    const damageReportImages = await prisma.damageImage.findMany();
    let damageCount = 0;

    for (const image of damageReportImages) {
      try {
        // Check if already S3 URL
        if (image.imageUrl.startsWith("http")) {
          if (image.imageUrl.includes("s3") || image.imageUrl.includes("cloudfront")) {
            console.log(`⏭️  Skipping already migrated: ${image.id}`);
            continue;
          }
          console.log(`⏭️  Skipping external URL: ${image.id}`);
          continue;
        }

        // Handle base64 images
        if (image.imageUrl.startsWith("data:image")) {
          const base64Data = image.imageUrl.split(",")[1];
          if (!base64Data) {
            console.log(`❌ Invalid base64 for image ${image.id}`);
            continue;
          }

          const buffer = Buffer.from(base64Data, "base64");

          const contentType = image.imageUrl.includes("png")
            ? "image/png"
            : image.imageUrl.includes("jpeg")
              ? "image/jpeg"
              : "image/jpeg";

          const s3Url = await uploadToS3({
            folder: "damage-reports",
            fileName: `damage-image-${image.id}.jpg`,
            fileBuffer: buffer,
            contentType,
            metadata: {
              migratedAt: new Date().toISOString(),
              originalId: image.id,
            },
          });

          await prisma.damageImage.update({
            where: { id: image.id },
            data: { imageUrl: s3Url },
          });

          damageCount++;
          console.log(`✅ Migrated damage image ${damageCount}/${damageReportImages.length}`);
        }
      } catch (error) {
        console.error(`❌ Error migrating damage image ${image.id}:`, error);
      }
    }

    console.log(`\n✅ DamageReport migration complete: ${damageCount} images migrated\n`);

    // Migrate User profile images
    console.log("📦 Migrating User profile images...");
    const usersWithImages = await prisma.user.findMany({
      where: {
        image: {
          not: null,
        },
      },
    });
    let userCount = 0;

    for (const user of usersWithImages) {
      try {
        if (!user.image) continue;

        // Check if already S3 URL
        if (user.image.startsWith("http")) {
          if (user.image.includes("s3") || user.image.includes("cloudfront")) {
            console.log(`⏭️  Skipping already migrated user: ${user.id}`);
            continue;
          }
          console.log(`⏭️  Skipping external URL for user: ${user.id}`);
          continue;
        }

        // Handle base64 images
        if (user.image.startsWith("data:image")) {
          const base64Data = user.image.split(",")[1];
          if (!base64Data) {
            console.log(`❌ Invalid base64 for user ${user.id}`);
            continue;
          }

          const buffer = Buffer.from(base64Data, "base64");

          const contentType = user.image.includes("png")
            ? "image/png"
            : user.image.includes("jpeg")
              ? "image/jpeg"
              : "image/jpeg";

          const s3Url = await uploadToS3({
            folder: "user-profiles",
            fileName: `user-profile-${user.id}.jpg`,
            fileBuffer: buffer,
            contentType,
            metadata: {
              migratedAt: new Date().toISOString(),
              userId: user.id,
            },
          });

          await prisma.user.update({
            where: { id: user.id },
            data: { image: s3Url },
          });

          userCount++;
          console.log(`✅ Migrated user profile ${userCount}/${usersWithImages.length}`);
        }
      } catch (error) {
        console.error(`❌ Error migrating user profile ${user.id}:`, error);
      }
    }

    console.log(`\n✅ User profile migration complete: ${userCount} profiles migrated\n`);

    console.log("🎉 All migrations complete!");
    console.log(`
Summary:
  - CarListing images: ${carCount} migrated
  - DamageReport images: ${damageCount} migrated
  - User profiles: ${userCount} migrated
  - Total: ${carCount + damageCount + userCount} images
    `);
  } catch (error) {
    console.error("❌ Migration failed:", error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

migrateImagesToS3();
