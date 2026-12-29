// flowforge-studio (c) 2026 BALA SRI RAM S. (balasriram807-afk). All rights reserved. https://github.com/balasriram807-afk/flowforge-studio
import { getByPath, isEmptyValue, safeJsonParse } from '../utils/format';

/**
 * Evaluate a comparison operator against a candidate value and target value.
 */
export function evaluateComparison(rawValue, operator, compareValue, options = {}) {
  const { fieldPath = '', caseSensitive = false } = options;
  const actual = fieldPath ? getByPath(rawValue, fieldPath) : rawValue;

  if (operator === 'isEmpty') return isEmptyValue(actual);
  if (operator === 'isNotEmpty') return !isEmptyValue(actual);

  const normalizeStr = (v) => {
    const s = v === null || v === undefined ? '' : String(v);
    return caseSensitive ? s : s.toLowerCase();
  };

  const numA = Number(actual);
  const numB = Number(compareValue);
  const bothNumbers =
    actual !== '' &&
    actual !== null &&
    actual !== undefined &&
    compareValue !== '' &&
    compareValue !== null &&
    compareValue !== undefined &&
    !Number.isNaN(numA) &&
    !Number.isNaN(numB);

  switch (operator) {
    case 'equals':
      if (typeof actual === 'boolean') {
        return String(actual) === String(compareValue).toLowerCase().trim();
      }
      if (bothNumbers) return numA === numB;
      return normalizeStr(actual) === normalizeStr(compareValue);

    case 'notEquals':
      return !evaluateComparison(rawValue, 'equals', compareValue, options);

    case 'greaterThan':
      if (bothNumbers) return numA > numB;
      return normalizeStr(actual) > normalizeStr(compareValue);

    case 'lessThan':
      if (bothNumbers) return numA < numB;
      return normalizeStr(actual) < normalizeStr(compareValue);

    case 'greaterOrEqual':
      if (bothNumbers) return numA >= numB;
      return normalizeStr(actual) >= normalizeStr(compareValue);

    case 'lessOrEqual':
      if (bothNumbers) return numA <= numB;
      return normalizeStr(actual) <= normalizeStr(compareValue);

    case 'contains':
      if (Array.isArray(actual)) {
        return actual.some((item) => normalizeStr(item) === normalizeStr(compareValue));
      }
      return normalizeStr(actual).includes(normalizeStr(compareValue));

    case 'startsWith':
      return normalizeStr(actual).startsWith(normalizeStr(compareValue));

    case 'endsWith':
      return normalizeStr(actual).endsWith(normalizeStr(compareValue));

    default:
      throw new Error(`Unsupported operator: ${operator}`);
  }
}

function parseInputValue(config, upstreamValue) {
  if (config.useUpstreamIfPresent && upstreamValue !== undefined && upstreamValue !== null) {
    return upstreamValue;
  }

  const type = config.valueType || 'text';
  const raw = config.value ?? '';

  switch (type) {
    case 'text':
      return String(raw);
    case 'number': {
      const n = Number(raw);
      if (raw === '' || Number.isNaN(n)) {
        throw new Error(`Input "${raw}" is not a valid number.`);
      }
      return n;
    }
    case 'boolean':
      return Boolean(config.booleanValue);
    case 'json': {
      const parsed = safeJsonParse(String(raw), Symbol('invalid'));
      if (typeof parsed === 'symbol') {
        throw new Error('Invalid JSON syntax in Input node.');
      }
      return parsed;
    }
    case 'array': {
      const text = String(raw).trim();
      if (!text) return [];
      const parsed = safeJsonParse(text, Symbol('invalid'));
      if (typeof parsed === 'symbol') {
        // Allow comma-separated fallback for convenience
        return text.split(',').map((s) => s.trim()).filter(Boolean);
      }
      if (!Array.isArray(parsed)) {
        throw new Error('Array Input must be a valid JSON array (e.g. [1, 2, 3]).');
      }
      return parsed;
    }
    default:
      return raw;
  }
}

