import {AppstoreOutlined, BarsOutlined, PlusOutlined} from "@ant-design/icons";
// 引入 Radio 组用来实现视图模式的随心切换
import {Button, Radio, Space, Table, Tag, Typography} from 'antd';
import type {ColumnsType} from "antd/es/table";
import {propertyService} from "../../../services/propertyService.ts";
import {PropertyModal} from "./components/PropertyModal.tsx";
import {useEffect, useState} from "react";
import type {PropertyResponseVo} from "../../../types/PropertyResponseVo.ts";
import {ProductCard} from "../../learn/ProductCard.tsx";
// 🌟 核心引入：引入测试过的卡片组件进行矩阵式并网

const { Title } = Typography;

export default function PropertyList() {
    const [properties, setProperties] = useState<PropertyResponseVo[]>([]);
    const [loading, setLoading] = useState<boolean>(true);

    const [modalVisible, setModalVisible] = useState(false);
    const [editingRecord, setEditingRecord] = useState<any>(null);

    // 🌟 核心状态机：控制当前的视图展示模式 ('list' 为传统表格，'card' 为精美卡片矩阵)
    const [viewMode, setViewMode] = useState<'list' | 'card'>('list');

    // 获取房源数据
    const fetchList = async () => {
        console.log("🚀 [PropertyList] 开始拉取当前登录账户名下的异构资产流...");
        try {
            const voData = await propertyService.getMyProperties();
            setProperties(voData);
        } catch (err) {
            console.error("❌ 获取房源列表失败:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchList();
    }, []);

    // 激活“添加新房源”弹窗
    const openAddModal = () => {
        setEditingRecord(null);
        setModalVisible(true);
    };

    // 激活“编辑房源”弹窗
    const openEditModal = (vo: PropertyResponseVo) => {
        setEditingRecord(vo);
        setModalVisible(true);
    };

    // 房源大表单最终递交
    const handleFormSubmit = async () => {
        setModalVisible(false);
        setEditingRecord(null);
        fetchList();
    };

    // 表格列规范
    const columns: ColumnsType<PropertyResponseVo> = [
        { title: '资产 ID', dataIndex: ['property', 'id'], key: 'id', width: 80, fixed: 'left' },
        { title: '资产标题', dataIndex: ['property', 'title'], key: 'title', render: (text) => <a className="font-semibold text-blue-600">{text}</a> },
        { title: '类型', dataIndex: ['property', 'propertyType'], key: 'propertyType', render: (t) => <span className="uppercase font-medium text-xs bg-slate-100 px-2 py-0.5 rounded text-slate-600">{t}</span> },
        {
            title: '周租金 (AUD)',
            dataIndex: ['property', 'pricePerWeek'],
            key: 'pricePerWeek',
            sorter: (a, b) => a.property.pricePerWeek - b.property.pricePerWeek,
            render: (val) => <span className="font-bold text-slate-800">${val?.toFixed(2)}</span>
        },
        { title: 'Street', dataIndex: ['property', 'streetAddress'], key: 'streetAddress' },
        { title: 'Suburb', dataIndex: ['property', 'suburb'], key: 'suburb' },
        { title: 'State', dataIndex: ['property', 'state'], key: 'state' },
        { title: 'Postcode', dataIndex: ['property', 'postcode'], key: 'postcode' },
        { title: 'Bedrooms', dataIndex: ['property', 'bedrooms'], key: 'bedrooms' },
        { title: 'Bathrooms', dataIndex: ['property', 'bathrooms'], key: 'bathrooms' },
        { title: 'CarSpaces', dataIndex: ['property', 'carSpaces'], key: 'carSpaces' },
        { title: 'Description', dataIndex: ['property', 'description'], key: 'description', width: 180, ellipsis: true },
        {
            title: '状态标识',
            dataIndex: ['property', 'status'],
            key: 'status',
            render: (status: string) => (
                <Tag color={status === 'AVAILABLE' ? 'green' : 'volcano'} className="font-bold rounded-md px-2 py-0.5">
                    {status ? status.toUpperCase() : "UNKNOWN"}
                </Tag>
            ),
        },
        {
            title: '动作',
            key: 'action',
            render: (_, record) => (
                <Space size="middle">
                    <Button type="link" size="small" onClick={() => openEditModal(record)} className="font-bold">编辑</Button>
                </Space>
            ),
            fixed: 'right',
            width: 80
        },
    ];

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen text-slate-400 font-bold tracking-wider">
                ⏳ 正在调度澳洲云端异构房源集群...
            </div>
        );
    }

    return (
        <div className="p-8 bg-slate-50/50 min-h-screen">
            {/* 全局表格优雅样式注入 */}
            <style>{`
                .custom-elegant-table .ant-table-thead > tr > th {
                    background-color: #f1f5f9 !important;
                    color: #475569 !important;
                    font-weight: 700 !important;
                    font-size: 13px !important;
                    padding: 14px 16px !important;
                    border-bottom: 2px solid #e2e8f0 !important;
                }
                .custom-elegant-table .ant-table-tbody > tr > td {
                    padding: 16px 16px !important;
                    border-bottom: 1px solid #f1f5f9 !important;
                    color: #334155;
                    font-size: 14px;
                    transition: all 0.2s ease !important;
                }
                .custom-elegant-table .zebra-row .ant-table-cell {
                    background-color: #f8fafc !important;
                }
                .custom-elegant-table .zebra-row .ant-table-cell-fix-left,
                .custom-elegant-table .zebra-row .ant-table-cell-fix-right {
                    background-color: #f8fafc !important;
                }
                .custom-elegant-table .ant-table-tbody > tr:hover > td,
                .custom-elegant-table .ant-table-tbody > tr:hover .ant-table-cell-fix-left,
                .custom-elegant-table .ant-table-tbody > tr:hover .ant-table-cell-fix-right {
                    background: #f1f5f9 !important;
                }
                .table-card-wrapper {
                    background: #ffffff;
                    border-radius: 16px;
                    border: 1px solid #e2e8f0;
                    box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.05);
                    overflow: hidden;
                    padding: 6px;
                }
                .custom-elegant-table .ant-table {
                    background: transparent !important;
                }
            `}</style>

            {/* 表头大标题与复合操作控制中心 */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 pb-4 border-b border-slate-200">
                <div>
                    <Title level={3} style={{ margin: 0, color: '#0f172a', fontWeight: 800, letterSpacing: '-0.025em' }}>
                        🏡 探索当前澳洲在租房源
                    </Title>
                    <p className="text-slate-400 text-xs mt-1">管理、回显及流转当前系统内托管的本地和 LocalStack S3 资产包。</p>
                </div>

                <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
                    {/* 🌟 核心创新点：自由切换视图的 Radio 联动枢纽 */}
                    <Radio.Group
                        value={viewMode}
                        onChange={(e) => setViewMode(e.target.value)}
                        optionType="button"
                        buttonStyle="solid"
                        size="large"
                    >
                        <Radio.Button value="list" className="flex items-center gap-1">
                            <BarsOutlined /> 列表视图
                        </Radio.Button>
                        <Radio.Button value="card" className="flex items-center gap-1">
                            <AppstoreOutlined /> 卡片视图
                        </Radio.Button>
                    </Radio.Group>

                    <Button
                        onClick={openAddModal}
                        type="primary"
                        size="large"
                        icon={<PlusOutlined />}
                        className="bg-slate-900 hover:bg-slate-800 border-none flex items-center"
                        style={{ borderRadius: '10px', fontWeight: 'bold', height: '40px' }}
                    >
                        上架新房源资产
                    </Button>
                </div>
            </div>

            {/* 🌟 核心多态分流渲染舱 */}
            {viewMode === 'list' ? (
                /* ==================== 【模式一：传统列表表格视图】 ==================== */
                <div className="table-card-wrapper">
                    <Table<PropertyResponseVo>
                        className="custom-elegant-table"
                        columns={columns}
                        dataSource={properties}
                        loading={loading}
                        rowKey={(record) => record.property.id}
                        pagination={{
                            pageSize: 10,
                            showSizeChanger: true,
                            className: "pr-4"
                        }}
                        scroll={{ x: 'max-content', y: 600 }}
                        rowClassName={(_, index) => index % 2 === 1 ? 'zebra-row' : ''}
                    />
                </div>
            ) : (
                /* ==================== 【模式二：现代化精美卡片矩阵视图】 ==================== */
                <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                    <div className="flex flex-wrap gap-4 justify-start">
                        {properties.map((record) => (
                            <div key={record.property.id} className="relative group">
                                {/* 🌟 完美并网：将解构字段和图片 Keys 精确注入 ProductCard */}
                                <ProductCard
                                    item={record.property}
                                    imageObjectKeys={record.imageObjectKeys}
                                />
                                {/* 卡片悬浮状态下的遮罩快捷编辑通道（增强用户体验） */}
                                <div className="absolute top-5 right-5 opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-10">
                                    <Button
                                        type="primary"
                                        size="small"
                                        className="bg-slate-900/90 hover:bg-slate-800 border-none rounded-md text-xs font-bold"
                                        onClick={(e) => {
                                            e.stopPropagation(); // 阻止卡片本身的点击冒泡
                                            openEditModal(record);
                                        }}
                                    >
                                        编辑
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* 引入子模态框 */}
            <PropertyModal
                visible={modalVisible}
                record={editingRecord}
                onCancel={() => {
                    setModalVisible(false);
                    setEditingRecord(null);
                }}
                onSuccess={handleFormSubmit}
            />
        </div>
    );
}