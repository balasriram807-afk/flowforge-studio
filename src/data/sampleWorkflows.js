// flowforge-studio (c) 2026 BALA SRI RAM S. (balasriram807-afk). All rights reserved. https://github.com/balasriram807-afk/flowforge-studio
/**
 * Three complete, runnable sample workflows for FlowForge.
 */

export function createSampleWorkflows() {
  const now = new Date().toISOString();

  return [
    {
      id: 'sample_text_transform',
      name: 'Text Transform Pipeline',
      description: 'Start → Input → Transform (Uppercase & Prefix) → Output',
      status: 'Ready',
      isSample: true,
      updatedAt: now,
      nodes: [
        {
          id: 'start_1',
          type: 'flowNode',
          position: { x: 80, y: 180 },
          data: {
            nodeType: 'start',
            label: 'Start Pipeline',
            config: {
              dataMode: 'none',
              initialData: '',
            },
          },
        },
        {
          id: 'input_1',
          type: 'flowNode',
          position: { x: 350, y: 180 },
          data: {
            nodeType: 'input',
            label: 'User Message',
            config: {
              valueType: 'text',
              value: '  welcome to flowforge automation studio  ',
              booleanValue: true,
              useUpstreamIfPresent: false,
            },
          },
        },
        {
          id: 'transform_1',
          type: 'flowNode',
          position: { x: 630, y: 180 },
          data: {
            nodeType: 'transform',
            label: 'Trim & Clean',
            config: {
              operation: 'trim',
              prefix: 'FLOWFORGE // ',
              suffix: '!',
              fieldPath: '',
              mappingJson: '{}',
              formatTemplate: 'Result: {{value}}',
              prettyJson: true,
            },
          },
        },
        {
          id: 'transform_2',
          type: 'flowNode',
          position: { x: 910, y: 180 },
          data: {
            nodeType: 'transform',
            label: 'Uppercase Text',
            config: {
              operation: 'uppercase',
              prefix: '',
              suffix: '',
              fieldPath: '',
              mappingJson: '{}',
              formatTemplate: '{{value}}',
              prettyJson: true,
            },
          },
        },
        {
          id: 'output_1',
          type: 'flowNode',
          position: { x: 1190, y: 180 },
          data: {
            nodeType: 'output',
            label: 'Formatted Output',
            config: {
              outputLabel: 'Formatted Message',
              displayMode: 'text',
            },
          },
        },
      ],
      edges: [
        { id: 'e_s1_i1', source: 'start_1', target: 'input_1', sourceHandle: 'out', targetHandle: 'in' },
        { id: 'e_i1_t1', source: 'input_1', target: 'transform_1', sourceHandle: 'out', targetHandle: 'in' },
        { id: 'e_t1_t2', source: 'transform_1', target: 'transform_2', sourceHandle: 'out', targetHandle: 'in' },
        { id: 'e_t2_o1', source: 'transform_2', target: 'output_1', sourceHandle: 'out', targetHandle: 'in' },
      ],
    },
    {
      id: 'sample_array_filter',
      name: 'Dataset Score Filter',
      description: 'Start → Input (JSON Array) → Filter (score >= 80) → Output',
      status: 'Ready',
      isSample: true,
      updatedAt: now,
      nodes: [
        {
          id: 'start_2',
          type: 'flowNode',
          position: { x: 100, y: 180 },
          data: {
            nodeType: 'start',
            label: 'Start Filter Job',
            config: {
              dataMode: 'none',
              initialData: '',
            },
          },
        },
        {
          id: 'input_2',
          type: 'flowNode',
          position: { x: 380, y: 180 },
          data: {
            nodeType: 'input',
            label: 'Student Scores',
            config: {
              valueType: 'array',
              value: JSON.stringify(
                [
                  { name: 'Aarav', score: 92, track: 'ML' },
                  { name: 'Maya', score: 74, track: 'Web' },
                  { name: 'Rohan', score: 86, track: 'Data' },
                  { name: 'Elena', score: 63, track: 'Cloud' },
                  { name: 'Zara', score: 95, track: 'AI' },
                ],
                null,
                2
              ),
              booleanValue: true,
              useUpstreamIfPresent: false,
            },
          },
        },
        {
          id: 'filter_2',
          type: 'flowNode',
          position: { x: 670, y: 180 },
          data: {
            nodeType: 'filter',
            label: 'High Performers',
            config: {
              operator: 'greaterOrEqual',
              compareValue: '80',
              fieldPath: 'score',
              caseSensitive: false,
            },
          },
        },
        {
          id: 'output_2',
          type: 'flowNode',
          position: { x: 960, y: 180 },
          data: {
            nodeType: 'output',
            label: 'Filtered Dataset',
            config: {
              outputLabel: 'Top Scoring Records',
              displayMode: 'array',
            },
          },
        },
      ],
      edges: [
        { id: 'e_s2_i2', source: 'start_2', target: 'input_2', sourceHandle: 'out', targetHandle: 'in' },
        { id: 'e_i2_f2', source: 'input_2', target: 'filter_2', sourceHandle: 'out', targetHandle: 'in' },
        { id: 'e_f2_o2', source: 'filter_2', target: 'output_2', sourceHandle: 'out', targetHandle: 'in' },
      ],
    },
    {
      id: 'sample_condition_branch',
      name: 'Order Value Router',
      description: 'Start → Input → Condition → True / False Output Branches',
      status: 'Ready',
      isSample: true,
      updatedAt: now,
      nodes: [
        {
          id: 'start_3',
          type: 'flowNode',
          position: { x: 80, y: 200 },
          data: {
            nodeType: 'start',
            label: 'Order Received',
            config: {
              dataMode: 'none',
              initialData: '',
            },
          },
        },
        {
          id: 'input_3',
          type: 'flowNode',
          position: { x: 350, y: 200 },
          data: {
            nodeType: 'input',
            label: 'Order Payload',
            config: {
              valueType: 'json',
              value: JSON.stringify(
                { orderId: 'ORD-4092', customer: 'DevCorp', total: 240, tier: 'standard' },
                null,
                2
              ),
              booleanValue: true,
              useUpstreamIfPresent: false,
            },
          },
        },
        {
          id: 'condition_3',
          type: 'flowNode',
          position: { x: 630, y: 200 },
          data: {
            nodeType: 'condition',
            label: 'Total >= 150?',
            config: {
              operator: 'greaterOrEqual',
              compareValue: '150',
              fieldPath: 'total',
              caseSensitive: false,
              booleanMode: false,
            },
          },
        },
        {
          id: 'transform_true',
          type: 'flowNode',
          position: { x: 930, y: 90 },
          data: {
            nodeType: 'transform',
            label: 'Priority Tag',
            config: {
              operation: 'formatData',
              prefix: '',
              suffix: '',
              fieldPath: '',
              mappingJson: '{}',
              formatTemplate: 'APPROVED PRIORITY ORDER #{{orderId}} ($ {{total}})',
              prettyJson: true,
            },
          },
        },
        {
          id: 'output_true',
          type: 'flowNode',
          position: { x: 1210, y: 90 },
          data: {
            nodeType: 'output',
            label: 'Priority Queue',
            config: {
              outputLabel: 'True Branch Output',
              displayMode: 'text',
            },
          },
        },
        {
          id: 'transform_false',
          type: 'flowNode',
          position: { x: 930, y: 310 },
          data: {
            nodeType: 'transform',
            label: 'Standard Tag',
            config: {
              operation: 'formatData',
              prefix: '',
              suffix: '',
              fieldPath: '',
              mappingJson: '{}',
              formatTemplate: 'STANDARD ORDER #{{orderId}} ($ {{total}})',
              prettyJson: true,
            },
          },
        },
        {
          id: 'output_false',
          type: 'flowNode',
          position: { x: 1210, y: 310 },
          data: {
            nodeType: 'output',
            label: 'Standard Queue',
            config: {
              outputLabel: 'False Branch Output',
              displayMode: 'text',
            },
          },
        },
      ],
      edges: [
        { id: 'e_s3_i3', source: 'start_3', target: 'input_3', sourceHandle: 'out', targetHandle: 'in' },
        { id: 'e_i3_c3', source: 'input_3', target: 'condition_3', sourceHandle: 'out', targetHandle: 'in' },
        {
          id: 'e_c3_true',
          source: 'condition_3',
          target: 'transform_true',
          sourceHandle: 'true',
          targetHandle: 'in',
        },
        {
          id: 'e_t_ot',
          source: 'transform_true',
          target: 'output_true',
          sourceHandle: 'out',
          targetHandle: 'in',
        },
        {
          id: 'e_c3_false',
          source: 'condition_3',
          target: 'transform_false',
          sourceHandle: 'false',
          targetHandle: 'in',
        },
        {
          id: 'e_f_of',
          source: 'transform_false',
          target: 'output_false',
          sourceHandle: 'out',
          targetHandle: 'in',
        },
      ],
    },
  ];
}
