import { useState } from "react";

export interface Product{
    name: string;
    price: number;
    category: string;
    isAvailable: boolean
}

interface AddProductFormData {
    onAddProduct: (newProduct:Product) => void;
}

export default function AddProductForm({onAddProduct}: AddProductFormData) {
    const[name, setName] = useState("");
    const[price, setPrice] = useState(0);

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        onAddProduct({
            name:name,
            price:price,
            category:"Toys",
            isAvailable:true,
        });
    };

    return (
        <form onSubmit={handleSubmit}>
            <input value={name} onChange={e=>setName(e.target.value)} placeholder="商品名称" />
            <input  value={price} onChange={e=>setPrice(Number(e.target.value))} placeholder={"价格"}/>
            <button type="submit">Add</button>
        </form>
    )
}
