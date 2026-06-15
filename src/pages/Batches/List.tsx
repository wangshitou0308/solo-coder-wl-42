import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Table,
  Button,
  Tag,
  Space,
  Select,
  Input,
  Modal,
  Form,
  message,
  Card,
  Row,
  Col,
} from 'antd';
import { Plus, Search, Eye, Edit, ArrowRight } from 'lucide-react';
import { useDataStore } from '../../store/dataStore';
import { useAuthStore } from '../../store/authStore';
import {
  STATUS_LABELS,
  STATUS_COLORS,
  LOCATION_TYPE_LABELS,
  BatchStatus,
  MushroomBatch,
} from '../../types';

const { Option } = Select;

const BatchList = () => {
  const navigate = useNavigate();
  const { batches, systemConfig, changeBatchStatus } = useDataStore();
  const { user } = useAuthStore();
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [varietyFilter, setVarietyFilter] = useState<string>('');
  const [statusModalVisible, setStatusModalVisible] = useState(false);
  const [selectedBatch, setSelectedBatch] = useState<MushroomBatch | null>(null);
  const [form] = Form.useForm();

  const filteredBatches = useMemo(() => {
    return batches.filter((batch) => {
      const matchSearch =
        searchText === '' ||
        batch.batchNo.toLowerCase().includes(searchText.toLowerCase()) ||
        batch.variety.includes(searchText);
      const matchStatus = statusFilter === '' || batch.status === statusFilter;
      const matchVariety = varietyFilter === '' || batch.variety === varietyFilter;
      return matchSearch && matchStatus && matchVariety;
    });
  }, [batches, searchText, statusFilter, varietyFilter]);

  const handleStatusChange = (batch: MushroomBatch) => {
    setSelectedBatch(batch);
    form.setFieldsValue({
      status: batch.status,
      note: '',
    });
    setStatusModalVisible(true);
  };

  const handleStatusSubmit = async () => {
    try {
      const values = await form.validateFields();
      if (selectedBatch) {
        changeBatchStatus(selectedBatch.id, values.status, values.note);
        message.success('状态更新成功！');
        setStatusModalVisible(false);
      }
    } catch (error) {
      console.error('表单验证失败:', error);
    }
  };

  const columns = [
    {
      title: '批次编号',
      dataIndex: 'batchNo',
      key: 'batchNo',
      render: (text: string) => <span className="font-mono font-medium">{text}</span>,
    },
    {
      title: '品种',
      dataIndex: 'variety',
      key: 'variety',
      render: (text: string) => <Tag color="green">{text}</Tag>,
    },
    {
      title: '接种日期',
      dataIndex: 'inoculationDate',
      key: 'inoculationDate',
    },
    {
      title: '位置',
      key: 'location',
      render: (_: unknown, record: MushroomBatch) => (
        <div>
          <p className="text-sm">
            {LOCATION_TYPE_LABELS[record.location.type]} {record.location.name}
          </p>
          <p className="text-xs text-gray-500">架号：{record.location.shelfNo}</p>
        </div>
      ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: BatchStatus) => (
        <Tag color={STATUS_COLORS[status]}>
          {STATUS_LABELS[status]}
        </Tag>
      ),
    },
    {
      title: '数量',
      key: 'quantity',
      render: (_: unknown, record: MushroomBatch) => (
        <div>
          <p className="font-medium">{record.currentQuantity} 棒</p>
          <p className="text-xs text-gray-500">初始：{record.quantity} 棒</p>
        </div>
      ),
    },
    {
      title: '操作',
      key: 'action',
      render: (_: unknown, record: MushroomBatch) => (
        <Space>
          <Button
            type="link"
            size="small"
            icon={<Eye size={14} />}
            onClick={() => navigate(`/batches/${record.id}`)}
          >
            详情
          </Button>
          {user?.role === 'owner' && record.status !== 'discarded' && (
            <Button
              type="link"
              size="small"
              icon={<Edit size={14} />}
              onClick={() => handleStatusChange(record)}
            >
              状态流转
            </Button>
          )}
        </Space>
      ),
    },
  ];

  const stats = useMemo(() => {
    const active = batches.filter((b) => b.status !== 'discarded').length;
    const byStatus = batches.reduce((acc, b) => {
      if (b.status !== 'discarded') {
        acc[b.status] = (acc[b.status] || 0) + 1;
      }
      return acc;
    }, {} as Record<string, number>);
    
    return {
      total: batches.length,
      active,
      byStatus,
    };
  }, [batches]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 font-serif">菌棒批次管理</h1>
          <p className="text-gray-500">管理菌棒批次档案和状态流转</p>
        </div>
        {user?.role === 'owner' && (
          <Button
            type="primary"
            size="large"
            icon={<Plus size={18} />}
            onClick={() => navigate('/batches/new')}
            className="bg-gradient-to-r from-[#2D5A27] to-[#3a6b32] hover:from-[#3a6b32] hover:to-[#2D5A27] border-0"
          >
            新增批次
          </Button>
        )}
      </div>

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} md={6}>
          <Card className="text-center shadow-md rounded-xl border-0">
            <p className="text-gray-500 text-sm">总批次</p>
            <p className="text-3xl font-bold text-gray-800">{stats.total}</p>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card className="text-center shadow-md rounded-xl border-0">
            <p className="text-gray-500 text-sm">在菌批次</p>
            <p className="text-3xl font-bold text-[#2D5A27]">{stats.active}</p>
          </Card>
        </Col>
        {Object.entries(stats.byStatus).map(([status, count]) => (
          <Col xs={24} sm={12} md={6} key={status}>
            <Card className="text-center shadow-md rounded-xl border-0">
              <p className="text-gray-500 text-sm">{STATUS_LABELS[status as BatchStatus]}</p>
              <p className="text-3xl font-bold" style={{ color: STATUS_COLORS[status as BatchStatus] === 'blue' ? '#3b82f6' : STATUS_COLORS[status as BatchStatus] === 'cyan' ? '#06b6d4' : STATUS_COLORS[status as BatchStatus] === 'green' ? '#22c55e' : '#f97316' }}>
                {count}
              </p>
            </Card>
          </Col>
        ))}
      </Row>

      <Card className="shadow-md rounded-xl border-0">
        <div className="flex flex-wrap gap-4 mb-6">
          <Input
            placeholder="搜索批次号或品种"
            prefix={<Search size={16} className="text-gray-400" />}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            className="w-64"
            allowClear
          />
          <Select
            placeholder="按状态筛选"
            value={statusFilter || undefined}
            onChange={(value) => setStatusFilter(value || '')}
            className="w-40"
            allowClear
          >
            {Object.entries(STATUS_LABELS).map(([value, label]) => (
              <Option key={value} value={value}>{label}</Option>
            ))}
          </Select>
          <Select
            placeholder="按品种筛选"
            value={varietyFilter || undefined}
            onChange={(value) => setVarietyFilter(value || '')}
            className="w-40"
            allowClear
          >
            {systemConfig.varieties?.map((v: string) => (
              <Option key={v} value={v}>{v}</Option>
            ))}
          </Select>
        </div>

        <Table
          columns={columns}
          dataSource={filteredBatches}
          rowKey="id"
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total) => `共 ${total} 条记录`,
          }}
          scroll={{ x: 800 }}
        />
      </Card>

      <Modal
        title="状态流转"
        open={statusModalVisible}
        onOk={handleStatusSubmit}
        onCancel={() => setStatusModalVisible(false)}
        okText="确认更新"
        cancelText="取消"
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="status"
            label="目标状态"
            rules={[{ required: true, message: '请选择状态' }]}
          >
            <Select>
              {Object.entries(STATUS_LABELS).map(([value, label]) => (
                <Option key={value} value={value}>
                  <Tag color={STATUS_COLORS[value as BatchStatus]}>{label}</Tag>
                </Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item
            name="note"
            label="备注说明"
            rules={[{ required: true, message: '请填写备注' }]}
          >
            <Input.TextArea rows={3} placeholder="请说明状态变更原因..." />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default BatchList;
