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
import type { ColumnsType } from 'antd/es/table';
import { Plus, TrendingUp, TrendingDown, AlertTriangle, Package } from 'lucide-react';
import { useDataStore } from '../../store/dataStore';
import { useAuthStore } from '../../store/authStore';
import {
  SUPPLY_CATEGORY_LABELS,
  Supply,
  SupplyTransaction,
  SupplyCategory,
} from '../../types';

const { Option } = Select;
const { TabPane } = Tabs;

interface SupplyTransactionWithDetail extends SupplyTransaction {
  supplyName: string;
  operatorName: string;
}

const SuppliesPage = () => {
  const { user } = useAuthStore();
  const { supplies, supplyTransactions, users, systemConfig, addSupply, addSupplyTransaction } = useDataStore();
  const [supplyModalVisible, setSupplyModalVisible] = useState(false);
  const [transactionModalVisible, setTransactionModalVisible] = useState(false);
  const [transactionType, setTransactionType] = useState<'in' | 'out'>('in');
  const [selectedSupply, setSelectedSupply] = useState<Supply | null>(null);
  const [supplyForm] = Form.useForm();
  const [transactionForm] = Form.useForm();

  const getSupplyName = (supplyId: string) => {
    const supply = supplies.find((s) => s.id === supplyId);
    return supply?.name || '未知';
  };

  const getOperatorName = (operatorId: string) => {
    const operator = users.find((u) => u.id === operatorId);
    return operator?.name || '未知';
  };

  const transactionsWithDetails = useMemo(() => {
    return supplyTransactions.map((t) => ({
      ...t,
      supplyName: getSupplyName(t.supplyId),
      operatorName: getOperatorName(t.operatorId),
    }));
  }, [supplyTransactions, supplies, users]);

  const stats = useMemo(() => {
    const lowStockCount = supplies.filter((s) => s.stock < s.minStock).length;
    const totalValue = supplies.reduce((sum, s) => sum + s.stock * s.price, 0);
    const inCount = supplyTransactions.filter((t) => t.type === 'in').length;
    const outCount = supplyTransactions.filter((t) => t.type === 'out').length;
    return { total: supplies.length, lowStockCount, totalValue, inCount, outCount };
  }, [supplies, supplyTransactions]);

  const supplyColumns: ColumnsType<Supply> = [
    {
      title: '耗材名称',
      dataIndex: 'name',
      key: 'name',
      width: 200,
      render: (text: string, record: Supply) => (
        <Space>
          <Package size={16} className="text-gray-500" />
          <span className="font-medium">{text}</span>
        </Space>
      ),
    },
    {
      title: '分类',
      dataIndex: 'category',
      key: 'category',
      width: 120,
      render: (category: SupplyCategory) => (
        <Tag color="blue">{SUPPLY_CATEGORY_LABELS[category] || category}</Tag>
      ),
    },
    {
      title: '单位',
      dataIndex: 'unit',
      key: 'unit',
      width: 80,
      align: 'center' as const,
    },
    {
      title: '当前库存',
      dataIndex: 'stock',
      key: 'stock',
      width: 120,
      align: 'right' as const,
      render: (stock: number, record: Supply) => {
        const isLowStock = stock < record.minStock;
        return (
          <div className={`font-bold ${isLowStock ? 'text-red-500' : 'text-gray-800'}`}>
            {stock} {record.unit}
          </div>
        );
      },
    },
    {
      title: '安全库存',
      dataIndex: 'minStock',
      key: 'minStock',
      width: 120,
      align: 'right' as const,
      render: (minStock: number, record: Supply) => (
        <div className="text-gray-500">
          {minStock} {record.unit}
        </div>
      ),
    },
    {
      title: '单价',
      dataIndex: 'price',
      key: 'price',
      width: 120,
      align: 'right' as const,
      render: (price: number) => (
        <span className="font-mono">¥{price.toFixed(2)}</span>
      ),
    },
    {
      title: '库存价值',
      key: 'totalValue',
      width: 120,
      align: 'right' as const,
      render: (_: unknown, record: Supply) => (
        <span className="font-mono text-gray-600">
          ¥{(record.stock * record.price).toFixed(2)}
        </span>
      ),
    },
    {
      title: '状态',
      key: 'status',
      width: 120,
      align: 'center' as const,
      render: (_: unknown, record: Supply) => {
        const isLowStock = record.stock < record.minStock;
        return isLowStock ? (
          <Space>
            <AlertTriangle size={14} className="text-red-500" />
            <Tag color="red">库存不足</Tag>
          </Space>
        ) : (
          <Tag color="green">库存正常</Tag>
        );
      },
    },
    {
      title: '操作',
      key: 'action',
      width: 200,
      fixed: 'right' as const,
      render: (_: unknown, record: Supply) => (
        <Space>
          <Button
            type="link"
            size="small"
            icon={<TrendingUp size={14} className="text-green-500" />}
            onClick={() => handleTransaction(record, 'in')}
          >
            入库
          </Button>
          <Button
            type="link"
            size="small"
            icon={<TrendingDown size={14} className="text-orange-500" />}
            onClick={() => handleTransaction(record, 'out')}
          >
            出库
          </Button>
        </Space>
      ),
    },
  ];

  const transactionColumns: ColumnsType<SupplyTransactionWithDetail> = [
    {
      title: '日期',
      dataIndex: 'date',
      key: 'date',
      width: 120,
    },
    {
      title: '耗材名称',
      dataIndex: 'supplyName',
      key: 'supplyName',
      width: 200,
    },
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      width: 100,
      align: 'center' as const,
      render: (type: 'in' | 'out') =>
        type === 'in' ? (
          <Space>
            <TrendingUp size={14} className="text-green-500" />
            <Tag color="green">入库</Tag>
          </Space>
        ) : (
          <Space>
            <TrendingDown size={14} className="text-orange-500" />
            <Tag color="orange">出库</Tag>
          </Space>
        ),
    },
    {
      title: '数量',
      dataIndex: 'quantity',
      key: 'quantity',
      width: 120,
      align: 'right' as const,
      render: (quantity: number, record: SupplyTransactionWithDetail) => {
        const supply = supplies.find((s) => s.id === record.supplyId);
        return (
          <span className={`font-bold ${record.type === 'in' ? 'text-green-600' : 'text-orange-600'}`}>
            {record.type === 'in' ? '+' : '-'}{quantity} {supply?.unit || ''}
          </span>
        );
      },
    },
    {
      title: '操作人',
      dataIndex: 'operatorName',
      key: 'operatorName',
      width: 100,
    },
    {
      title: '备注',
      dataIndex: 'notes',
      key: 'notes',
      ellipsis: true,
    },
  ];

  const handleAddSupply = () => {
    supplyForm.resetFields();
    setSupplyModalVisible(true);
  };

  const handleSupplySubmit = async () => {
    try {
      const values = await supplyForm.validateFields();
      addSupply({
        name: values.name,
        category: values.category,
        unit: values.unit,
        stock: values.stock || 0,
        minStock: values.minStock,
        price: values.price,
      });
      message.success('新增耗材成功！');
      setSupplyModalVisible(false);
    } catch (error) {
      console.error('表单验证失败:', error);
    }
  };

  const handleTransaction = (supply: Supply, type: 'in' | 'out') => {
    setSelectedSupply(supply);
    setTransactionType(type);
    transactionForm.resetFields();
    transactionForm.setFieldsValue({
      supplyId: supply.id,
      type,
      date: new Date().toISOString().split('T')[0],
      quantity: undefined,
      notes: '',
    });
    setTransactionModalVisible(true);
  };

  const handleTransactionSubmit = async () => {
    try {
      const values = await transactionForm.validateFields();
      
      if (transactionType === 'out' && selectedSupply && values.quantity > selectedSupply.stock) {
        message.error('出库数量不能大于当前库存！');
        return;
      }

      addSupplyTransaction({
        supplyId: values.supplyId,
        type: values.type,
        quantity: values.quantity,
        date: values.date,
        operatorId: user?.id || '',
        notes: values.notes || '',
      });
      message.success(`${transactionType === 'in' ? '入库' : '出库'}成功！`);
      setTransactionModalVisible(false);
      setSelectedSupply(null);
    } catch (error) {
      console.error('表单验证失败:', error);
    }
  };

  const rowClassName = (record: Supply) => {
    return record.stock < record.minStock ? 'bg-red-50' : '';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 font-serif">耗材管理</h1>
          <p className="text-gray-500">管理耗材库存和出入库记录</p>
        </div>
        {user?.role === 'owner' && (
          <Button
            type="primary"
            size="large"
            icon={<Plus size={18} />}
            onClick={handleAddSupply}
            className="bg-gradient-to-r from-[#2D5A27] to-[#3a6b32] hover:from-[#3a6b32] hover:to-[#2D5A27] border-0"
          >
            新增耗材
          </Button>
        )}
      </div>

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} md={6}>
          <Card className="text-center shadow-md rounded-xl border-0">
            <p className="text-gray-500 text-sm">耗材种类</p>
            <p className="text-3xl font-bold text-gray-800">{stats.total}</p>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card className="text-center shadow-md rounded-xl border-0">
            <p className="text-gray-500 text-sm">库存总价值</p>
            <p className="text-3xl font-bold text-[#2D5A27]">¥{stats.totalValue.toFixed(2)}</p>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card className="text-center shadow-md rounded-xl border-0">
            <p className="text-gray-500 text-sm">低库存预警</p>
            <p className="text-3xl font-bold text-red-500">{stats.lowStockCount}</p>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card className="text-center shadow-md rounded-xl border-0">
            <p className="text-gray-500 text-sm">出入库记录</p>
            <p className="text-3xl font-bold text-blue-500">{stats.inCount + stats.outCount}</p>
          </Card>
        </Col>
      </Row>

      <Card className="shadow-md rounded-xl border-0">
        <Tabs defaultActiveKey="supplies">
          <TabPane tab="耗材列表" key="supplies">
            <Table
              columns={supplyColumns}
              dataSource={supplies}
              rowKey="id"
              rowClassName={rowClassName}
              pagination={{
                pageSize: 10,
                showSizeChanger: true,
                showQuickJumper: true,
                showTotal: (total) => `共 ${total} 条记录`,
              }}
              scroll={{ x: 1200 }}
            />
          </TabPane>
          <TabPane tab="出入库记录" key="transactions">
            <Table
              columns={transactionColumns}
              dataSource={transactionsWithDetails}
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
        title="新增耗材"
        open={supplyModalVisible}
        onOk={handleSupplySubmit}
        onCancel={() => setSupplyModalVisible(false)}
        okText="确认提交"
        cancelText="取消"
        width={600}
      >
        <Form form={supplyForm} layout="vertical">
          <Row gutter={16}>
            <Col span={24}>
              <Form.Item
                name="name"
                label="耗材名称"
                rules={[{ required: true, message: '请输入耗材名称' }]}
              >
                <Input placeholder="请输入耗材名称" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="category"
                label="分类"
                rules={[{ required: true, message: '请选择分类' }]}
              >
                <Select placeholder="请选择分类">
                  {systemConfig.supplyCategories?.map((cat: { value: string; label: string }) => (
                    <Option key={cat.value} value={cat.value}>
                      {cat.label}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="unit"
                label="单位"
                rules={[{ required: true, message: '请输入单位' }]}
              >
                <Input placeholder="如：个、瓶、公斤等" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                name="stock"
                label="初始库存"
              >
                <InputNumber min={0} className="w-full" placeholder="默认0" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="minStock"
                label="安全库存"
                rules={[{ required: true, message: '请输入安全库存' }]}
              >
                <InputNumber min={0} className="w-full" placeholder="预警阈值" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="price"
                label="单价 (元)"
                rules={[{ required: true, message: '请输入单价' }]}
              >
                <InputNumber min={0} step={0.01} className="w-full" placeholder="请输入单价" />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>

      <Modal
        title={`${transactionType === 'in' ? '耗材入库' : '耗材出库'}`}
        open={transactionModalVisible}
        onOk={handleTransactionSubmit}
        onCancel={() => {
          setTransactionModalVisible(false);
          setSelectedSupply(null);
        }}
        okText="确认提交"
        cancelText="取消"
        okButtonProps={{
          className: transactionType === 'in' ? 'bg-green-500 border-green-500 hover:bg-green-600' : 'bg-orange-500 border-orange-500 hover:bg-orange-600',
        }}
        width={600}
      >
        <Form form={transactionForm} layout="vertical">
          {selectedSupply && (
            <div className="mb-4 p-4 bg-gray-50 rounded-lg">
              <p>
                <span className="font-medium">耗材名称：</span>
                {selectedSupply.name}
              </p>
              <p className="mt-1">
                <span className="font-medium">当前库存：</span>
                <span className={selectedSupply.stock < selectedSupply.minStock ? 'text-red-500 font-medium' : ''}>
                  {selectedSupply.stock} {selectedSupply.unit}
                </span>
              </p>
              <p className="mt-1">
                <span className="font-medium">安全库存：</span>
                {selectedSupply.minStock} {selectedSupply.unit}
              </p>
            </div>
          )}
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="supplyId"
                label="耗材"
                rules={[{ required: true, message: '请选择耗材' }]}
              >
                <Select disabled>
                  {supplies.map((s) => (
                    <Option key={s.id} value={s.id}>
                      {s.name}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="date"
                label="日期"
                rules={[{ required: true, message: '请选择日期' }]}
              >
                <Input type="date" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="type"
                label="类型"
                rules={[{ required: true, message: '请选择类型' }]}
              >
                <Select disabled>
                  <Option value="in">入库</Option>
                  <Option value="out">出库</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="quantity"
                label={`数量 (${selectedSupply?.unit || ''})`}
                rules={[{ required: true, message: '请输入数量' }]}
              >
                <InputNumber min={1} className="w-full" placeholder="请输入数量" />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item
            name="notes"
            label="备注说明"
          >
            <Input.TextArea rows={3} placeholder="请输入备注说明..." />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default SuppliesPage;
