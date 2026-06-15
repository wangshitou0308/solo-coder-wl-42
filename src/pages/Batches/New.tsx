import { useMemo } from 'react';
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
} from 'antd';
import { ArrowLeft, Save } from 'lucide-react';
import dayjs from 'dayjs';
import { useDataStore } from '../../store/dataStore';
import { useAuthStore } from '../../store/authStore';
import ProtectedRoute from '../../components/Common/ProtectedRoute';
import {
  LocationType,
  LOCATION_TYPE_LABELS,
  MushroomBatch,
} from '../../types';

const { Option } = Select;
const { TextArea } = Input;

interface BatchFormData {
  variety: string;
  inoculationDate: dayjs.Dayjs;
  mediumFormula: string;
  sterilizationMethod: string;
  locationType: LocationType;
  locationName: string;
  shelfNo: string;
  quantity: number;
}

const getPinyinInitial = (str: string): string => {
  const pinyinMap: Record<string, string> = {
    '香': 'X', '菇': 'G', '平': 'P', '金': 'J', '针': 'Z',
    '杏': 'X', '鲍': 'B', '木': 'M', '耳': 'E',
  };
  return str.split('').map(char => pinyinMap[char] || char[0]?.toUpperCase() || '').join('');
};

const generateBatchNo = (variety: string, batches: MushroomBatch[]): string => {
  const year = new Date().getFullYear();
  const prefix = getPinyinInitial(variety);
  const yearBatches = batches.filter(b => b.batchNo.startsWith(`${prefix}-${year}`));
  const maxNo = yearBatches.reduce((max, b) => {
    const match = b.batchNo.match(/\d+$/);
    const num = match ? parseInt(match[0], 10) : 0;
    return num > max ? num : max;
  }, 0);
  return `${prefix}-${year}-${String(maxNo + 1).padStart(3, '0')}`;
};

const BatchNewContent = () => {
  const navigate = useNavigate();
  const [form] = Form.useForm<BatchFormData>();
  const { addBatch, systemConfig, batches } = useDataStore();
  const { user } = useAuthStore();

  const locationType = Form.useWatch('locationType', form);

  const locationNames = useMemo(() => {
    if (locationType === 'cultivation_room') {
      return systemConfig.cultivationRooms || [];
    }
    if (locationType === 'fruiting_shed') {
      return systemConfig.fruitingSheds || [];
    }
    return [];
  }, [locationType, systemConfig]);

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      const batchNo = generateBatchNo(values.variety, batches);

      const batchData = {
        batchNo,
        variety: values.variety,
        inoculationDate: values.inoculationDate.format('YYYY-MM-DD'),
        mediumFormula: values.mediumFormula,
        sterilizationMethod: values.sterilizationMethod,
        location: {
          type: values.locationType,
          name: values.locationName,
          shelfNo: values.shelfNo,
        },
        status: 'incubation' as const,
        quantity: values.quantity,
        currentQuantity: values.quantity,
      };

      addBatch(batchData);
      message.success('批次创建成功！');
      navigate('/batches');
    } catch (error) {
      console.error('表单提交失败:', error);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button
          icon={<ArrowLeft size={18} />}
          onClick={() => navigate('/batches')}
          className="border-gray-300"
        >
          返回列表
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-gray-800 font-serif">新增菌棒批次</h1>
          <p className="text-gray-500">创建新的菌棒批次档案</p>
        </div>
      </div>

      <Card className="shadow-md rounded-xl border-0">
        <Form
          form={form}
          layout="vertical"
          initialValues={{
            locationType: 'cultivation_room',
          }}
        >
          <Row gutter={[24, 16]}>
            <Col xs={24} md={12}>
              <Form.Item
                name="variety"
                label="品种"
                rules={[{ required: true, message: '请选择品种' }]}
              >
                <Select placeholder="请选择品种">
                  {systemConfig.varieties?.map((v: string) => (
                    <Option key={v} value={v}>{v}</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item
                name="inoculationDate"
                label="接种日期"
                rules={[{ required: true, message: '请选择接种日期' }]}
              >
                <DatePicker
                  className="w-full"
                  placeholder="请选择接种日期"
                  format="YYYY-MM-DD"
                />
              </Form.Item>
            </Col>

            <Col xs={24}>
              <Form.Item
                name="mediumFormula"
                label="培养基配方"
                rules={[{ required: true, message: '请填写培养基配方' }]}
              >
                <TextArea
                  rows={3}
                  placeholder="例如：硬木屑78%+麸皮20%+石膏1%+红糖1%"
                />
              </Form.Item>
            </Col>

            <Col xs={24}>
              <Form.Item
                name="sterilizationMethod"
                label="灭菌方式"
                rules={[{ required: true, message: '请选择灭菌方式' }]}
              >
                <Select placeholder="请选择灭菌方式">
                  {systemConfig.sterilizationMethods?.map((m: string) => (
                    <Option key={m} value={m}>{m}</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>

            <Col xs={24} md={8}>
              <Form.Item
                name="locationType"
                label="位置类型"
                rules={[{ required: true, message: '请选择位置类型' }]}
              >
                <Select placeholder="请选择位置类型">
                  {Object.entries(LOCATION_TYPE_LABELS).map(([value, label]) => (
                    <Option key={value} value={value}>{label}</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>

            <Col xs={24} md={8}>
              <Form.Item
                name="locationName"
                label="位置名称"
                rules={[{ required: true, message: '请选择位置名称' }]}
              >
                <Select
                  placeholder={locationType ? '请选择位置名称' : '请先选择位置类型'}
                  disabled={!locationType}
                >
                  {locationNames.map((name: string) => (
                    <Option key={name} value={name}>{name}</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>

            <Col xs={24} md={8}>
              <Form.Item
                name="shelfNo"
                label="架号"
                rules={[{ required: true, message: '请填写架号' }]}
              >
                <Input placeholder="例如：A-1" />
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item
                name="quantity"
                label="数量（棒）"
                rules={[
                  { required: true, message: '请填写数量' },
                  { type: 'number', min: 1, message: '数量至少为1' },
                ]}
              >
                <InputNumber
                  className="w-full"
                  min={1}
                  placeholder="请输入菌棒数量"
                />
              </Form.Item>
            </Col>
          </Row>

          <div className="flex justify-end gap-4 pt-4 border-t border-gray-100">
            <Space>
              <Button onClick={() => navigate('/batches')}>
                取消
              </Button>
              <Button
                type="primary"
                size="large"
                icon={<Save size={18} />}
                onClick={handleSubmit}
                className="bg-gradient-to-r from-[#2D5A27] to-[#3a6b32] hover:from-[#3a6b32] hover:to-[#2D5A27] border-0"
              >
                保存批次
              </Button>
            </Space>
          </div>
        </Form>
      </Card>
    </div>
  );
};

const BatchNew = () => {
  return (
    <ProtectedRoute allowedRoles={['owner']}>
      <BatchNewContent />
    </ProtectedRoute>
  );
};

export default BatchNew;
