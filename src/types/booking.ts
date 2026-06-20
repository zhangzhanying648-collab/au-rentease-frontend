import type {Property} from "./property.ts";

export interface Booking {
    id: number;
    userEmail: string;
    bookingDate: string;
    status: string;
    createdAt?: string;
    property: Property;
}