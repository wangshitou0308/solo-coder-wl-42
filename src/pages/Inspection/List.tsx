import { useState, useMemo } from 'react';
import {
  Table,
  Button,
  Tag,
  Space,
  Modal,
  Form,
  Input,
  InputNumber,
  Select,
  message,
  Card,
  Row,
  Col,
  Tabs,
} from 'antd';
import { Plus, CheckCircle, AlertCircle, Thermometer, Droplets, Wind } from 'lucide-react';
import { useDataStore } from '../../store/dataStore';
import { useAuthStore } from '../../store/authStore';
import {
  LOCATION_TYPE_LABELS,
  CONTAMINATION_LABELS,
  InspectionRecord,
  ContaminationRecord,
  LocationType,
} from '../../types';

const { Option } = Select;
const { TabPane } = Tabs;

interface ContaminationWithInspection extends ContaminationRecord {
  inspectionDate: string;
  inspectionLocation: { type: LocationType; name: string };
}

const InspectionList = () => {
  const { user } = useAuthStore();
  const { inspections, users, systemConfig, addInspection, updateContamination } = useDataStore();
  const [modalVisible, setModalVisible] = useState(false);
  const [handleModalVisible, setHandleModalVisible] = useState(false);
  const [selectedContamination, setSelectedContamination] = useState<ContaminationWithInspection | null>(null);
  const [form] = Form.useForm();

  const getOperatorName = (operatorId: string) => {
    const operator = users.find((u) => u.id === operatorId);
    return operator?.name || '未知';
  };

  const allContaminations = useMemo(() => {
    const result: ContaminationWithInspection[] = [];
    inspections.forEach((inspection) => {
      inspection.contaminations.forEach((c) => {
        result.push({
          ...c,
          inspectionDate: inspection.date,
          inspectionLocation: inspection.location,
        });
      });
    });
    return result.sort((a, b) => new Date(b.inspectionDate).getTime() - new Date(a.inspectionDate).getTime());
  }, [inspections]);

  const stats = useMemo(() => {
    const total = inspections.length;
    const withContamination = inspections.filter((i) => i.contaminations.length > 0).length;
    const unhandled = allContaminations.filter((c) => !c.handled).length;
    const handled = allContaminations.filter((c) => c.handled).length;
    return { total, withContamination, unhandled, handled };
  }, [inspections, allContaminations]);

  const inspectionColumns = [
    {
      title: '日期',
      dataIndex: 'date',
      key: 'date',
      width: 120,
    },
    {
      title: '位置',
      key: 'location',
      width: 150,
      render: (_: unknown, record: InspectionRecord) => (
        <div>
          <Tag color="blue">{LOCATION_TYPE_LABELS[record.location.type]}</Tag>
          <span className="ml-1">{record.location.name}</span>
        </div>
      ),
    },
    {
      title: '温度',
      dataIndex: 'temperature',
      key: 'temperature',
      width: 100,
      render: (temp: number) => (
        <Space>
          <Thermometer size={14} className="text-orange-500" />
          <span>{temp}°C</span>
        </Space>
      ),
    },
    {
      title: '湿度',
      dataIndex: 'humidity',
      key: 'humidity',
      width: 100,
      render: (humidity: number) => (
        <Space>
          <Droplets size={14} className="text-blue-500" />
          <span>{humidity}%</span>
        </Space>
      ),
    },
    {
      title: 'CO2',
      dataIndex: 'co2',
      key: 'co2',
      width: 120,
      render: (co2: number) => (
        <Space>
          <Wind size={14} className="text-green-500" />
          <span>{co2} ppm</span>
        </Space>
      ),
    },
    {
      title: '操作人',
      key: 'operator',
      width: 100,
      render: (_: unknown, record: InspectionRecord) => getOperatorName(record.operatorId),
    },
    {
      title: '杂菌感染',
      key: 'contamination',
      width: 120,
      render: (_: unknown, record: InspectionRecord) => {
        if (record.contaminations.length === 0) {
          return <Tag color="green">无</Tag>;
        }
        const unhandled = record.contaminations.filter((c) => !c.handled).length;
        if (unhandled > 0) {
          return <Tag color="red">有 {unhandled} 条待处理</Tag>;
        }
        return <Tag color="orange">已处理 {record.contaminations.length} 条</Tag>;
      },
    },
    {
      title: '备注',
      dataIndex: 'notes',
      key: 'notes',
      ellipsis: true,
    },
  ];

  const contaminationColumns = [
    {
      title: '日期',
      dataIndex: 'inspectionDate',
      key: 'inspectionDate',
      width: 120,
    },
    {
      title: '位置',
      key: 'location',
      width: 150,
      render: (_: unknown, record: ContaminationWithInspection) => (
        <div>
          <Tag color="blue">{LOCATION_TYPE_LABELS[record.inspectionLocation.type]}</Tag>
          <span className="ml-1">{record.inspectionLocation.name}</span>
        </div>
      ),
    },
    {
      title: '感染类型',
      dataIndex: 'type',
      key: 'type',
      width: 120,
      render: (type: string) => (
        <Tag color="red">{CONTAMINATION_LABELS[type] || type}</Tag>
      ),
    },
    {
      title: '感染数量',
      dataIndex: 'affectedCount',
      key: 'affectedCount',
      width: 100,
      render: (count: number) => <span className="font-medium">{count} 棒</span>,
    },
    {
      title: '处理方法',
      dataIndex: 'disposalMethod',
      key: 'disposalMethod',
      ellipsis: true,
    },
    {
      title: '状态',
      key: 'status',
      width: 120,
      render: (_: unknown, record: ContaminationWithInspection) =>
        record.handled ? (
          <Space>
            <CheckCircle size={16} className="text-green-500" />
            <span className="text-green-600">已处理</span>
            {record.handledDate && <span className="text-xs text-gray-500">({record.handledDate})</span>}
          </Space>
        ) : (
          <Space>
            <AlertCircle size={16} className="text-red-500" />
            <span className="text-red-600">待处理</span>
          </Space>
        ),
    },
    {
      title: '操作',
      key: 'action',
      width: 100,
      render: (_: unknown, record: ContaminationWithInspection) =>
        !record.handled && (
          <Button
            type="link"
            size="small"
            icon={<CheckCircle size={14} />}
            onClick={() => handleMarkHandled(record)}
          >
            标记已处理
          </Button>
        ),
    },
  ];

  const handleMarkHandled = (contamination: ContaminationWithInspection) => {
    setSelectedContamination(contamination);
    setHandleModalVisible(true);
  };

  const confirmMarkHandled = () => {
    if (selectedContamination) {
      updateContamination(selectedContamination.id, true);
      message.success('标记成功！');
      setHandleModalVisible(false);
      setSelectedContamination(null);
    }
  };

  const handleAdd = () => {
    form.resetFields();
    form.setFieldsValue({
      date: new Date().toISOString().split('T')[0],
      temperature: 23,
      humidity: 70,
      co2: 2500,
    });
    setModalVisible(true);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      const [locationType, locationName] = values.location.split('|');
      addInspection({
        date: values.date,
        location: {
          type: locationType as LocationType,
          name: locationName,
        },
        temperature: values.temperature,
        humidity: values.humidity,
        co2: values.co2,
        operatorId: user?.id || '',
        notes: values.notes || '',
        contaminations: [],
      });
      message.success('新增成功！');
      setModalVisible(false);
    } catch (error) {
      console.error('表单验证失败:', error);
    }
  };

  const locationOptions = useMemo(() => {
    const options: { value: string; label: string }[] = [];
    systemConfig.cultivationRooms?.forEach((room: string) => {
      options.push({
        value: `cultivation_room|${room}`,
        label: `${LOCATION_TYPE_LABELS.cultivation_room} - ${room}`,
      });
    });
    systemConfig.fruitingSheds?.forEach((shed: string) => {
      options.push({
        value: `fruiting_shed|${shed}`,
        label: `${LOCATION_TYPE_LABELS.fruiting_shed} - ${shed}`,
      });
    });
    return options;
  }, [systemConfig]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 font-serif">巡检记录管理</h1>
          <p className="text-gray-500">管理环境巡检记录和杂菌感染处理</p>
        </div>
        <Button
          type="primary"
          size="large"
          icon={<Plus size={18} />}
          onClick={handleAdd}
          className="bg-gradient-to-r from-[#2D5A27] to-[#3a6b32] hover:from-[#3a6b32] hover:to-[#2D5A27] border-0"
        >
          新增巡检记录
        </Button>
      </div>

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} md={6}>
          <Card className="text-center shadow-md rounded-xl border-0">
            <p className="text-gray-500 text-sm">巡检总次数</p>
            <p className="text-3xl font-bold text-gray-800">{stats.total}</p>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card className="text-center shadow-md rounded-xl border-0">
            <p className="text-gray-500 text-sm">有感染记录</p>
            <p className="text-3xl font-bold text-orange-500">{stats.withContamination}</p>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card className="text-center shadow-md rounded-xl border-0">
            <p className="text-gray-500 text-sm">待处理感染</p>
            <p className="text-3xl font-bold text-red-500">{stats.unhandled}</p>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card className="text-center shadow-md rounded-xl border-0">
            <p className="text-gray-500 text-sm">已处理感染</p>
            <p className="text-3xl font-bold text-green-500">{stats.handled}</p>
          </Card>
        </Col>
      </Row>

      <Card className="shadow-md rounded-xl border-0">
        <Tabs defaultActiveKey="inspections">
          <TabPane tab="巡检记录列表" key="inspections">
            <Table
              columns={inspectionColumns}
              dataSource={inspections}
              rowKey="id"
              pagination={{
                pageSize: 10,
                showSizeChanger: true,
                showQuickJumper: true,
                showTotal: (total) => `共 ${total} 条记录`,
              }}
              scroll={{ x: 1000 }}
            />
          </TabPane>
          <TabPane tab={`杂菌感染记录 (${allContaminations.length})`} key="contaminations">
            <Table
              columns={contaminationColumns}
              dataSource={allContaminations}
              rowKey="id"
              pagination={{
                pageSize: 10,
                showSizeChanger: true,
                showQuickJumper: true,
                showTotal: (total) => `共 ${total} 条记录`,
              }}
              scroll={{ x: 1000 }}
            />
          </TabPane>
        </Tabs>
      </Card>

      <Modal
        title="新增巡检记录"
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
                label="巡检日期"
                rules={[{ required: true, message: '请选择日期' }]}
              >
                <Input type="date" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="location"
                label="巡检位置"
                rules={[{ required: true, message: '请选择位置' }]}
              >
                <Select placeholder="请选择巡检位置">
                  {locationOptions.map((opt) => (
                    <Option key={opt.value} value={opt.value}>
                      {opt.label}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                name="temperature"
                label="温度 (°C)"
                rules={[{ required: true, message: '请输入温度' }]}
              >
                <InputNumber min={0} max={50} step={0.1} className="w-full" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="humidity"
                label="湿度 (%)"
                rules={[{ required: true, message: '请输入湿度' }]}
              >
                <InputNumber min={0} max={100} step={1} className="w-full" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="co2"
                label="CO2 (ppm)"
                rules={[{ required: true, message: '请输入CO2浓度' }]}
              >
                <InputNumber min={0} max={10000} step={50} className="w-full" />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="notes" label="备注说明">
            <Input.TextArea rows={3} placeholder="请输入巡检备注..." />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="标记为已处理"
        open={handleModalVisible}
        onOk={confirmMarkHandled}
        onCancel={() => setHandleModalVisible(false)}
        okText="确认标记"
        cancelText="取消"
        okButtonProps={{ className: 'bg-green-500 border-green-500 hover:bg-green-600' }}
      >
        <p className="text-gray-600">
          确定要将这条杂菌感染记录标记为已处理吗？
        </p>
        {selectedContamination && (
          <div className="mt-4 p-4 bg-gray-50 rounded-lg">
            <p>
              <span className="font-medium">感染类型：</span>
              <Tag color="red">{CONTAMINATION_LABELS[selectedContamination.type]}</Tag>
            </p>
            <p className="mt-2">
              <span className="font-medium">感染数量：</span>
              {selectedContamination.affectedCount} 棒
            </p>
            <p className="mt-2">
              <span className="font-medium">处理方法：</span>
              {selectedContamination.disposalMethod}
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default InspectionList;
