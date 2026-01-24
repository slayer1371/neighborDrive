interface CarDetail {
    id: string;
    make: string;
    model: string;
    year: number;
    licensePlate: string;
    vin: string;
    color: string;
    fuelType: string;
    transmission: string;
    mileage: number;
    pricePerDay: number;
    capacity: number;
    features: string[];
    description?: string;
    images: { id: string; imageUrl: string }[];
    owner: {
        id: string;
        name: string | null;
        image: string | null;
        bio?: string;
    };
    reviews: Array<{
        id: string;
        rating: number;
        title?: string;
        comment?: string;
        author: { name: string | null };
        createdAt: string;
    }>;
    isAvailable: boolean;
    createdAt: string;
    updatedAt: string;
}

interface Car {
    id: string;
    make: string;
    model: string;
    year: number;
    color: string;
    fuelType: string;
    transmission: string;
    mileage: number;
    pricePerDay: number;
    capacity: number;
    features: string[];
    description?: string;
    images: { id: string; imageUrl: string }[];
    owner: {
        id: string;
        name: string | null;
        image: string | null;
    };
    reviews: Array<{ rating: number }>;
}

interface CarListing {
    id: string;
    make: string;
    model: string;
    year: number;
    licensePlate: string;
    vin: string;
    color: string;
    fuelType: string;
    transmission: string;
    mileage: number;
    pricePerDay: number;
    capacity: number;
    features: string[];
    description?: string;
    ownerId: string;
    createdAt: string;
    updatedAt: string;
    images: { id: string; imageUrl: string; altText?: string }[];
}

interface UserProfile {
    id: string;
    name: string;
    email: string; 
    phone?: string;
    bio?: string;
    licenseNumber?: string;
    licenseExpiry?: string;
    image?: string;
    createdAt: string;
    updatedAt: string;
}


export type { CarDetail , Car, CarListing, UserProfile };