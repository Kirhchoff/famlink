import { Handle, Position, type NodeProps } from 'reactflow';

export default function PersonNode({ data }: NodeProps) {
  return (
    <div className='node' onClick={() => data.setParentId(data.id)}>
      <Handle type='target' position={Position.Top} id="parent"></Handle>
      <strong>{data.name}</strong>
      <br></br>
      <Handle type='source' position={Position.Bottom} id="child"></Handle>
    </div>
  );
}