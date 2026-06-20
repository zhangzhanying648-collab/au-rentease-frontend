export interface Property {
    id: number;
    title: string;
    propertyType: 'house'|'townhouse'|'apartment'|'Studio';
    pricePerWeek: number;
    streetAddress: string;
    suburb: string;
    state: string;             // NSW, QLD, VIC 等
    postcode: string;
    bedrooms: number;
    bathrooms: number;
    carSpaces: number;         // 💡 Spring 自动将 car_spaces 转为 carSpaces
    status: 'AVAILABLE' | 'RENTED' | 'MAINTENANCE';
    createdAt?: string;        // 🚀 对齐 created_at -> createdAt (可选)
    // imageUrl?: string;         // 允许前端先用虚拟图或占位图渲染
    description?: string; //
}