function runTransform(input, config) {
  const op = config.operation || 'uppercase';

  switch (op) {
    case 'uppercase':
      if (typeof input === 'string') return input.toUpperCase();
      if (Array.isArray(input)) return input.map((v) => (typeof v === 'string' ? v.toUpperCase() : v));
      return String(input ?? '').toUpperCase();

    case 'lowercase':
      if (typeof input === 'string') return input.toLowerCase();
      if (Array.isArray(input)) return input.map((v) => (typeof v === 'string' ? v.toLowerCase() : v));
      return String(input ?? '').toLowerCase();

    case 'trim':
      if (typeof input === 'string') return input.trim();
      if (Array.isArray(input)) return input.map((v) => (typeof v === 'string' ? v.trim() : v));
      return String(input ?? '').trim();

    case 'toNumber': {
      const n = Number(typeof input === 'string' ? input.trim() : input);
      if (Number.isNaN(n)) {
        throw new Error(`Cannot convert "${String(input)}" to a number.`);
      }
      return n;
    }

    case 'prefix': {
      const p = String(config.prefix ?? '');
      if (Array.isArray(input)) return input.map((v) => `${p}${v}`);
      return `${p}${input ?? ''}`;
    }

    case 'suffix': {
      const s = String(config.suffix ?? '');
      if (Array.isArray(input)) return input.map((v) => `${v}${s}`);
      return `${input ?? ''}${s}`;
    }

    case 'extractField': {
      const path = (config.fieldPath || '').trim();
      if (!path) throw new Error('Transform "Extract JSON field" requires a field path.');
      if (Array.isArray(input)) {
        return input.map((item) => getByPath(item, path));
      }
      if (input === null || typeof input !== 'object') {
        throw new Error('Cannot extract a JSON field from a non-object value.');
      }
      const val = getByPath(input, path);
      if (val === undefined) {
        throw new Error(`Field "${path}" was not found on input object.`);
      }
      return val;
    }

    case 'mapObject': {
      const mapping = safeJsonParse(config.mappingJson || '{}', Symbol('invalid'));
      if (typeof mapping === 'symbol' || typeof mapping !== 'object' || mapping === null || Array.isArray(mapping)) {
        throw new Error('Mapping rules must be a valid JSON object (e.g. {"oldKey": "newKey"}).');
      }
      const mapOne = (obj) => {
        if (obj === null || typeof obj !== 'object' || Array.isArray(obj)) return obj;
        const result = {};
        for (const [k, v] of Object.entries(obj)) {
          const targetKey = mapping[k] ? String(mapping[k]) : k;
          result[targetKey] = v;
        }
        return result;
      };
      if (Array.isArray(input)) return input.map(mapOne);
      if (input === null || typeof input !== 'object') {
        throw new Error('Transform "Map object values" expects an object or array of objects.');
      }
      return mapOne(input);
    }

    case 'formatData': {
      const tpl = String(config.formatTemplate ?? '{{value}}');
      if (tpl.includes('{{')) {
        return tpl.replace(/\{\{\s*([^}]+?)\s*\}\}/g, (_, token) => {
          if (token === 'value') {
            return typeof input === 'object' ? JSON.stringify(input) : String(input ?? '');
          }
          const resolved = getByPath(input, token);
          return resolved === undefined ? '' : typeof resolved === 'object' ? JSON.stringify(resolved) : String(resolved);
        });
      }
      if (typeof input === 'object' && input !== null) {
        return JSON.stringify(input, null, config.prettyJson ? 2 : 0);
      }
      return `${tpl}${input ?? ''}`;
    }

    default:
      throw new Error(`Unsupported transform operation: ${op}`);
  }
}

/**
 * Execute a single node operation with real data processing.
 * Returns { output, branch?, message }.
 */
export async function executeNodeOperation(node, inputValue, signal) {
  const nodeType = node.data?.nodeType;
  const config = node.data?.config || {};

  switch (nodeType) {
    case 'start': {
      if (config.dataMode === 'json' && String(config.initialData || '').trim()) {
        const parsed = safeJsonParse(String(config.initialData), Symbol('invalid'));
        if (typeof parsed === 'symbol') {
          throw new Error('Invalid JSON in Start node initial data.');
        }
        return { output: parsed, message: 'Workflow started with initial JSON payload.' };
      }
      if (config.dataMode === 'text' && String(config.initialData || '').trim()) {
        return { output: String(config.initialData), message: 'Workflow started with initial text payload.' };
      }
      return { output: null, message: 'Workflow started.' };
    }

    case 'input': {
      const output = parseInputValue(config, inputValue);
      return { output, message: `Loaded ${config.valueType || 'text'} input.` };
    }

    case 'transform': {
      const output = runTransform(inputValue, config);
      return { output, message: `Applied transform "${config.operation || 'uppercase'}".` };
    }

    case 'filter': {
      const opts = {
        fieldPath: config.fieldPath || '',
        caseSensitive: Boolean(config.caseSensitive),
      };
      if (Array.isArray(inputValue)) {
        const filtered = inputValue.filter((item) =>
          evaluateComparison(item, config.operator, config.compareValue, opts)
        );
        return {
          output: filtered,
          message: `Filtered ${inputValue.length} items → ${filtered.length} matched.`,
        };
      }
      const matched = evaluateComparison(inputValue, config.operator, config.compareValue, opts);
      return {
        output: matched ? inputValue : null,
        message: matched ? 'Single value matched filter criteria.' : 'Single value did not match filter (returned null).',
      };
    }

    case 'condition': {
      let result;
      if (config.booleanMode) {
        const candidate = config.fieldPath ? getByPath(inputValue, config.fieldPath) : inputValue;
        result = Boolean(candidate);
      } else {
        result = evaluateComparison(inputValue, config.operator, config.compareValue, {
          fieldPath: config.fieldPath || '',
          caseSensitive: Boolean(config.caseSensitive),
        });
      }
      return {
        output: inputValue,
        branch: result ? 'true' : 'false',
        message: `Condition evaluated to ${result ? 'TRUE' : 'FALSE'}.`,
      };
    }

    case 'delay': {
      const ms = Math.max(0, Math.min(30000, Number(config.delayMs) || 0));
      if (ms > 0) {
        await new Promise((resolve, reject) => {
          const timer = setTimeout(resolve, ms);
          const onAbort = () => {
            clearTimeout(timer);
            reject(new DOMException('Execution cancelled during delay.', 'AbortError'));
          };
          if (signal?.aborted) {
            onAbort();
            return;
          }
          signal?.addEventListener('abort', onAbort, { once: true });
        });
      }
      return { output: inputValue, message: `Waited ${ms}ms.` };
    }

    case 'output': {
      return {
        output: inputValue,
        message: `Output "${config.outputLabel || 'Result'}" ready.`,
      };
    }

    default:
      throw new Error(`Unknown node type: ${nodeType}`);
  }
}
