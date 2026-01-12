import { type Node } from 'reactflow';

export type Person = {
    id: string
    name: string
    children: Person[]
}

export function makePerson(id:string, name: string): Person {
  return {
    id: id,
    name: name,
    children: []
  }
}

export function roots(people: Person[]): Set<Person> {
  const roots: Set<Person> = new Set(people)
  for (const i in people) {
    for (const c in people[i].children) {
      roots.delete(people[i].children[c])
    }
  }
  return roots
}