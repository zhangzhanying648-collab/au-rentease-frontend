import {useState} from "react";

import {message} from "antd";
import type {Property} from "../../types/property.ts";

const initialFormState :Omit<Property,'id'>= {
    title: "",
    propertyType: 'house',      // 🚀 对齐 property_type -> propertyType
    pricePerWeek: 0,      // 🚀 对齐 price_per_week -> pricePerWeek
    streetAddress: "",     // 🚀 对齐 street_address -> streetAddress
    suburb: "",
    state: "",             // NSW, QLD, VIC 等
    postcode: "",
    bedrooms: 0,
    bathrooms: 0,
    carSpaces: 0,         // 💡 Spring 自动将 car_spaces 转为 carSpaces
    status: 'AVAILABLE',
    description: "" //
};

export default function PropertyManager2() {
    const [properties, setProperties] = useState<Property[]>([]);

    const[formData, setFormData] = useState(initialFormState);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        // const name=e.target.name;
        // const value=e.target.value;
        if(name==='pricePerWeek'||name==='bedrooms'||name==='bathrooms'||name==='carSpaces'){
            setFormData({...formData, [name]:Number(value)});
        }else{
            setFormData({...formData, [name]: value});
        }
    }

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();//阻止浏览器自动刷新页面

        const newProperty:Property = {
            ...formData,
            id: 0
        };

        setProperties([...properties, newProperty]);//窗口重绘
        // alert(`成功添加商品${newProduct.name}`);

        message.success(`成功添加商品：${newProperty.title}`);

    };

    return (
        <div>
            <h2>商品管理</h2>
            <form
            onSubmit={handleSubmit}
            className="max-w-md mx-auto bg-white p-6 rounded-xl shadow-md border border-slate-100 flex flex-col gap-4"
        >
            <h3 className="text-xl font-bold text-slate-800 mb-2 border-b pb-2">添加新房产</h3>

            {/* 文本输入项组件化的思路，让结构清晰 */}
            <div className="flex flex-col gap-1">
                <label className="text-sm font-semibold text-slate-600">房产标题</label>
                <input name="title" value={formData.title} onChange={handleChange} placeholder="请输入房产标题"
                       className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 placeholder-slate-400"/>
            </div>

            <div className="flex flex-col gap-1">
                <label className="text-sm font-semibold text-slate-600">房屋类型</label>
                <input name="propertyType" value={formData.propertyType} onChange={handleChange} placeholder="如: 公寓, 别墅"
                       className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 placeholder-slate-400"/>
            </div>

            {/* 数值与地区信息可以并排，节省空间且美观 */}
            <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                    <label className="text-sm font-semibold text-slate-600">每周租金 ($)</label>
                    <input type="number" name="pricePerWeek" value={formData.pricePerWeek || ""} onChange={handleChange} placeholder="价格"
                           className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"/>
                </div>
                <div className="flex flex-col gap-1">
                    <label className="text-sm font-semibold text-slate-600">当前状态</label>
                    <select name="status" value={formData.status} onChange={handleChange}
                            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100">
                        <option value="AVAILABLE">AVAILABLE (可选)</option>
                        <option value="RENTED">RENTED (已租)</option>
                        <option value="MAINTENANCE">MAINTENANCE (维修中)</option>
                    </select>
                </div>
            </div>

            <div className="flex flex-col gap-1">
                <label className="text-sm font-semibold text-slate-600">街道地址</label>
                <input name="streetAddress" value={formData.streetAddress} onChange={handleChange} placeholder="请输入详细街道地址"
                       className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 placeholder-slate-400"/>
            </div>

            {/* 地区三件套 并排 */}
            <div className="grid grid-cols-3 gap-2">
                <div className="flex flex-col gap-1">
                    <label className="text-sm font-semibold text-slate-600">地区 (Suburb)</label>
                    <input name="suburb" value={formData.suburb} onChange={handleChange}
                           className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"/>
                </div>
                <div className="flex flex-col gap-1">
                    <label className="text-sm font-semibold text-slate-600">州 (State)</label>
                    <input name="state" value={formData.state} onChange={handleChange} placeholder="如: NSW"
                           className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"/>
                </div>
                <div className="flex flex-col gap-1">
                    <label className="text-sm font-semibold text-slate-600">邮编</label>
                    <input name="postcode" value={formData.postcode} onChange={handleChange}
                           className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"/>
                </div>
            </div>

            {/* 房屋格局 三件套 并排 */}
            <div className="grid grid-cols-3 gap-2 bg-slate-50 p-3 rounded-lg border border-slate-200">
                <div className="flex flex-col gap-1">
                    <label className="text-xs font-bold text-slate-500">卧室数量</label>
                    <input type="number" name="bedrooms" value={formData.bedrooms || ""} onChange={handleChange}
                           className="w-full border border-slate-300 rounded-md px-2 py-1 text-sm outline-none bg-white focus:border-blue-500"/>
                </div>
                <div className="flex flex-col gap-1">
                    <label className="text-xs font-bold text-slate-500">浴室数量</label>
                    <input type="number" name="bathrooms" value={formData.bathrooms || ""} onChange={handleChange}
                           className="w-full border border-slate-300 rounded-md px-2 py-1 text-sm outline-none bg-white focus:border-blue-500"/>
                </div>
                <div className="flex flex-col gap-1">
                    <label className="text-xs font-bold text-slate-500">车位数量</label>
                    <input type="number" name="carSpaces" value={formData.carSpaces || ""} onChange={handleChange}
                           className="w-full border border-slate-300 rounded-md px-2 py-1 text-sm outline-none bg-white focus:border-blue-500"/>
                </div>
            </div>

            <div className="flex flex-col gap-1">
                <label className="text-sm font-semibold text-slate-600">房产描述</label>
                {/* 这里顺便帮你换成了多行文本框 textarea，比原先的 input 更适合写长句 */}
                <textarea name="description" value={formData.description} onChange={handleChange as any} placeholder="请输入房产的详细描述..." rows={3}
                          className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 placeholder-slate-400 resize-none"/>
            </div>

            <button type="submit"
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 px-4 rounded-lg transition-colors duration-200 shadow-sm mt-2">
                + 添加房产数据
            </button>
        </form>

            <ul>
                {properties.map((p, index) => <li key={index}>{Object.values(p).join(',')}</li>)}
            </ul>
        </div>
    );
}