export interface PropertySearchCriteria {
    suburb?: string;       // 基础地理筛选
    state?: string;        // 基础地理筛选
    minPrice?: number;     // 租金范围筛选
    maxPrice?: number;     // 租金范围筛选
    minBedrooms?: number;  // 房屋配置筛选
    maxBedrooms?: number;  // 房屋配置筛选
    propertyType?: 'house' | 'townhouse' | 'apartment' | 'studio'; // 房源类型限制
    [key: string]: unknown; // 💡 允许动态扩展，完美兼容 Object.entries 的安全类型
}