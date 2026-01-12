import './App.css'
import ReactFlow, { useEdgesState, useNodesState } from 'reactflow';
import type { Node, Edge } from 'reactflow';
import 'reactflow/dist/style.css';
import PersonNode from './PersonNode';
import { makePerson, roots, type Person } from './PersonModel';
import { layout } from './Layout';
import { useState } from 'react';

// const user = {
//   name: 'Hedy Lamarr',
// };

// const products = [
//   { title: 'Cabbage', id: 1 },
//   { title: 'Garlic', id: 2 },
//   { title: 'Apple', id: 3 },
// ];

// function liClick(id: number) {
//   alert("Clicked " + id)
// }

// const listItems = products.map(product =>
//   <li key={product.id} onClick={ () => liClick(product.id)}>
//     {product.title}
//   </li>
// );

// function App() {
//   const [count, setCount] = useState(0);

//   return (
//     <div> 
//       <h1>
//         FamiLink {user.name}
//       </h1>
//       <MyButton count={count} setCount={setCount} /><ul>{listItems}</ul>
//       <MyButton count={count} setCount={setCount}/>
//     </div>
//   )
// }


// function MyButton({count, setCount}) {
//   return (
//     <button className='logo' onClick={()=>{console.log("Click %d", count); setCount(count+1)}}>I'm a button {count}</button>
//   );
// }


const nodeTypes = {
  person: PersonNode,
};

function updateGraph(ppl, setNodes, setEdges, setParentId) {
  const newNodes = renderNodes(ppl, setParentId)
  setNodes(newNodes)
  const newEdges = renderEdges(ppl)
  setEdges(newEdges)
}

function addPerson(ppl, setPeople, setNodes, setEdges, setParentId, person: Person): boolean {
  console.log("try adding %o", person)
  if (!person.id) {
    console.log("Invalid person id")
    return false
  }
  if (ppl.find((e) => person.id == e.id)) {
    console.log("Conflict")
    return false
  }
  ppl.push(person)
  setPeople(ppl)
  console.log("added %o", person)
  return true
}

function addChild(ppl, setPeople, setNodes, setEdges, setParentId, parent: string, child: Person) {
  console.log("try adding child" + parent + " %o", child)
  if (!child.id) {
    console.log("Invalid child id")
    return
  }
  if (parent == child.id) {
    console.log("Error, cannot be your own child")
    return
  }
  if (!addPerson(ppl, setPeople, setNodes, setEdges, setParentId, child)) {
    console.log("Add person failure")
    return
  }
  for(const p in ppl) {
    console.log("searching %s", ppl[p].id)
    if (ppl[p].id == parent) {
      ppl[p].children.push(child)
      console.log("added child")
    }
  }
  updateGraph(ppl, setNodes, setEdges, setParentId)
}

function AddChildButton({ppl, setPeople, setNodes, setEdges, parentId, setParentId}) {
  const [childName, setChildName] = useState("")
  return (
    <div>
      <input type='text' value={childName} placeholder="Child name" onChange={(e) => setChildName(e.target.value)}></input>
      <input type='text' value={parentId} placeholder="Select parent" onChange={(e) => setParentId(e.target.value)} readOnly disabled></input>
      <button className='add' onClick={()=>{addChild(ppl, setPeople, setNodes, setEdges, setParentId, parentId, makePerson(childName, childName))}}>Add child</button>
    </div>
  );
}

function AddButton({ppl, setPeople, setNodes, setEdges, setParentId}) {
  const [name, setName] = useState("")
  return (
    <div>
      <input type='text' value={name} placeholder="Name" onChange={(e) => setName(e.target.value)}></input>
      <button className='add' onClick={()=>{addPerson(ppl, setPeople, setNodes, setEdges, setParentId, makePerson(name, name)); updateGraph(ppl, setNodes, setEdges, setParentId)}}>Add person</button>
    </div>
  );
}

function renderNodes(ppl: Person[], setParentId: CallableFunction): Node[] {
  const r = Array.from(roots(ppl))
  const l = layout(r)
  console.log("layout %o", l)

  const nodes: Node[] = []
  l.forEach((v,k,_) => {
    const n: Node = {
      id: k,
      type: 'person',
      position: { x: 110 * v.x, y: 110 * v.y },
      data: {
        id: k,
        name: k, // TODO: use real name
        setParentId: setParentId,
      }
    }
    nodes.push(n)
  })
  return nodes
}

function renderEdges(people: Person[]): Edge[] {
  const edges: Edge[] = []
  for (const i in people) {
    const p = people[i]
    for (const j in p.children) {
      const c = p.children[j]
      const e: Edge = {
        id: p.id + "-" + c.id + "child",
        source: p.id,
        sourceHandle: "child",
        target: c.id,
        targetHandle: "parent",
      }
      edges.push(e)
    }
  }
  return edges
}

export function Graph() {

}

export default function App() {
  const newP = makePerson("i", "i")
  const p2 = makePerson("p", "p")
  const [o, o2, ze, se, ei, fi] = [makePerson("1", "1"), makePerson("2", "2"), makePerson("0", "0", ), makePerson("7", "7"), makePerson("8", "8"), makePerson("5", "t")]
  p2.children = [o, o2, newP]
  const g = makePerson("g", "??")
  g.children = [p2, ze]
  const f = makePerson("4", "t")
  f.children = [se, ei]
  const ppl = [newP, p2, f, fi, g, o, o2, ze, se, ei, fi]

  const [people, setPeople] = useState(ppl)

  const [parentId, setParentId] = useState("")
  const [nodes, setNodes, onNodesChange] = useNodesState(renderNodes(people, setParentId));
  const [edges, setEdges, onEdgesChange] = useEdgesState(renderEdges(people));
  

  return (
    <div>
      <AddChildButton ppl={people} setPeople={setPeople} setNodes={setNodes} setEdges={setEdges} parentId={parentId} setParentId={setParentId}></AddChildButton>
      <AddButton ppl={people} setPeople={setPeople} setNodes={setNodes} setEdges={setEdges} setParentId={setParentId}></AddButton>

      <div style={{ width: '100vw', height: '100vh' }}>
        <ReactFlow nodes={nodes} nodeTypes={nodeTypes} edges={edges} />
      </div>
    </div>
  );
}

