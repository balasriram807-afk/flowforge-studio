// flowforge-studio (c) 2026 BALA SRI RAM S. (balasriram807-afk). All rights reserved. https://github.com/balasriram807-afk/flowforge-studio
import { memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import {
  CheckCircle2,
  Loader2,
  AlertCircle,
  Clock,
  MinusCircle,
  Circle,
} from 'lucide-react';
import { getNodeDefinition, getNodeConfigSummary } from '../../data/nodeDefinitions';
import { NodeIcon } from '../common/NodeIcon';
import { formatDuration, summarizeValue } from '../../utils/format';

function StatusBadge({ status }) {
  switch (status) {
    case 'running':
      return (
        <span className="ff-node-status running" title="Running">
          <Loader2 size={13} className="spin" />
        </span>
      );
    case 'completed':
      return (
        <span className="ff-node-status completed" title="Completed">
          <CheckCircle2 size={13} />
        </span>
      );
    case 'failed':
      return (
        <span className="ff-node-status failed" title="Failed">
          <AlertCircle size={13} />
        </span>
      );
    case 'pending':
      return (
        <span className="ff-node-status pending" title="Pending">
          <Clock size={12} />
        </span>
      );
    case 'skipped':
      return (
        <span className="ff-node-status skipped" title="Skipped">
          <MinusCircle size={12} />
        </span>
      );
    default:
      return (
        <span className="ff-node-status idle" title="Idle">
          <Circle size={8} />
        </span>
      );
  }
}

export const FlowNode = memo(function FlowNode({ data, selected }) {
  const nodeType = data.nodeType || 'transform';
  const def = getNodeDefinition(nodeType);
  const status = data.status || 'idle';
  const summary = getNodeConfigSummary(nodeType, data.config);
  const hasOutput = data.lastOutput !== undefined && status === 'completed';
  const isCondition = nodeType === 'condition';

  return (
    <div className={`ff-node status-${status} ${selected ? 'selected' : ''}`}>
      {/* Input Handle */}
      {def.maxInputs > 0 && (
        <Handle
          type="target"
          position={Position.Left}
          id="in"
          className="ff-handle"
        />
      )}

      {/* Header */}
      <div className="ff-node-header">
        <div className={`ff-node-icon cat-${def.category}`}>
          <NodeIcon name={def.icon} size={15} />
        </div>
        <div className="ff-node-title-wrap">
          <div className="ff-node-title">{data.label || def.label}</div>
          <div className="ff-node-type">{def.label}</div>
        </div>
        <StatusBadge status={status} />
      </div>

      {/* Body */}
      <div className="ff-node-body">
        <div className="ff-node-summary">{data.statusMessage || summary}</div>

        {data.error && (
          <div className="ff-node-error" title={data.error}>
            {data.error}
          </div>
        )}

        {hasOutput && !data.error && (
          <div className="ff-node-preview" title={summarizeValue(data.lastOutput, 160)}>
            {summarizeValue(data.lastOutput, 30)}
          </div>
        )}

        {(data.durationMs != null || status !== 'idle') && (
          <div className="ff-node-meta">
            <span style={{ textTransform: 'capitalize' }}>{status}</span>
            <span>{data.durationMs != null ? formatDuration(data.durationMs) : ''}</span>
          </div>
        )}
      </div>

      {/* Output Handles */}
      {!isCondition && def.outputs.length === 1 && (
        <Handle
          type="source"
          position={Position.Right}
          id="out"
          className="ff-handle"
        />
      )}

      {isCondition && (
        <div style={{ paddingBottom: 6 }}>
          <div className="ff-node-handle-row">
            <span className="ff-branch-true">True</span>
            <Handle
              type="source"
              position={Position.Right}
              id="true"
              className="ff-handle ff-handle-true"
              style={{ top: '50%', right: -6 }}
            />
          </div>
          <div className="ff-node-handle-row">
            <span className="ff-branch-false">False</span>
            <Handle
              type="source"
              position={Position.Right}
              id="false"
              className="ff-handle ff-handle-false"
              style={{ top: '50%', right: -6 }}
            />
          </div>
        </div>
      )}
    </div>
  );
});
