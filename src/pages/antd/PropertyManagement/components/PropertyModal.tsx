import {Form, Input, InputNumber, type InputNumberProps, message, Modal, Select} from 'antd';
import TextArea from "antd/es/input/TextArea";
import ImageUploader from "./ImageUploader.tsx";
import {useEffect} from "react";
import api from "../../../../services/api.ts";
import type {PropertyResponseVo} from "../../../../types/PropertyResponseVo.ts";


interface PropertyModalProps {
    visible: boolean;
    onCancel: () => void;
    onSuccess: () => void; // 提交成功后的回调，通知父组件刷新
    record?: PropertyResponseVo;          // 如果有值就是编辑模式，没值就是新增模式
}

//record是PropertyResponseVo类型
export const PropertyModal = ({ visible, onCancel, onSuccess, record }: PropertyModalProps) => {
    const [form] = Form.useForm();

    useEffect(() => {
        if(visible){
            if(record&&record.property){
                // 🌟 1. 初始化回显：房源信息 + 对应的多张图片 keys 一起塞进表单
                form.setFieldsValue({
                    ...record.property,
                    imageObjectKeys: record.imageObjectKeys || [] // 绑定图片数组
                });
            }else{
                form.resetFields();
                form.setFieldsValue({
                    propertyType: 'Apartment',
                    pricePerWeek: 600,
                    status: 'AVAILABLE',
                    bedrooms: 1,
                    bathrooms: 1,
                    carSpaces: 1,
                    imageObjectKeys: [] // 新增时初始为空数组
                });
            }
        }
    }, [visible,record,form]);

    // 监听 record 变化，自动回填表单（编辑）或重置表单（新增）
    // 实际开发中也可以利用 Modal 的 destroyOnClose 属性
    const handleOk = async () => {
        try {
            // 🌟 2. 这里的 values 拿到的结构直接包含了所有表单项以及 imageObjectKeys: string[]
            const values = await form.validateFields();
            console.log("验证通过，获取到的表单数据 values 为:", values);

            // 调用 API 保存数据 (values)

            if (record&&record.property&&record.property.id) {
                // 【编辑模式】
                const propertyId = record.property.id;
                const updatePayload={id:propertyId,...values};
                // 呼叫后端更新接口，例如：
                await api.put(`/properties/${propertyId}`, updatePayload);
                message.success(`房源 [#${propertyId}] 资产包更新成功！`);
            } else {
                // 【新增模式】
                // 直接把表单收集到的 values 丢给后端即可
                // 呼叫后端创建接口，例如：await api.post('/properties', formData);
                await api.post('/properties/create', values);
                message.success("全新房源资产成功录入并上架！");
            }
            onSuccess(); // 成功后调用父组件传进来的方法
        } catch (err) {
            console.log("房源持久化保存失败", err);
            alert("房源持久化保存战败，请检查后端 API 状态");
        }
        // ...
    };

    const formatter: InputNumberProps<number>['formatter'] = (value) => {
        const [start, end] = `${value}`.split('.') || [];
        const v = `${start}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
        return `$ ${end ? `${v}.${end}` : `${v}`}`;
    };

    const sharedProps = {
        mode: 'spinner' as const,
        min: 1,
        max: 100,
        defaultValue: 1,
        // onChange,
        style: { width: 150 },
    };

    // 🌟 3. 核心交接棒：当 ImageUploader 内部图片发生变动时，将最新完整的 keys 数组同步更新到 Form 状态中
    const handleS3UploadComplete = (objectKeys: string[]) => {
        form.setFieldsValue({
            imageObjectKeys: objectKeys
        });
    };


    return (
        <Modal title={record&&record.property ? "编辑房源" : "新增房源"} open={visible} onOk={handleOk} onCancel={onCancel}>
            <Form form={form}>

                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">📸 房源实景资产上传 (S3 直连)</label>
                {/* 🌟 4. 这里的 currentKey 依然把当前的记录安全塞进去供子组件回显 */}
                <ImageUploader
                    currentKey={record || null}
                    onUploadComplete={handleS3UploadComplete}
                />

                {/* 🌟 5. 隐藏表单项：用来装载最终要发送给后端的字符串数组 imageObjectKeys */}
                <Form.Item name="imageObjectKeys" style={{ display: 'none' }}>
                    <Input />
                </Form.Item>

                <Form.Item name="title" label="Title" rules={[{ required: true }]}>
                    <Input />
                </Form.Item>
                <Form.Item name="propertyType" label="PropertyType" rules={[{ required: true }]}>
                        <Select
                            defaultValue="Apartment"
                            style={{ width: 150 }}
                            options={[
                                { value: 'House', label: 'House' },
                                { value: 'Townhouse', label: 'Townhouse' },
                                { value: 'Apartment', label: 'Apartment' },
                                { value: 'Studio', label: 'Studio', disabled: true },
                            ]}
                        />
                </Form.Item>

                <Form.Item name="pricePerWeek" label="PricePerWeek" rules={[{ required: true }]}>
                    <InputNumber<number>
                        defaultValue={600}
                        formatter={formatter}
                        parser={(value) => value?.replace(/\$\s?|(,*)/g, '') as unknown as number}
                        // onChange={onChange}
                    />
                </Form.Item>
                <Form.Item name="streetAddress" label="Street" rules={[{ required: true }]}>
                    <Input />
                </Form.Item>
                <Form.Item name="suburb" label="Suburb" rules={[{ required: true }]}>
                    <Input />
                </Form.Item>
                <Form.Item name="state" label="State" rules={[{ required: true }]}>
                    <Input />
                </Form.Item>
                <Form.Item name="postcode" label="Postcode" rules={[{ required: true }]}>
                    <Input />
                </Form.Item>

                <Form.Item name="bedrooms" label="Bedrooms" rules={[{ required: true }]}>
                    <InputNumber {...sharedProps} placeholder="Outlined" />
                </Form.Item>
                <Form.Item name="bathrooms" label="Bathrooms" rules={[{ required: true }]}>
                    <InputNumber {...sharedProps} placeholder="Outlined" />
                </Form.Item>
                <Form.Item name="carSpaces" label="CarSpaces" rules={[{ required: true }]}>
                    <InputNumber {...sharedProps} placeholder="Outlined" />
                </Form.Item>
                <Form.Item name="status" label="Status" rules={[{ required: true }]}>
                        <Select
                            defaultValue="AVAILABLE"
                            style={{ width: 150 }}
                            options={[
                                { value: 'AVAILABLE', label: 'AVAILABLE' },
                                { value: 'RENTED', label: 'RENTED' },
                                { value: 'MAINTENANCE', label: 'MAINTENANCE' },
                            ]}
                        />
                </Form.Item>
                <Form.Item name="description" label="Description" rules={[{ required: true }]}>
                    <TextArea rows={5} placeholder="maxLength is 1000" maxLength={1000} showCount/>
                </Form.Item>
            </Form>
        </Modal>
    );
};