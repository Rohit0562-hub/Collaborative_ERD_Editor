import { useState } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  Handle,
  Position,
  applyEdgeChanges,
  applyNodeChanges,
  type Node,
  type Edge,
  type NodeProps,
} from '@xyflow/react';

import '@xyflow/react/dist/style.css';
import '../../App.css';
import { initialDaigram } from '../../data/initialDiagram';
import { validateDiagram } from '../../validation/validateDiagram';


type TableNodeData = {
  tableId: string; 
};

function TableNode({ data }: NodeProps<Node<TableNodeData>>) {

  const table = initialDaigram.tables.find((item) => item.id === data.tableId);

  if (!table) {
    return null;
  }


  return (
    <div className='table-node'>
      <Handle type='target' position={Position.Bottom}></Handle>

      <div className='table-header'>{table.name}</div>

      {table.columns.map((column)=>(
        <div className='table-column' key={column.id}>
          {column.isPrimaryKey ? 'PK_' : ''}
          {column.name}: {column.dataType}
        </div>
      ))}

      <Handle type='source' position={Position.Top}></Handle>
    </div>
  );
}

const nodeTypes = {
  table: TableNode,
};

const initialNodes: Node<TableNodeData>[] = 
  initialDaigram.tables.map((table) => ({
    id: table.id,
    type: 'table',
    position: {x: table.x, y: table.y},
    data: {tableId: table.id},
  }));


const initialEdges: Edge[] =
  initialDaigram.foreignKeys.map((foreignKey) => ({
    id: foreignKey.id,
    source: foreignKey.sourceTableId,
    target: foreignKey.targetTableId,
    label: '1:N',
    style: { strokeWidth: 2},
  }));


function App() {

  const [nodes, setNodes] = useState(initialNodes);
  const [edges, setEdges] = useState(initialEdges);
  const validationErros = validateDiagram(initialDaigram);

  return (
    <div className='app'>
      <header className='toolbar'>
        <div>
          <h1>ER Diagram Editor</h1>
          <p>Collaborative Database Design</p>
        </div>

        <button onClick={() => {
          setNodes(initialNodes);
          setEdges(initialEdges);
        }}
        >Reset Diagram</button>
      </header>
      
      <div className='validation-panel'>
        {validationErros.length === 0 ? (
          <p className='valid-message'>Diagram passed all semantic validation checks.</p>
        ) : (
          <div>
            <h3>
              {validationErros.length} validation error(s) found
            </h3>

            {validationErros.map((error, index) => (
              <p key={`${error.code}-${index}`}>
                <strong>{error.code}:</strong> {error.message}
              </p>
            ))}
          </div>

        )}
      </div>

      <main className='editor'>
        <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={(changes) => setNodes((currentNodes) => applyNodeChanges(changes, currentNodes))}
        onEdgesChange={(changes) => setEdges((currentEdges) => applyEdgeChanges(changes, currentEdges))}
        nodeTypes={nodeTypes}
        fitView>
          <Background />
          <Controls />
          <MiniMap />
        </ReactFlow>
      </main>
    </div>
  );
}

export default App;