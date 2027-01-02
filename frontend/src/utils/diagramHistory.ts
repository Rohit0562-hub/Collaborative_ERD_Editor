import type { ERDiagram } from "../types/erd";

export const MAX_HISTORY = 50;

//Creat an independent copy of a diagram
export function cloneDiagram(diagram: ERDiagram): ERDiagram {
    return structuredClone(diagram);
}

// Add a new state to the history
export function addToHistory(
    history: ERDiagram[],
    diagram: ERDiagram
): ERDiagram[] {

    const updatedHistory = [
        ...history,
        cloneDiagram(diagram)
    ];

    return updatedHistory.slice(-MAX_HISTORY);
}