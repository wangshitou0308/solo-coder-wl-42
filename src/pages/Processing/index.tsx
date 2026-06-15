import { useState, useMemo } from 'react';
import {
  Table,
  Button,
  Tag,
  Space,
  Select,
  Modal,
  Form,
  Input,
  InputNumber,
  message,
  Card,
  Row,
  Col,
} from 'antd';
import { Plus, Package, Sun, Droplets, Factory } from 'lucide-react';
import { useDataStore } from '../../store/dataStore';
import { useAuthStore } from '../../store/authStore';
import {
  PROCESSING_LABELS,
  ProcessingRecord,
  ProcessingMethod,
} from '../../types';
import StatCard from '../../components/Common/StatCard';

const { Option } = Select;

const ProcessingList = () => {
  const { user } = useAuthStore();
  const { processings, batches, addProcessing } = useDataStore();
  const [modalVisible, setModalVisible] = useState(false);
  const [methodFilter, setMethodFilter] = useState<string>('');
  const [form] = Form.useForm();

  const getBatchNo = (batchId: string) => {
    const batch = batches.find((b) => b.id === batchId);
    return batch?.batchNo || '未知批次';
  };

  const getMethodColor = (method: ProcessingMethod) => {
    const colors: Record<ProcessingMethod, string> = {
      drying: 'orange',
      salting: 'blue',
      canning: 'green',
    };
    return colors[method];
  };

  const filteredProcessings = useMemo(() => {
    return processings.filter((p) => {
      const matchMethod = methodFilter === '' || p.method === methodFilter;
      return matchMethod;
    });
  }, [processings, methodFilter]);

  const stockStats = useMemo(() => {
    const byMethod = processings.reduce((acc, p) => {
      acc[p.method] = (acc[p.method] || 0) + p.stock;
      return acc;
    }, {} as Record<ProcessingMethod, number>);

    const totalStock = Object.values(byMethod).reduce((sum, val) => sum + val, 0);

    return {
      total: totalStock,
      drying: byMethod.drying || 0,
      salting: byMethod.salting || 0,
      canning: byMethod.canning || 0,
    };
  }, [processings]);

  const columns = [
    {
      title: '批次',
      key: 'batch',
      width: 140,
      render: (_: unknown, record: ProcessingRecord) => (
        <span className="font-mono font-medium">{getBatchNo(record.batchId)}</span>
      ),
    },
    {
      title: '日期',
      dataIndex: 'date',
      key: 'date',
      width: 120,
    },
    {
      title: '加工方式',
      dataIndex: 'method',
      key: 'method',
      width: 120,
      render: (method: ProcessingMethod) => (
        <Tag color={getMethodColor(method)}>
          {PROCESSING_LABELS[method]}
        </Tag>
      ),
    },
    {
      title: '原料重量',
      dataIndex: 'rawWeight',
      key: 'rawWeight',
      width: 120,
      render: (weight: number) => (
        <span>{weight} kg</span>
      ),
    },
    {
      title: '成品重量',
      dataIndex: 'finishedWeight',
      key: 'finishedWeight',
      width: 120,
      render: (weight: number) => (
        <span className="font-medium">{weight} kg</span>
      ),
    },
    {
      title: '出品率',
      key: 'yieldRate',
      width: 100,
      render: (_: unknown, record: ProcessingRecord) => {
        const rate = record.rawWeight > 0
          ? ((record.finishedWeight / record.rawWeight) * 100).toFixed(1)
          : '0.0';
        return (
          <span className={Number(rate) >= 50 ? 'text-green-600 font-medium' : 'text-orange-600 font-medium'}>
            {rate}%
          </span>
        );
      },
    },
    {
      title: '库存',
      dataIndex: 'stock',
      key: 'stock',
      width: 100,
      render: (stock: number) => (
        <Space>
          <Package size={14} className="text-blue-500" />
          <span className={stock > 0 ? 'text-gray-800' : 'text-gray-400'}>
            {stock} kg
          </span>
        </Space>
      ),
    },
    {
      title: '备注',
      dataIndex: 'notes',
      key: 'notes',
      ellipsis: true,
    },
  ];

  const handleAdd = () => {
    form.resetFields();
    form.setFieldsValue({
      date: new Date().toISOString().split('T')[0],
      rawWeight: 100,
      finishedWeight: 50,
      stock: 50,
    });
    setModalVisible(true);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      addProcessing({
        batchId: values.batchId,
        date: values.date,
        method: values.method,
        rawWeight: values.rawWeight,
        finishedWeight: values.finishedWeight,
        stock: values.stock,
        notes: values.notes || '',
      });
      message.success('新增成功！');
      setModalVisible(false);
    } catch (error) {
      console.error('表单验证失败:', error);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 font-serif">加工记录管理</h1>
          <p className="text-gray-500">管理加工记录和成品库存</p>
        </div>
        {user?.role === 'owner' && (
          <Button
            type="primary"
            size="large"
            icon={<Plus size={18} />}
            onClick={handleAdd}
            className="bg-gradient-to-r from-[#2D5A27] to-[#3a6b32] hover:from-[#3a6b32] hover:to-[#2D5A27] border-0"
          >
            新增加工记录
          </Button>
        )}
      </div>

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} md={6}>
          <StatCard
            title="成品总库存"
            value={stockStats.total}
            unit="kg"
            icon={Package}
            color="green"
            subtitle="全部加工方式合计"
          />
        </Col>
        <Col xs={24} sm={12} md={6}>
          <StatCard
            title="烘干库存"
            value={stockStats.drying}
            unit="kg"
            icon={Sun}
            color="orange"
            subtitle={PROCESSING_LABELS.drying}
          />
        </Col>
        <Col xs={24} sm={12} md={6}>
          <StatCard
            title="盐渍库存"
            value={stockStats.salting}
            unit="kg"
            icon={Droplets}
            color="blue"
            subtitle={PROCESSING_LABELS.salting}
          />
        </Col>
        <Col xs={24} sm={12} md={6}>
          <StatCard
            title="罐头库存"
            value={stockStats.canning}
            unit="kg"
            icon={Factory}
            color="purple"
            subtitle={PROCESSING_LABELS.canning}
          />
        </Col>
      </Row>

      <Card className="shadow-md rounded-xl border-0">
        <div className="flex flex-wrap gap-4 mb-6">
          <Select
            placeholder="按加工方式筛选"
            value={methodFilter || undefined}
            onChange={(value) => setMethodFilter(value || '')}
            className="w-48"
            allowClear
          >
            {Object.entries(PROCESSING_LABELS).map(([value, label]) => (
              <Option key={value} value={value}>
                <Tag color={getMethodColor(value as ProcessingMethod)}>{label}</Tag>
              </Option>
            ))}
          </Select>
        </div>

        <Table
          columns={columns}
          dataSource={filteredProcessings}
          rowKey="id"
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total) => `共 ${total} 条记录`,
          }}
          scroll={{ x: 1000 }}
        />
      </Card>

      <Modal
        title="新增加工记录"
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        okText="确认提交"
        cancelText="取消"
        width={600}
      >
        <Form form={form} layout="vertical">
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="date"
                label="加工日期"
                rules={[{ required: true, message: '请选择日期' }]}
              >
                <Input type="date" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="batchId"
                label="批次"
                rules={[{ required: true, message: '请选择批次' }]}
              >
                <Select placeholder="请选择批次">
                  {batches.map((batch) => (
                    <Option key={batch.id} value={batch.id}>
                      {batch.batchNo} - {batch.variety}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                name="method"
                label="加工方式"
                rules={[{ required: true, message: '请选择加工方式' }]}
              >
                <Select placeholder="请选择加工方式">
                  {Object.entries(PROCESSING_LABELS).map(([value, label]) => (
                    <Option key={value} value={value}>
                      {label}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="rawWeight"
                label="原料重量 (kg)"
                rules={[{ required: true, message: '请输入原料重量' }]}
              >
                <InputNumber min={0} step={0.1} className="w-full" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="finishedWeight"
                label="成品重量 (kg)"
                rules={[{ required: true, message: '请输入成品重量' }]}
              >
                <InputNumber min={0} step={0.1} className="w-full" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="stock"
                label="入库库存 (kg)"
                rules={[{ required: true, message: '请输入入库库存' }]}
              >
                <InputNumber min={0} step={0.1} className="w-full" />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="notes" label="备注说明">
            <Input.TextArea rows={3} placeholder="请输入加工备注..." />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default ProcessingList;
