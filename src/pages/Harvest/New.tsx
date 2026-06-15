import { useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Form,
  DatePicker,
  Select,
  InputNumber,
  Input,
  Button,
  Card,
  Row,
  Col,
  message,
  Space,
  Typography,
} from 'antd';
import { ArrowLeft, Save, Calculator } from 'lucide-react';
import dayjs from 'dayjs';
import { useDataStore } from '../../store/dataStore';
import { useAuthStore } from '../../store/authStore';
import ProtectedRoute from '../../components/Common/ProtectedRoute';
import { HarvestGrading, HarvestSales } from '../../types';

const { Option } = Select;
const { Title, Text } = Typography;

interface HarvestFormData {
  batchId: string;
  date: dayjs.Dayjs;
  flushNo: number;
  totalWeight: number;
  grading: HarvestGrading;
  sales?: HarvestSales;
}

const HarvestNewContent = () => {
  const navigate = useNavigate();
  const [form] = Form.useForm<HarvestFormData>();
  const { addHarvest, batches, harvests } = useDataStore();
  const { user } = useAuthStore();

  const batchId = Form.useWatch('batchId', form);
  const totalWeight = Form.useWatch('totalWeight', form);
  const grading = Form.useWatch('grading', form);
  const salesUnitPrice = Form.useWatch(['sales', 'unitPrice'], form);

  const availableBatches = useMemo(() => {
    return batches.filter((b) => b.status !== 'discarded');
  }, [batches]);

  const calculatedFlushNo = useMemo(() => {
    if (!batchId) return 1;
    const batchHarvests = harvests.filter((h) => h.batchId === batchId);
    if (batchHarvests.length === 0) return 1;
    const maxFlushNo = Math.max(...batchHarvests.map((h) => h.flushNo));
    return maxFlushNo + 1;
  }, [batchId, harvests]);

  const gradingTotal = useMemo(() => {
    if (!grading) return 0;
    return (
      (grading.special || 0) +
      (grading.grade1 || 0) +
      (grading.grade2 || 0) +
      (grading.substandard || 0)
    );
  }, [grading]);

  const calculatedAmount = useMemo(() => {
    if (!totalWeight || !salesUnitPrice) return 0;
    return totalWeight * salesUnitPrice;
  }, [totalWeight, salesUnitPrice]);

  const validateGradingTotal = (_: unknown, value: number) => {
    const currentGrading = form.getFieldValue('grading') || {};
    const sum =
      (currentGrading.special || 0) +
      (currentGrading.grade1 || 0) +
      (currentGrading.grade2 || 0) +
      (currentGrading.substandard || 0);
    const currentTotal = form.getFieldValue('totalWeight') || 0;
    
    if (sum !== currentTotal) {
      return Promise.reject(
        new Error(`分级总和(${sum}kg)必须等于总产量(${currentTotal}kg)`)
      );
    }
    return Promise.resolve();
  };

  useEffect(() => {
    if (batchId) {
      form.setFieldsValue({ flushNo: calculatedFlushNo });
    }
  }, [batchId, form]);

  const handleBatchChange = (value: string) => {
    const nextFlushNo = (() => {
      if (!value) return 1;
      const batchHarvests = harvests.filter((h) => h.batchId === value);
      if (batchHarvests.length === 0) return 1;
      const maxFlushNo = Math.max(...batchHarvests.map((h) => h.flushNo));
      return maxFlushNo + 1;
    })();
    form.setFieldsValue({ flushNo: nextFlushNo });
  };

  const handleGradingChange = () => {
    form.validateFields(['grading']).catch(() => {});
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();

      const gradingSum =
        values.grading.special +
        values.grading.grade1 +
        values.grading.grade2 +
        values.grading.substandard;

      if (gradingSum !== values.totalWeight) {
        message.error(`分级总和(${gradingSum}kg)必须等于总产量(${values.totalWeight}kg)`);
        return;
      }

      const harvestData = {
        batchId: values.batchId,
        date: values.date.format('YYYY-MM-DD'),
        flushNo: values.flushNo,
        totalWeight: values.totalWeight,
        grading: values.grading,
        sales: values.sales?.buyer
          ? {
              buyer: values.sales.buyer,
              unitPrice: values.sales.unitPrice,
              totalAmount: calculatedAmount,
            }
          : undefined,
        operatorId: user?.id || '',
      };

      addHarvest(harvestData);
      message.success('收获记录创建成功！');
      navigate(-1);
    } catch (error) {
      console.error('表单提交失败:', error);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button
          icon={<ArrowLeft size={18} />}
          onClick={() => navigate(-1)}
          className="border-gray-300"
        >
          返回
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-gray-800 font-serif">新增采收记录</h1>
          <p className="text-gray-500">录入食用菌采收信息</p>
        </div>
      </div>

      <Card className="shadow-md rounded-xl border-0">
        <Form
          form={form}
          layout="vertical"
          initialValues={{
            date: dayjs(),
            flushNo: 1,
            grading: {
              special: 0,
              grade1: 0,
              grade2: 0,
              substandard: 0,
            },
          }}
        >
          <Row gutter={[24, 16]}>
            <Col xs={24} md={12}>
              <Form.Item
                name="batchId"
                label="批次"
                rules={[{ required: true, message: '请选择批次' }]}
              >
                <Select
                  placeholder="请选择批次"
                  onChange={handleBatchChange}
                  showSearch
                  optionFilterProp="children"
                >
                  {availableBatches.map((batch) => (
                    <Option key={batch.id} value={batch.id}>
                      {batch.batchNo} - {batch.variety}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item
                name="date"
                label="采收日期"
                rules={[{ required: true, message: '请选择采收日期' }]}
              >
                <DatePicker
                  className="w-full"
                  placeholder="请选择采收日期"
                  format="YYYY-MM-DD"
                />
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item
                name="flushNo"
                label="潮次"
                rules={[
                  { required: true, message: '请输入潮次' },
                  { type: 'number', min: 1, message: '潮次至少为1' },
                ]}
                extra={
                  batchId ? (
                    <span className="text-xs text-gray-500">
                      系统建议：第 <span className="font-semibold text-[#2D5A27]">{calculatedFlushNo}</span> 潮
                      {calculatedFlushNo > 1 && ` (该批次已有 ${calculatedFlushNo - 1} 潮采收记录)`}
                    </span>
                  ) : (
                    <span className="text-xs text-gray-400">请先选择批次以获取建议潮次</span>
                  )
                }
              >
                <InputNumber
                  className="w-full"
                  min={1}
                  placeholder="请输入潮次"
                  addonAfter="潮"
                />
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item
                name="totalWeight"
                label="总产量(kg)"
                rules={[
                  { required: true, message: '请输入总产量' },
                  { type: 'number', min: 0, message: '总产量不能为负数' },
                ]}
              >
                <InputNumber
                  className="w-full"
                  min={0}
                  step={0.1}
                  placeholder="请输入总产量"
                />
              </Form.Item>
            </Col>
          </Row>

          <div className="my-6">
            <Title level={5} className="!mb-0 !text-gray-700">
              分级录入
            </Title>
            <Text type="secondary" className="text-sm">
              各等级重量之和必须等于总产量
            </Text>
          </div>

          <Row gutter={[24, 16]}>
            <Col xs={24} sm={12} md={6}>
              <Form.Item
                name={['grading', 'special']}
                label="特级(kg)"
                rules={[
                  { required: true, message: '请输入特级重量' },
                  { type: 'number', min: 0, message: '不能为负数' },
                  { validator: validateGradingTotal },
                ]}
              >
                <InputNumber
                  className="w-full"
                  min={0}
                  step={0.1}
                  placeholder="特级"
                  onChange={handleGradingChange}
                />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={6}>
              <Form.Item
                name={['grading', 'grade1']}
                label="一级(kg)"
                rules={[
                  { required: true, message: '请输入一级重量' },
                  { type: 'number', min: 0, message: '不能为负数' },
                  { validator: validateGradingTotal },
                ]}
              >
                <InputNumber
                  className="w-full"
                  min={0}
                  step={0.1}
                  placeholder="一级"
                  onChange={handleGradingChange}
                />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={6}>
              <Form.Item
                name={['grading', 'grade2']}
                label="二级(kg)"
                rules={[
                  { required: true, message: '请输入二级重量' },
                  { type: 'number', min: 0, message: '不能为负数' },
                  { validator: validateGradingTotal },
                ]}
              >
                <InputNumber
                  className="w-full"
                  min={0}
                  step={0.1}
                  placeholder="二级"
                  onChange={handleGradingChange}
                />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={6}>
              <Form.Item
                name={['grading', 'substandard']}
                label="等外(kg)"
                rules={[
                  { required: true, message: '请输入等外重量' },
                  { type: 'number', min: 0, message: '不能为负数' },
                  { validator: validateGradingTotal },
                ]}
              >
                <InputNumber
                  className="w-full"
                  min={0}
                  step={0.1}
                  placeholder="等外"
                  onChange={handleGradingChange}
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={[24, 16]}>
            <Col xs={24}>
              <div className="bg-gray-50 p-4 rounded-lg flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Calculator size={18} className="text-gray-500" />
                  <span className="text-gray-600">分级总和：</span>
                  <span
                    className={`font-bold text-lg ${
                      gradingTotal === totalWeight
                        ? 'text-green-600'
                        : 'text-red-600'
                    }`}
                  >
                    {gradingTotal.toFixed(1)} kg
                  </span>
                </div>
                <div className="text-gray-500">
                  总产量：<span className="font-semibold">{totalWeight?.toFixed(1) || 0} kg</span>
                </div>
              </div>
            </Col>
          </Row>

          <div className="my-6">
            <Title level={5} className="!mb-0 !text-gray-700">
              销售信息
            </Title>
            <Text type="secondary" className="text-sm">
              如已销售请填写，未销售可留空
            </Text>
          </div>

          <Row gutter={[24, 16]}>
            <Col xs={24} md={8}>
              <Form.Item
                name={['sales', 'buyer']}
                label="客户"
              >
                <Input placeholder="请输入客户名称" />
              </Form.Item>
            </Col>

            <Col xs={24} md={8}>
              <Form.Item
                name={['sales', 'unitPrice']}
                label="单价(元/kg)"
                rules={[
                  {
                    validator: (_, value) => {
                      const buyer = form.getFieldValue(['sales', 'buyer']);
                      if (buyer && (value === undefined || value === null || value === '')) {
                        return Promise.reject(new Error('请输入单价'));
                      }
                      if (value !== undefined && value !== null && value < 0) {
                        return Promise.reject(new Error('单价不能为负数'));
                      }
                      return Promise.resolve();
                    },
                  },
                ]}
              >
                <InputNumber
                  className="w-full"
                  min={0}
                  step={0.1}
                  placeholder="请输入单价"
                />
              </Form.Item>
            </Col>

            <Col xs={24} md={8}>
              <Form.Item label="金额(元)">
                <InputNumber
                  className="w-full"
                  value={calculatedAmount}
                  disabled
                  formatter={(value) =>
                    `¥ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
                  }
                />
              </Form.Item>
            </Col>
          </Row>

          <div className="flex justify-end gap-4 pt-4 border-t border-gray-100">
            <Space>
              <Button onClick={() => navigate(-1)}>取消</Button>
              <Button
                type="primary"
                size="large"
                icon={<Save size={18} />}
                onClick={handleSubmit}
                className="bg-gradient-to-r from-[#2D5A27] to-[#3a6b32] hover:from-[#3a6b32] hover:to-[#2D5A27] border-0"
              >
                保存记录
              </Button>
            </Space>
          </div>
        </Form>
      </Card>
    </div>
  );
};

const HarvestNew = () => {
  return (
    <ProtectedRoute allowedRoles={['owner', 'worker']}>
      <HarvestNewContent />
    </ProtectedRoute>
  );
};

export default HarvestNew;
