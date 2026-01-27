import Allcars from "@/components/all-cars";
import { Suspense } from "react";

export default function CarsPage() {
    return (
        <Suspense fallback={<div>Loading cars...</div>}>
            <Allcars />
        </Suspense>
    )
}