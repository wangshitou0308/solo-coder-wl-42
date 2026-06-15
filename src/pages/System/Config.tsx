import { useState } from 'react';
import {
  Card,
  List,
  Input,
  Button,
  Tag,
  Space,
  Row,
  Col,
  message,
  Popconfirm,
} from 'antd';
import { Plus, X, Leaf, Thermometer, Warehouse, Flame } from 'lucide-react';
import { useDataStore } from '../../store/dataStore';
import { useAuthStore } from '../../store/authStore';

interface ConfigSectionProps {
  title: string;
  icon: React.ReactNode;
  items: string[];
  type: 'varieties' | 'cultivationRooms' | 'fruitingSheds' | 'sterilizationMethods';
  tagColor: string;
  placeholder: string;
}

const ConfigSection = ({
  title,
  icon,
  items,
  type,
  tagColor,
  placeholder,
}: ConfigSectionProps) => {
  const { user } = useAuthStore();
  const { updateSystemConfig } = useDataStore();
  const [inputValue, setInputValue] = useState('');

  const handleAdd = () => {
    if (!inputValue.trim()) {
      message.warning('请输入内容');
      return;
    }
    if (items.includes(inputValue.trim())) {
      message.warning('该项已存在');
      return;
    }

    const newItems = [...items, inputValue.trim()];
    updateSystemConfig({ [type]: newItems });
    message.success('添加成功');
    setInputValue('');
  };

  const handleDelete = (item: string) => {
    const newItems = items.filter((i) => i !== item);
    updateSystemConfig({ [type]: newItems });
    message.success('删除成功');
  };

  const handlePressEnter = () => {
    handleAdd();
  };

  return (
    <Card
      className="shadow-md rounded-xl border-0 h-full"
      title={
        <Space>
          {icon}
          <span className="font-medium">{title}</span>
          <Tag color="blue" className="ml-2">
            共 {items.length} 项
          </Tag>
        </Space>
      }
    >
      <div className="mb-4">
        <Space.Compact className="w-full">
          <Input
            placeholder={placeholder}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onPressEnter={handlePressEnter}
            disabled={user?.role !== 'owner'}
          />
          <Button
            type="primary"
            icon={<Plus size={16} />}
            onClick={handleAdd}
            disabled={user?.role !== 'owner'}
            className="bg-gradient-to-r from-[#2D5A27] to-[#3a6b32] hover:from-[#3a6b32] hover:to-[#2D5A27] border-0"
          >
            添加
          </Button>
        </Space.Compact>
      </div>

      <List
        dataSource={items}
        locale={{ emptyText: '暂无数据，请添加' }}
        renderItem={(item) => (
          <List.Item
            className="px-3 py-2 hover:bg-gray-50 rounded-lg transition-colors"
            actions={
              user?.role === 'owner'
                ? [
                    <Popconfirm
                      key="delete"
                      title="确认删除"
                      description={`确定要删除"${item}"吗？`}
                      onConfirm={() => handleDelete(item)}
                      okText="确定"
                      cancelText="取消"
                    >
                      <Button
                        type="text"
                        danger
                        size="small"
                        icon={<X size={14} />}
                      >
                        删除
                      </Button>
                    </Popconfirm>,
                  ]
                : []
            }
          >
            <List.Item.Meta
              title={
                <Tag color={tagColor} className="text-sm">
                  {item}
                </Tag>
              }
            />
          </List.Item>
        )}
      />
    </Card>
  );
};

const SystemConfigPage = () => {
  const { systemConfig } = useDataStore();

  const configSections: Omit<ConfigSectionProps, 'items'>[] = [
    {
      title: '品种管理',
      icon: <Leaf size={20} className="text-green-600" />,
      type: 'varieties',
      tagColor: 'green',
      placeholder: '请输入品种名称，如：香菇、平菇等',
    },
    {
      title: '培养室管理',
      icon: <Thermometer size={20} className="text-blue-600" />,
      type: 'cultivationRooms',
      tagColor: 'blue',
      placeholder: '请输入培养室名称，如：1号培养室',
    },
    {
      title: '出菇棚管理',
      icon: <Warehouse size={20} className="text-orange-600" />,
      type: 'fruitingSheds',
      tagColor: 'orange',
      placeholder: '请输入出菇棚名称，如：A栋出菇棚',
    },
    {
      title: '灭菌方式管理',
      icon: <Flame size={20} className="text-red-600" />,
      type: 'sterilizationMethods',
      tagColor: 'red',
      placeholder: '请输入灭菌方式，如：高压蒸汽灭菌',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800 font-serif">基础配置</h1>
        <p className="text-gray-500">管理系统基础配置信息，包括品种、培养室、出菇棚和灭菌方式</p>
      </div>

      <Row gutter={[16, 16]}>
        {configSections.map((section) => (
          <Col xs={24} lg={12} key={section.type}>
            <ConfigSection
              {...section}
              items={systemConfig[section.type] || []}
            />
          </Col>
        ))}
      </Row>
    </div>
  );
};

export default SystemConfigPage;
