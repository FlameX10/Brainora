// Externalized levels configuration for LogicGatePuzzle
// Add or modify levels here without touching the component code

const levels = [
  {
    title: "Level 1: Simple AND",
    description: "Use an AND gate to make output 1 when both A and B are 1",
    inputs: { A: 1, B: 1 },
    targetOutputs: { Output: 1 },
    availableGates: ['AND'],
    maxGates: { AND: 1 }
  },
  {
    title: "Level 2: NOT Gate",
    description: "Use a NOT gate to invert input A",
    inputs: { A: 1 },
    targetOutputs: { Output: 0 },
    availableGates: ['NOT'],
    maxGates: { NOT: 1 }
  },
  {
    title: "Level 3: OR Logic",
    description: "Make output 1 when A OR B is 1",
    inputs: { A: 0, B: 1 },
    targetOutputs: { Output: 1 },
    availableGates: ['OR'],
    maxGates: { OR: 1 }
  },
  {
    title: "Level 4: XOR Challenge",
    description: "Output 1 only when A and B are different",
    inputs: { A: 1, B: 0 },
    targetOutputs: { Output: 1 },
    availableGates: ['XOR'],
    maxGates: { XOR: 1 }
  },
  {
    title: "Level 5: Combined Logic",
    description: "A AND (B OR C) = 1",
    inputs: { A: 1, B: 0, C: 1 },
    targetOutputs: { Output: 1 },
    availableGates: ['AND', 'OR'],
    maxGates: { AND: 1, OR: 1 }
  },
  {
    title: "Level 6: NAND Gate",
    description: "Create a NAND using NOT and AND",
    inputs: { A: 1, B: 1 },
    targetOutputs: { Output: 0 },
    availableGates: ['AND', 'NOT'],
    maxGates: { AND: 1, NOT: 1 }
  },
  {
    title: "Level 7: Complex Expression",
    description: "(A XOR B) AND (C OR D) = 1",
    inputs: { A: 1, B: 0, C: 0, D: 1 },
    targetOutputs: { Output: 1 },
    availableGates: ['XOR', 'AND', 'OR'],
    maxGates: { XOR: 1, AND: 1, OR: 1 }
  },
  {
    title: "Level 8: Multi-Output",
    description: "Create Sum and Carry for half-adder",
    inputs: { A: 1, B: 1 },
    targetOutputs: { Sum: 0, Carry: 1 },
    availableGates: ['XOR', 'AND'],
    maxGates: { XOR: 1, AND: 1 }
  }
];

export default levels;



