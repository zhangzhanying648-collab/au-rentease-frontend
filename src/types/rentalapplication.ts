import type {Property} from "./property.ts";

export interface RentalApplication {
    id: number;
    property: Property;
    userEmail: string;
    leaseTermMonths: number;
    moveInDate: string;
    status: string;
    createdAt?: string;
}