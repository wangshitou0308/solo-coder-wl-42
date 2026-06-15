import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Form,
  DatePicker,
  Select,
  InputNumber,
  Input,
  Button,
  Card,
  Space,
  Row,
  Col,
  Divider,
  message,
} from 'antd';
import { PlusOutlined, DeleteOutlined, ArrowLeftOutlined } from '@ant-design/icons';
import dayjs, { Dayjs } from 'dayjs';
import { useDataStore } from '../../store/dataStore';
import { useAuthStore } from '../../store/authStore';
import {
  LocationType,
  CONTAMINATION_LABELS,
  LOCATION_TYPE_LABELS,
} from '../../types';
import { generateId } from '../../utils/storage';

const { Option } = Select;
const { TextArea } = Input;

interface ContaminationFormItem {
  type: string;
  affectedCount: number;
  disposalMethod: string;
}

interface InspectionFormValues {
  date: Dayjs;
  locationType: LocationType;
  locationName: string;
  temperature: number;
  humidity: number;
  co2: number;
  notes: string;
  contaminations: ContaminationFormItem[];
}

const InspectionNew = () => {
  const navigate = useNavigate();
  const { addInspection, systemConfig } = useDataStore();
  const { user } = useAuthStore();
  const [form] = Form.useForm<InspectionFormValues>();
  const [locationType, setLocationType] = useState<LocationType>('cultivation_room');
  const [submitting, setSubmitting] = useState(false);

  const locationNames = locationType === 'cultivation_room'
    ? systemConfig.cultivationRooms || []
    : systemConfig.fruitingSheds || [];

  const handleLocationTypeChange = (value: LocationType) => {
    setLocationType(value);
    form.setFieldsValue({ locationName: undefined });
  };

  const handleSubmit = async (values: InspectionFormValues) => {
    if (!user) {
      message.error('请先登录');
      return;
    }

    setSubmitting(true);
    try {
      const contaminations = values.contaminations?.map((item) => ({
        id: generateId('contam'),
        inspectionId: '',
        type: item.type as 'green_mold' | 'trichoderma' | 'neurospora' | 'bacterial',
        affectedCount: item.affectedCount,
        disposalMethod: item.disposalMethod,
        handled: false,
      })) || [];

      addInspection({
        date: values.date.format('YYYY-MM-DD'),
        location: {
          type: values.locationType,
          name: values.locationName,
        },
        temperature: values.temperature,
        humidity: values.humidity,
        co2: values.co2,
        operatorId: user.id,
        notes: values.notes || '',
        contaminations,
      });

      message.success('检查记录创建成功！');
      navigate('/inspections');
    } catch (error) {
      console.error('创建检查记录失败:', error);
      message.error('创建失败，请重试');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button
          icon={<ArrowLeftOutlined />}
          onClick={() => navigate('/inspections')}
        >
          返回
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-gray-800 font-serif">新增检查记录</h1>
          <p className="text-gray-500">记录环境参数和杂菌感染情况</p>
        </div>
      </div>

      <Card className="shadow-md rounded-xl border-0">
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={{
            date: dayjs(),
            locationType: 'cultivation_room',
            contaminations: [],
          }}
        >
          <Row gutter={24}>
            <Col xs={24} md={12}>
              <Form.Item
                name="date"
                label="检查日期"
                rules={[{ required: true, message: '请选择检查日期' }]}
              >
                <DatePicker
                  style={{ width: '100%' }}
                  format="YYYY-MM-DD"
                  placeholder="请选择日期"
                />
              </Form.Item>
            </Col>
          </Row>

          <Divider orientation="left">位置信息</Divider>

          <Row gutter={24}>
            <Col xs={24} md={12}>
              <Form.Item
                name="locationType"
                label="位置类型"
                rules={[{ required: true, message: '请选择位置类型' }]}
              >
                <Select
                  placeholder="请选择位置类型"
                  onChange={handleLocationTypeChange}
                >
                  {Object.entries(LOCATION_TYPE_LABELS).map(([value, label]) => (
                    <Option key={value} value={value}>{label}</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item
                name="locationName"
                label="位置名称"
                rules={[{ required: true, message: '请选择位置名称' }]}
              >
                <Select placeholder="请选择位置名称">
                  {locationNames.map((name: string) => (
                    <Option key={name} value={name}>{name}</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Divider orientation="left">环境参数</Divider>

          <Row gutter={24}>
            <Col xs={24} sm={8}>
              <Form.Item
                name="temperature"
                label="温度 (℃)"
                rules={[
                  { required: true, message: '请输入温度' },
                  { type: 'number', min: 0, max: 50, message: '温度应在 0-50℃ 之间' },
                ]}
              >
                <InputNumber
                  style={{ width: '100%' }}
                  min={0}
                  max={50}
                  step={0.1}
                  placeholder="请输入温度"
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={8}>
              <Form.Item
                name="humidity"
                label="湿度 (%)"
                rules={[
                  { required: true, message: '请输入湿度' },
                  { type: 'number', min: 0, max: 100, message: '湿度应在 0-100% 之间' },
                ]}
              >
                <InputNumber
                  style={{ width: '100%' }}
                  min={0}
                  max={100}
                  step={1}
                  placeholder="请输入湿度"
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={8}>
              <Form.Item
                name="co2"
                label="CO₂ 浓度 (ppm)"
                rules={[
                  { required: true, message: '请输入 CO₂ 浓度' },
                  { type: 'number', min: 0, max: 10000, message: 'CO₂ 浓度应在 0-10000 ppm 之间' },
                ]}
              >
                <InputNumber
                  style={{ width: '100%' }}
                  min={0}
                  max={10000}
                  step={50}
                  placeholder="请输入 CO₂ 浓度"
                />
              </Form.Item>
            </Col>
          </Row>

          <Divider orientation="left">杂菌感染记录</Divider>

          <Form.List name="contaminations">
            {(fields, { add, remove }) => (
              <>
                {fields.map(({ key, name, ...restField }) => (
                  <Card
                    key={key}
                    size="small"
                    className="mb-4"
                    extra={
                      <Button
                        type="text"
                        danger
                        icon={<DeleteOutlined />}
                        onClick={() => remove(name)}
                      >
                        删除
                      </Button>
                    }
                    title={`感染记录 ${key + 1}`}
                  >
                    <Row gutter={16}>
                      <Col xs={24} sm={8}>
                        <Form.Item
                          {...restField}
                          name={[name, 'type']}
                          label="感染类型"
                          rules={[{ required: true, message: '请选择感染类型' }]}
                        >
                          <Select placeholder="请选择感染类型">
                            {systemConfig.contaminationTypes?.map((item: { value: string; label: string }) => (
                              <Option key={item.value} value={item.value}>
                                {item.label}
                              </Option>
                            ))}
                          </Select>
                        </Form.Item>
                      </Col>
                      <Col xs={24} sm={8}>
                        <Form.Item
                          {...restField}
                          name={[name, 'affectedCount']}
                          label="感染数量 (棒)"
                          rules={[
                            { required: true, message: '请输入感染数量' },
                            { type: 'number', min: 1, message: '感染数量至少为 1' },
                          ]}
                        >
                          <InputNumber
                            style={{ width: '100%' }}
                            min={1}
                            step={1}
                            placeholder="请输入感染数量"
                          />
                        </Form.Item>
                      </Col>
                      <Col xs={24} sm={8}>
                        <Form.Item
                          {...restField}
                          name={[name, 'disposalMethod']}
                          label="处置方式"
                          rules={[{ required: true, message: '请填写处置方式' }]}
                        >
                          <Input placeholder="请填写处置方式" />
                        </Form.Item>
                      </Col>
                    </Row>
                  </Card>
                ))}
                <Form.Item>
                  <Button
                    type="dashed"
                    onClick={() => add()}
                    icon={<PlusOutlined />}
                    style={{ width: '100%' }}
                  >
                    添加感染记录
                  </Button>
                </Form.Item>
              </>
            )}
          </Form.List>

          <Divider orientation="left">备注信息</Divider>

          <Form.Item
            name="notes"
            label="备注"
          >
            <TextArea
              rows={4}
              placeholder="请输入其他需要记录的信息..."
            />
          </Form.Item>

          <Form.Item>
            <Space>
              <Button
                type="primary"
                htmlType="submit"
                size="large"
                loading={submitting}
                className="bg-gradient-to-r from-[#2D5A27] to-[#3a6b32] hover:from-[#3a6b32] hover:to-[#2D5A27] border-0"
              >
                提交记录
              </Button>
              <Button
                size="large"
                onClick={() => navigate('/inspections')}
              >
                取消
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
};

export default InspectionNew;
