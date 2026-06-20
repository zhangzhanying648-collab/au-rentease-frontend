/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}", // 🚀 让 Tailwind 深度扫描 src 下所有组件
    ],
    theme: {
        extend: {
            colors: {
                // 💡 额外加分项：定义 RentEase 专属的澳洲高端地产主色调（深邃墨绿与活力金）
                brand: {
                    primary: '#0B3C2A',   // 类似澳洲高档社区公寓建筑的深墨绿
                    secondary: '#D4AF37', // 优雅的金黄，常用于高亮价格和标签
                }
            }
        },
    },
    plugins: [],
}