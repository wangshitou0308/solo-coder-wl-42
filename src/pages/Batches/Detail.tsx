import { useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Card,
  Descriptions,
  Timeline,
  Table,
  Tag,
  Button,
  Space,
  Row,
  Col,
  Empty,
} from 'antd';
import { ArrowLeft, Package, MapPin, FlaskConical, Flame, History } from 'lucide-react';
import ReactECharts from 'echarts-for-react';
import { useDataStore } from '../../store/dataStore';
import {
  STATUS_LABELS,
  STATUS_COLORS,
  LOCATION_TYPE_LABELS,
  PROCESSING_LABELS,
  HarvestRecord,
  ProcessingRecord,
} from '../../types';

const BatchDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { batches, harvests, processings, users } = useDataStore();

  const batch = useMemo(() => {
    return batches.find((b) => b.id === id);
  }, [batches, id]);

  const batchHarvests = useMemo(() => {
    return harvests.filter((h) => h.batchId === id);
  }, [harvests, id]);

  const batchProcessings = useMemo(() => {
    return processings.filter((p) => p.batchId === id);
  }, [processings, id]);

  const flushChartOption = useMemo(() => {
    const flushData = batchHarvests
      .sort((a, b) => a.flushNo - b.flushNo)
      .map((h) => ({
        flush: `第${h.flushNo}潮`,
        totalWeight: h.totalWeight,
        special: h.grading.special,
        grade1: h.grading.grade1,
        grade2: h.grading.grade2,
        substandard: h.grading.substandard,
      }));

    return {
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow',
        },
      },
      legend: {
        data: ['总产量', '特级', '一级', '二级', '等外品'],
        bottom: 0,
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '15%',
        top: '10%',
        containLabel: true,
      },
      xAxis: {
        type: 'category',
        data: flushData.map((d) => d.flush),
      },
      yAxis: {
        type: 'value',
        name: '重量(kg)',
      },
      series: [
        {
          name: '总产量',
          type: 'bar',
          data: flushData.map((d) => d.totalWeight),
          itemStyle: {
            color: '#2D5A27',
          },
          barWidth: '20%',
        },
        {
          name: '特级',
          type: 'bar',
          stack: 'grading',
          data: flushData.map((d) => d.special),
          itemStyle: {
            color: '#fbbf24',
          },
        },
        {
          name: '一级',
          type: 'bar',
          stack: 'grading',
          data: flushData.map((d) => d.grade1),
          itemStyle: {
            color: '#22c55e',
          },
        },
        {
          name: '二级',
          type: 'bar',
          stack: 'grading',
          data: flushData.map((d) => d.grade2),
          itemStyle: {
            color: '#3b82f6',
          },
        },
        {
          name: '等外品',
          type: 'bar',
          stack: 'grading',
          data: flushData.map((d) => d.substandard),
          itemStyle: {
            color: '#9ca3af',
          },
        },
      ],
    };
  }, [batchHarvests]);

  const getOperatorName = (operatorId: string) => {
    const user = users.find((u) => u.id === operatorId);
    return user?.name || operatorId;
  };

  const harvestColumns = [
    {
      title: '采收日期',
      dataIndex: 'date',
      key: 'date',
      width: 120,
    },
    {
      title: '潮次',
      dataIndex: 'flushNo',
      key: 'flushNo',
      width: 80,
      render: (flushNo: number) => <Tag color="blue">{flushNo} 潮</Tag>,
    },
    {
      title: '总产量(kg)',
      dataIndex: 'totalWeight',
      key: 'totalWeight',
      width: 120,
      render: (weight: number) => <span className="font-semibold">{weight}</span>,
    },
    {
      title: '分级情况',
      key: 'grading',
      render: (_: unknown, record: HarvestRecord) => (
        <div className="space-y-1">
          <div className="flex gap-4 text-sm">
            <span className="text-yellow-600">特级: {record.grading.special}kg</span>
            <span className="text-green-600">一级: {record.grading.grade1}kg</span>
            <span className="text-blue-600">二级: {record.grading.grade2}kg</span>
            <span className="text-gray-500">等外: {record.grading.substandard}kg</span>
          </div>
        </div>
      ),
    },
    {
      title: '销售信息',
      key: 'sales',
      render: (_: unknown, record: HarvestRecord) => {
        if (!record.sales) return <span className="text-gray-400">未销售</span>;
        return (
          <div className="text-sm">
            <p>客户: {record.sales.buyer}</p>
            <p>
              单价: ¥{record.sales.unitPrice}/kg · 金额: ¥{record.sales.totalAmount}
            </p>
          </div>
        );
      },
    },
    {
      title: '操作员',
      dataIndex: 'operatorId',
      key: 'operatorId',
      width: 100,
      render: (operatorId: string) => getOperatorName(operatorId),
    },
  ];

  const processingColumns = [
    {
      title: '加工日期',
      dataIndex: 'date',
      key: 'date',
      width: 120,
    },
    {
      title: '加工方式',
      dataIndex: 'method',
      key: 'method',
      width: 100,
      render: (method: string) => (
        <Tag color="purple">{PROCESSING_LABELS[method]}</Tag>
      ),
    },
    {
      title: '原料重量(kg)',
      dataIndex: 'rawWeight',
      key: 'rawWeight',
      width: 120,
    },
    {
      title: '成品重量(kg)',
      dataIndex: 'finishedWeight',
      key: 'finishedWeight',
      width: 120,
    },
    {
      title: '出品率',
      key: 'yieldRate',
      width: 100,
      render: (_: unknown, record: ProcessingRecord) => (
        <span className="font-semibold text-green-600">
          {((record.finishedWeight / record.rawWeight) * 100).toFixed(1)}%
        </span>
      ),
    },
    {
      title: '库存(kg)',
      dataIndex: 'stock',
      key: 'stock',
      width: 100,
    },
    {
      title: '备注',
      dataIndex: 'notes',
      key: 'notes',
    },
  ];

  if (!batch) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <Empty description="未找到该批次信息" />
        <Button onClick={() => navigate('/batches')} className="mt-4">
          返回列表
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Space>
          <Button
            icon={<ArrowLeft size={16} />}
            onClick={() => navigate('/batches')}
          >
            返回列表
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-gray-800 font-serif">
              批次详情 - {batch.batchNo}
            </h1>
            <p className="text-gray-500">查看批次完整信息和相关记录</p>
          </div>
        </Space>
        <Tag color={STATUS_COLORS[batch.status]} className="text-base px-4 py-1">
          {STATUS_LABELS[batch.status]}
        </Tag>
      </div>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={14}>
          <Card
            title={
              <Space>
                <Package size={18} className="text-[#2D5A27]" />
                <span>基础信息</span>
              </Space>
            }
            className="shadow-md rounded-xl border-0"
          >
            <Descriptions column={2} bordered size="small">
              <Descriptions.Item label="批次编号">{batch.batchNo}</Descriptions.Item>
              <Descriptions.Item label="品种">
                <Tag color="green">{batch.variety}</Tag>
              </Descriptions.Item>
              <Descriptions.Item label="接种日期">{batch.inoculationDate}</Descriptions.Item>
              <Descriptions.Item label="创建日期">{batch.createdAt}</Descriptions.Item>
              <Descriptions.Item label="初始数量">
                {batch.quantity} 棒
              </Descriptions.Item>
              <Descriptions.Item label="当前数量">
                <span className="font-semibold text-[#2D5A27]">
                  {batch.currentQuantity} 棒
                </span>
              </Descriptions.Item>
              <Descriptions.Item label="损耗">
                <span className={batch.quantity - batch.currentQuantity > 0 ? 'text-red-500' : 'text-gray-500'}>
                  {batch.quantity - batch.currentQuantity} 棒
                </span>
              </Descriptions.Item>
              <Descriptions.Item label="当前状态">
                <Tag color={STATUS_COLORS[batch.status]}>
                  {STATUS_LABELS[batch.status]}
                </Tag>
              </Descriptions.Item>
            </Descriptions>
          </Card>
        </Col>

        <Col xs={24} lg={10}>
          <Card
            title={
              <Space>
                <MapPin size={18} className="text-[#2D5A27]" />
                <span>位置信息</span>
              </Space>
            }
            className="shadow-md rounded-xl border-0 h-full"
          >
            <Descriptions column={1} bordered size="small">
              <Descriptions.Item label="位置类型">
                {LOCATION_TYPE_LABELS[batch.location.type]}
              </Descriptions.Item>
              <Descriptions.Item label="位置名称">
                {batch.location.name}
              </Descriptions.Item>
              <Descriptions.Item label="架号">
                {batch.location.shelfNo}
              </Descriptions.Item>
            </Descriptions>
          </Card>
        </Col>

        <Col xs={24} lg={12}>
          <Card
            title={
              <Space>
                <FlaskConical size={18} className="text-[#2D5A27]" />
                <span>培养基配方</span>
              </Space>
            }
            className="shadow-md rounded-xl border-0"
          >
            <p className="text-gray-700 leading-relaxed">{batch.mediumFormula}</p>
          </Card>
        </Col>

        <Col xs={24} lg={12}>
          <Card
            title={
              <Space>
                <Flame size={18} className="text-[#2D5A27]" />
                <span>灭菌方式</span>
              </Space>
            }
            className="shadow-md rounded-xl border-0"
          >
            <p className="text-gray-700 leading-relaxed">{batch.sterilizationMethod}</p>
          </Card>
        </Col>
      </Row>

      <Card
        title={
          <Space>
            <History size={18} className="text-[#2D5A27]" />
            <span>状态历史</span>
          </Space>
        }
        className="shadow-md rounded-xl border-0"
      >
        <Timeline
          items={batch.statusHistory
            .slice()
            .reverse()
            .map((history) => ({
              color: STATUS_COLORS[history.status] === 'blue' ? '#3b82f6' :
                     STATUS_COLORS[history.status] === 'cyan' ? '#06b6d4' :
                     STATUS_COLORS[history.status] === 'green' ? '#22c55e' :
                     STATUS_COLORS[history.status] === 'orange' ? '#f97316' : '#ef4444',
              children: (
                <div>
                  <p className="font-medium">
                    <Tag color={STATUS_COLORS[history.status]}>
                      {STATUS_LABELS[history.status]}
                    </Tag>
                    <span className="ml-2 text-gray-500 text-sm">{history.date}</span>
                  </p>
                  <p className="text-gray-600">{history.note}</p>
                </div>
              ),
            }))}
        />
      </Card>

      {batchHarvests.length > 0 && (
        <Card
          title="各潮次产量对比"
          className="shadow-md rounded-xl border-0"
        >
          <ReactECharts
            option={flushChartOption}
            style={{ height: '350px' }}
            notMerge={true}
            lazyUpdate={true}
          />
        </Card>
      )}

      <Card
        title="采收记录"
        className="shadow-md rounded-xl border-0"
        extra={<Tag color="blue">共 {batchHarvests.length} 条</Tag>}
      >
        {batchHarvests.length > 0 ? (
          <Table
            columns={harvestColumns}
            dataSource={batchHarvests}
            rowKey="id"
            pagination={{
              pageSize: 10,
              showSizeChanger: true,
              showQuickJumper: true,
              showTotal: (total) => `共 ${total} 条记录`,
            }}
            scroll={{ x: 900 }}
          />
        ) : (
          <Empty description="暂无采收记录" />
        )}
      </Card>

      <Card
        title="加工记录"
        className="shadow-md rounded-xl border-0"
        extra={<Tag color="purple">共 {batchProcessings.length} 条</Tag>}
      >
        {batchProcessings.length > 0 ? (
          <Table
            columns={processingColumns}
            dataSource={batchProcessings}
            rowKey="id"
            pagination={{
              pageSize: 10,
              showSizeChanger: true,
              showQuickJumper: true,
              showTotal: (total) => `共 ${total} 条记录`,
            }}
            scroll={{ x: 800 }}
          />
        ) : (
          <Empty description="暂无加工记录" />
        )}
      </Card>
    </div>
  );
};

export default BatchDetail;
