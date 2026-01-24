import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database with test data...");

  // 1. Get the userId from environment variable or use this one
  const userId = process.env.SEED_USER_ID || "YOUR_USER_ID_HERE";

  // 2. Verify the user exists
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) {
    console.error(`❌ User with ID "${userId}" not found!`);
    console.log("Please set SEED_USER_ID environment variable or update the userId in the seed file.");
    process.exit(1);
  }

  console.log(`✓ Found user: ${user.email} (ID: ${user.id})`);

  // 2. Define car listings data
  const cars = [
    {
      make: "Toyota",
      model: "Camry",
      year: 2022,
      licensePlate: "CAM2022",
      vin: "4T1BF1AK5CU123456",
      color: "Silver",
      fuelType: "Hybrid",
      transmission: "Automatic",
      mileage: 25000,
      pricePerDay: 65,
      capacity: 5,
      features: ["GPS", "Backup Camera", "Apple CarPlay", "Bluetooth"],
      description: "Reliable and fuel-efficient hybrid sedan perfect for daily commute or longer trips.",
      images: [
        "https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?w=800&h=600&fit=crop",
        "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800&h=600&fit=crop",
      ],
    },
    {
      make: "Honda",
      model: "CR-V",
      year: 2023,
      licensePlate: "CRV2023",
      vin: "2HRCF80535H123456",
      color: "Blue",
      fuelType: "Gasoline",
      transmission: "Automatic",
      mileage: 12000,
      pricePerDay: 75,
      capacity: 5,
      features: ["AWD", "Sunroof", "Heated Seats", "Adaptive Cruise Control"],
      description: "Spacious SUV ideal for family trips or weekend getaways. Great handling and comfort.",
      images: [
        "https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?w=800&h=600&fit=crop",
        "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800&h=600&fit=crop",
      ],
    },
    {
      make: "Tesla",
      model: "Model 3",
      year: 2023,
      licensePlate: "TSL3023",
      vin: "5YJ3E1EA5LF123456",
      color: "Pearl White",
      fuelType: "Electric",
      transmission: "Automatic",
      mileage: 8000,
      pricePerDay: 95,
      capacity: 5,
      features: ["Autopilot", "Supercharging", "Glass Roof", "Premium Sound"],
      description: "Cutting-edge electric vehicle with incredible performance. Low maintenance and eco-friendly.",
      images: [
        "https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?w=800&h=600&fit=crop",
        "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800&h=600&fit=crop",
      ],
    },
    {
      make: "Ford",
      model: "Mustang",
      year: 2022,
      licensePlate: "MUST22",
      vin: "1FATP8FF5N5123456",
      color: "Red",
      fuelType: "Gasoline",
      transmission: "Automatic",
      mileage: 35000,
      pricePerDay: 110,
      capacity: 4,
      features: ["Sports Exhaust", "Premium Stereo", "Leather Seats", "Alloy Wheels"],
      description: "Iconic American muscle car. Perfect for those seeking thrilling drives and turning heads.",
      images: [
        "https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?w=800&h=600&fit=crop",
        "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800&h=600&fit=crop",
      ],
    },
    {
      make: "Nissan",
      model: "Rogue",
      year: 2021,
      licensePlate: "ROG2021",
      vin: "5N1AT3AE3MC123456",
      color: "Black",
      fuelType: "Gasoline",
      transmission: "Automatic",
      mileage: 42000,
      pricePerDay: 55,
      capacity: 5,
      features: ["Backup Camera", "Bluetooth", "Remote Start", "USB Ports"],
      description: "Budget-friendly SUV with good cargo space. Ideal for airport pickups or family outings.",
      images: [
        "https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?w=800&h=600&fit=crop",
        "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800&h=600&fit=crop",
      ],
    },
    {
      make: "BMW",
      model: "3 Series",
      year: 2023,
      licensePlate: "BMW3023",
      vin: "WBADT43452G123456",
      color: "Gray",
      fuelType: "Gasoline",
      transmission: "Automatic",
      mileage: 5000,
      pricePerDay: 120,
      capacity: 5,
      features: ["Sport Package", "Panoramic Roof", "Leather Interior", "iDrive System"],
      description: "Luxury sedan with premium features and excellent performance. Perfect for business trips.",
      images: [
        "https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?w=800&h=600&fit=crop",
        "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800&h=600&fit=crop",
      ],
    },
    {
      make: "Chevrolet",
      model: "Bolt EV",
      year: 2022,
      licensePlate: "BOLT22",
      vin: "1G1FW6S04L4123456",
      color: "Yellow",
      fuelType: "Electric",
      transmission: "Automatic",
      mileage: 18000,
      pricePerDay: 70,
      capacity: 5,
      features: ["Fast Charging", "Mobile Connectivity", "Regenerative Braking", "Advanced Safety"],
      description: "Affordable electric hatchback with impressive range. Great for city driving and eco-conscious renters.",
      images: [
        "https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?w=800&h=600&fit=crop",
        "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800&h=600&fit=crop",
      ],
    },
    {
      make: "Mazda",
      model: "CX-5",
      year: 2023,
      licensePlate: "CX5023",
      vin: "JM2BL2SAXH0123456",
      color: "Red",
      fuelType: "Gasoline",
      transmission: "Automatic",
      mileage: 6000,
      pricePerDay: 68,
      capacity: 5,
      features: ["All-Wheel Drive", "Power Liftgate", "Keyless Entry", "Blind Spot Monitoring"],
      description: "Stylish and fun-to-drive compact SUV. Great fuel economy with modern design.",
      images: [
        "https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?w=800&h=600&fit=crop",
        "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800&h=600&fit=crop",
      ],
    },
  ];
  
  // 3. Create car listings
  for(const carData of cars) {
    const {images, ...carDataWithoutImages} = carData;

    const car = await prisma.carListing.upsert({
      where: { licensePlate: carData.licensePlate },
      update: {},
      create: {
        ...carDataWithoutImages,
        ownerId: userId,
        isAvailable: true,
      },
    })
    console.log(`✓ Car created: ${car.year} ${car.make} ${car.model}`);

    //4. create car images
    for(const imageUrl of images) {
      await prisma.carImage.create({
        data : {
          carListingId: car.id,
          imageUrl,
          altText: `${car.year} ${car.make} ${car.model}`,
        }
      })
    }
    console.log(
      `  └─ Added ${carData.images.length} images for ${car.make} ${car.model}`
    );
  }

  console.log("✅ Database seeding completed!");
}

main()
  .catch((e) => {
    console.error("❌ Seeding failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });