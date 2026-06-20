import { Table, Tag, Space, Button } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import type {Property} from "../../types/property.ts";

export default function AssetTable({items}: {items: Property[]}) {
    const columns: ColumnsType<Property> = [
        { title: '资产 ID', dataIndex: 'id', key: 'id',width:90, fixed: 'left' },
        { title: '物业名称', dataIndex: 'title', key: 'title', render: (text) => <a>{text}</a> ,width:100, fixed: 'left' },
        { title: '类型', dataIndex: 'propertyType', key: 'propertyType' },
        { title: '周租金 (AUD)', dataIndex: 'pricePerWeek', key: 'pricePerWeek', sorter: (a, b) => a.pricePerWeek - b.pricePerWeek },
        { title: 'street', dataIndex: 'streetAddress', key: 'streetAddress'},
        { title: 'suburb', dataIndex: 'suburb', key: 'suburb' },
        { title: 'state', dataIndex: 'state', key: 'state' },
        { title: 'postcode', dataIndex: 'postcode', key: 'postcode' },
        { title: 'bedrooms', dataIndex: 'bedrooms', key: 'bedrooms' },
        { title: 'bathrooms', dataIndex: 'bathrooms', key: 'bathrooms' },
        { title: 'carSpaces', dataIndex: 'carSpaces', key: 'carSpaces' },
        { title: 'createdAt', dataIndex: 'createdAt', key: 'createdAt' },
        { title: 'description', dataIndex: 'description', key: 'description',width: 200 },

        {
            title: '状态标识',
            dataIndex: 'status',
            key: 'status',
            render: (status: string) => (
                <Tag color={status === 'AVAILABLE' ? 'green' : 'volcano'}>
                        {status?status.toUpperCase():"UNKNOWN"}
                </Tag>

            ),
        },
        {
            title: '动作流',
            key: 'action',
            render: (_, record) => (
                <Space size="middle">
                    <Button type="link" onClick={() => console.log(`编辑资产: ${record.id}`)}>编辑</Button>
                </Space>
            ),
            fixed: 'right',
            width:100
        },
    ];

    return (
        <Table<Property>
        columns={columns}
        dataSource={items}
        rowKey="id"
        pagination={{ pageSize: 20 }}
        scroll={{x:'max-content',y:600}} />
    );
}