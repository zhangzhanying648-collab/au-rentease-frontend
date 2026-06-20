
export interface PropertySaveDto {
    title: string;
    propertyType: string;
    pricePerWeek: number; // Java 的 BigDecimal 在前端统一为 number
    bedrooms: number;     // Java Integer -> number
    bathrooms: number;    // Java Double -> number
    carSpaces: number;    // Java Integer -> number
    streetAddress: string;
    suburb: string;
    state: string;
    postcode: string;
    status: 'AVAILABLE' | 'RENTED' | 'MAINTENANCE';
    description: string;
    imageObjectKeys: string[]; // Java List<String> -> JS 字符串数组
}