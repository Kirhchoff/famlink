import type { Person } from "./PersonModel"

export type Tile = {
    x: number
    y: number
    pad: number
}

function newTile(x: number, y: number, pad: number): Tile {
    return {x: x, y:y, pad:pad}
}

function layoutInner(people: Person[], x: number, y: number): [Map<string, Tile>, number] {
    let g = new Map<string, Tile>()
    let totalPad = 0

    for (const i in people) {
        const p = people[i]
        if (!(p in g)) {
            const [childrenLayout, innerPad] = layoutInner(p.children, x, y+1)
            const pad = Math.max(innerPad, 1, p.children.length)
            totalPad += pad
            const c = ((pad-2)/2)
            g.set(p.id, newTile(x + ((pad-1)/2), y, pad))
            x = x + pad
            g = new Map([...g.entries(), ...childrenLayout.entries()])
        }
    }
    return [g, totalPad]
}

export function layout(people: Person[]) {
    return layoutInner(people, 0, 0)[0]
}