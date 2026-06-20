import {useState} from "react";
import AddProductForm, {type Product} from "./AddProductForm.tsx";
import {message} from "antd";

export default function ProductManager(){
    const[products,setProducts]=useState<any[]>([]);

    const handleAddNewProduct = (newProduct: Product):void => {
        setProducts([...products,newProduct]);//窗口重绘
        // alert(`成功添加商品${newProduct.name}`);

        message.success(`成功添加商品：${newProduct.name}`);
    };

    return (
        <div>
            <h2>商品管理</h2>
            <AddProductForm onAddProduct={handleAddNewProduct}/>

            <ul>
                {products.map((product,index) => <li key={index}>{product.name}----{product.price}</li>)}
            </ul>
        </div>
    );
}