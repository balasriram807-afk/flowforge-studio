// flowforge-studio (c) 2026 BALA SRI RAM S. (balasriram807-afk). All rights reserved. https://github.com/balasriram807-afk/flowforge-studio
/**
 * Node catalog definitions, categories, default configs, and summary helpers.
 */

export const NODE_CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'triggers', label: 'Triggers' },
  { id: 'inputs', label: 'Inputs' },
  { id: 'processing', label: 'Processing' },
  { id: 'logic', label: 'Logic' },
  { id: 'utilities', label: 'Utilities' },
  { id: 'outputs', label: 'Outputs' },
];

export const TRANSFORM_OPERATIONS = [
  { value: 'uppercase', label: 'Uppercase text' },
  { value: 'lowercase', label: 'Lowercase text' },
  { value: 'trim', label: 'Trim whitespace' },
  { value: 'toNumber', label: 'Convert to number' },
  { value: 'prefix', label: 'Add prefix' },
  { value: 'suffix', label: 'Add suffix' },
  { value: 'extractField', label: 'Extract JSON field' },
  { value: 'mapObject', label: 'Map object values' },
  { value: 'formatData', label: 'Format data' },
];

export const COMPARISON_OPERATORS = [
  { value: 'equals', label: 'Equals (==)' },
  { value: 'notEquals', label: 'Not equals (!=)' },
  { value: 'greaterThan', label: 'Greater than (>)' },
  { value: 'lessThan', label: 'Less than (<)' },
  { value: 'greaterOrEqual', label: 'Greater or equal (>=)' },
  { value: 'lessOrEqual', label: 'Less or equal (<=)' },
  { value: 'contains', label: 'Contains' },
  { value: 'startsWith', label: 'Starts with' },
  { value: 'endsWith', label: 'Ends with' },
  { value: 'isEmpty', label: 'Is empty' },
  { value: 'isNotEmpty', label: 'Is not empty' },
];

export const INPUT_TYPES = [
  { value: 'text', label: 'Text' },
  { value: 'number', label: 'Number' },
  { value: 'boolean', label: 'Boolean' },
  { value: 'json', label: 'JSON Object' },
  { value: 'array', label: 'Array' },
];

export const NODE_DEFINITIONS = {
  start: {
    type: 'start',
    label: 'Start',
    category: 'triggers',
    icon: 'Play',
    description: 'Workflow entry point with optional initial payload.',
    maxInputs: 0,
    outputs: ['out'],
    defaultConfig: {
      dataMode: 'none', // 'none' | 'text' | 'json'
      initialData: '',
    },
  },
  input: {
    type: 'input',
    label: 'Input',
    category: 'inputs',
    icon: 'Database',
    description: 'Provide Text, Number, Boolean, JSON, or Array data.',
    maxInputs: 1,
    outputs: ['out'],
    defaultConfig: {
      valueType: 'text',
      value: 'Hello FlowForge!',
      booleanValue: true,
      useUpstreamIfPresent: false,
    },
  },
  transform: {
    type: 'transform',
    label: 'Transform',
    category: 'processing',
    icon: 'Wand2',
    description: 'Modify text, numbers, JSON fields, objects, or templates.',
    maxInputs: 1,
    outputs: ['out'],
    defaultConfig: {
      operation: 'uppercase',
      prefix: 'FLOW: ',
      suffix: '!',
      fieldPath: '',
      mappingJson: '{\n  "name": "fullName"\n}',
      formatTemplate: 'Result: {{value}}',
      prettyJson: true,
    },
  },
  filter: {
    type: 'filter',
    label: 'Filter',
    category: 'logic',
    icon: 'Filter',
    description: 'Filter array items or gate values by comparison rule.',
    maxInputs: 1,
    outputs: ['out'],
    defaultConfig: {
      operator: 'greaterThan',
      compareValue: '50',
      fieldPath: '',
      caseSensitive: false,
    },
  },
  condition: {
    type: 'condition',
    label: 'Condition',
    category: 'logic',
    icon: 'GitBranch',
    description: 'Branch workflow into True or False paths.',
    maxInputs: 1,
    outputs: ['true', 'false'],
    defaultConfig: {
      operator: 'greaterOrEqual',
      compareValue: '100',
      fieldPath: '',
      caseSensitive: false,
      booleanMode: false,
    },
  },
  delay: {
    type: 'delay',
    label: 'Delay',
    category: 'utilities',
    icon: 'Clock',
    description: 'Pause execution for a configurable duration (ms).',
    maxInputs: 1,
    outputs: ['out'],
    defaultConfig: {
      delayMs: 800,
    },
  },
  output: {
    type: 'output',
    label: 'Output',
    category: 'outputs',
    icon: 'TerminalSquare',
    description: 'Display, copy, and download final workflow results.',
    maxInputs: 1,
    outputs: [],
    defaultConfig: {
      outputLabel: 'Final Output',
      displayMode: 'auto', // 'auto' | 'text' | 'json' | 'array'
    },
  },
};

export const NODE_DEFINITION_LIST = Object.values(NODE_DEFINITIONS);

export function getNodeDefinition(type) {
  return NODE_DEFINITIONS[type] || NODE_DEFINITIONS.transform;
}

export function getNodeConfigSummary(type, config = {}) {
  switch (type) {
    case 'start':
      return config.dataMode === 'none'
        ? 'Triggers workflow execution'
        : `Initial ${config.dataMode.toUpperCase()} payload`;
    case 'input': {
      if (config.valueType === 'boolean') {
        return `Boolean: ${String(Boolean(config.booleanValue))}`;
      }
      const val = String(config.value ?? '').replace(/\s+/g, ' ').trim();
      const short = val.length > 26 ? `${val.slice(0, 25)}…` : val || '(empty)';
      return `${config.valueType || 'text'}: ${short}`;
    }
    case 'transform': {
      const op = TRANSFORM_OPERATIONS.find((o) => o.value === config.operation);
      if (config.operation === 'extractField' && config.fieldPath) {
        return `Extract: ${config.fieldPath}`;
      }
      if (config.operation === 'prefix') {
        return `Prefix: "${config.prefix ?? ''}"`;
      }
      if (config.operation === 'suffix') {
        return `Suffix: "${config.suffix ?? ''}"`;
      }
      return op ? op.label : 'Transform data';
    }
    case 'filter': {
      const op = COMPARISON_OPERATORS.find((o) => o.value === config.operator);
      const field = config.fieldPath ? `${config.fieldPath} ` : '';
      if (config.operator === 'isEmpty' || config.operator === 'isNotEmpty') {
        return `${field}${op?.label || config.operator}`;
      }
      return `${field}${op?.label || config.operator} ${config.compareValue ?? ''}`.trim();
    }
    case 'condition': {
      if (config.booleanMode) {
        return config.fieldPath ? `If Boolean(${config.fieldPath})` : 'If input is truthy';
      }
      const op = COMPARISON_OPERATORS.find((o) => o.value === config.operator);
      const field = config.fieldPath ? `${config.fieldPath} ` : '';
      if (config.operator === 'isEmpty' || config.operator === 'isNotEmpty') {
        return `If ${field}${op?.label || config.operator}`;
      }
      return `If ${field}${op?.label || config.operator} ${config.compareValue ?? ''}`.trim();
    }
    case 'delay':
      return `Wait ${Number(config.delayMs) || 0} ms`;
    case 'output':
      return `${config.outputLabel || 'Result'} (${config.displayMode || 'auto'})`;
    default:
      return '';
  }
}
