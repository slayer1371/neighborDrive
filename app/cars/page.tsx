'use client';

import { useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { CarCard } from '@/components/car-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Search, SlidersHorizontal, ChevronLeft, ChevronRight } from 'lucide-react';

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

interface PaginationData {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
}

export default function CarsPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    
    const [cars, setCars] = useState<Car[]>([]);
    const [pagination, setPagination] = useState<PaginationData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [showFilters, setShowFilters] = useState(false);
    
    // Filter states
    const [makeFilter, setMakeFilter] = useState(searchParams.get('make') || '');
    const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '');
    const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
    const [currentPage, setCurrentPage] = useState(parseInt(searchParams.get('page') || '1'));

    // Fetch cars
    useEffect(() => {
        const fetchCars = async () => {
            setLoading(true);
            setError(null);
            
            try {
                const queryParams = new URLSearchParams();
                if (makeFilter) queryParams.append('make', makeFilter);
                if (minPrice) queryParams.append('minPrice', minPrice);
                if (maxPrice) queryParams.append('maxPrice', maxPrice);
                queryParams.append('page', currentPage.toString());

                const response = await fetch(`/api/cars?${queryParams}`);
                
                if (!response.ok) {
                    throw new Error('Failed to fetch cars');
                }
                
                const data = await response.json();
                setCars(data.cars);
                setPagination(data.pagination);
            } catch (err) {
                setError(err instanceof Error ? err.message : 'An error occurred');
                console.error('Error fetching cars:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchCars();
    }, [makeFilter, minPrice, maxPrice, currentPage]);

    const handleApplyFilters = () => {
        setCurrentPage(1);
        
        // Update URL with filters
        const queryParams = new URLSearchParams();
        if (makeFilter) queryParams.append('make', makeFilter);
        if (minPrice) queryParams.append('minPrice', minPrice);
        if (maxPrice) queryParams.append('maxPrice', maxPrice);
        
        router.push(`/cars?${queryParams}`);
        setShowFilters(false);
    };

    const handleResetFilters = () => {
        setMakeFilter('');
        setMinPrice('');
        setMaxPrice('');
        setCurrentPage(1); 
        router.push('/cars');
    };

    const goToPage = (page: number) => {
        if (page >= 1 && page <= (pagination?.totalPages || 1)) {
            setCurrentPage(page);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50 py-8 px-4 md:px-8">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-4xl font-bold text-gray-900 mb-2">
                        Browse Available Cars
                    </h1>
                    <p className="text-gray-600">
                        Find the perfect car for your next adventure
                    </p>
                </div>

                {/* Search & Filter Bar */}
                <Card className="mb-6 p-4">
                    <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center">
                        <div className="flex-1 relative">
                            <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                            <Input
                                type="text"
                                placeholder="Search by make (e.g., Toyota, Honda)"
                                value={makeFilter}
                                onChange={(e) => setMakeFilter(e.target.value)}
                                className="pl-10 h-10"
                            />
                        </div>
                        
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setShowFilters(!showFilters)}
                            className="gap-2 cursor-pointer"
                        >
                            <SlidersHorizontal className="w-4 h-4" />
                            Filters
                            {(makeFilter || minPrice || maxPrice) && (
                                <span className="inline-flex items-center justify-center w-5 h-5 text-xs font-semibold text-white bg-orange-500 rounded-full">
                                    {[makeFilter, minPrice, maxPrice].filter(Boolean).length}
                                </span>
                            )}
                        </Button>
                    </div>

                    {/* Expanded Filters */}
                    {showFilters && (
                        <div className="mt-4 pt-4 border-t border-gray-200 grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Min Price ($/day)
                                </label>
                                <Input
                                    type="number"
                                    placeholder="0"
                                    value={minPrice}
                                    onChange={(e) => setMinPrice(e.target.value)}
                                    min="0"
                                />
                            </div>
                            
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Max Price ($/day)
                                </label>
                                <Input
                                    type="number"
                                    placeholder="1000"
                                    value={maxPrice}
                                    onChange={(e) => setMaxPrice(e.target.value)}
                                    min="0"
                                />
                            </div>

                            <div className="flex items-end gap-2">
                                <Button
                                    onClick={handleApplyFilters}
                                    className="flex-1 bg-linear-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 cursor-pointer"
                                >
                                    Apply Filters
                                </Button>
                                <Button
                                    onClick={handleResetFilters}
                                    variant="outline"
                                    className="flex-1 cursor-pointer"
                                >
                                    Reset
                                </Button>
                            </div>
                        </div>
                    )}
                </Card>

                {/* Loading State */}
                {loading && (
                    <div className="flex justify-center items-center py-16">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
                    </div>
                )}

                {/* Error State */}
                {error && (
                    <Card className="p-6 bg-red-50 border-red-200 mb-6">
                        <p className="text-red-800 font-medium">Error loading cars</p>
                        <p className="text-red-600 text-sm mt-1">{error}</p>
                    </Card>
                )}

                {/* Empty State */}
                {!loading && cars.length === 0 && (
                    <Card className="p-8 text-center">
                        <p className="text-gray-500 text-lg mb-2">No cars found</p>
                        <p className="text-gray-400 text-sm mb-4">
                            Try adjusting your filters or search criteria
                        </p>
                        <Button
                            onClick={handleResetFilters}
                            variant="outline"
                            className='cursor-pointer'
                        >
                            Reset Filters
                        </Button>
                    </Card>
                )}

                {/* Cars Grid */}
                {!loading && cars.length > 0 && (
                    <>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                            {cars.map((car) => (
                                <CarCard key={car.id} {...car} />
                            ))}
                        </div>

                        {/* Pagination */}
                        {pagination && pagination.totalPages > 1 && (
                            <div className="flex justify-center items-center gap-2 mt-12">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className='cursor-pointer'
                                    onClick={() => goToPage(currentPage - 1)}
                                    disabled={currentPage === 1}
                                >
                                    <ChevronLeft className="w-4 h-4" />
                                </Button>

                                <div className="flex gap-1">
                                    {Array.from({ length: pagination.totalPages }, (_, i) => i + 1)
                                        .filter(page => {
                                            // Show first, last, and pages near current
                                            return (
                                                page === 1 ||
                                                page === pagination.totalPages ||
                                                (page >= currentPage - 1 && page <= currentPage + 1)
                                            );
                                        })
                                        .map((page, idx, arr) => (
                                            <div key={page}>
                                                {idx > 0 && arr[idx - 1] !== page - 1 && (
                                                    <span className="px-2 py-1 text-gray-400">...</span>
                                                )}
                                                <Button
                                                    variant={page === currentPage ? 'default' : 'outline'}
                                                    size="sm"
                                                    onClick={() => goToPage(page)}
                                                    className={`{page === currentPage ? 'bg-orange-500 hover:bg-orange-600' : ''} cursor-pointer`}
                                                >
                                                    {page}
                                                </Button>
                                            </div>
                                        ))}
                                </div>

                                <Button
                                    variant="outline"
                                    size="sm"
                                    className='cursor-pointer'
                                    onClick={() => goToPage(currentPage + 1)}
                                    disabled={currentPage === pagination.totalPages}
                                >
                                    <ChevronRight className="w-4 h-4" />
                                </Button>
                            </div>
                        )}

                        {/* Results Summary */}
                        <div className="text-center mt-8 text-gray-600 text-sm">
                            Showing {cars.length} of {pagination?.total} cars
                            {(makeFilter || minPrice || maxPrice) && ' (filtered)'}
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
