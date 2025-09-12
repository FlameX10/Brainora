import React, { useState, useRef, useEffect, useCallback } from 'react';
import levels from './logicGateLevels';

const LogicGatePuzzle = () => {
  const [currentLevel, setCurrentLevel] = useState(1);
  const [gates, setGates] = useState([]);
  const [connections, setConnections] = useState([]);
  const [inputs, setInputs] = useState({});
  const [outputs, setOutputs] = useState({});
  const [draggedGate, setDraggedGate] = useState(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [wireStart, setWireStart] = useState(null);
  const [simulation, setSimulation] = useState({});
  const [statusMessage, setStatusMessage] = useState('');
  const [statusColor, setStatusColor] = useState('text-yellow-400');
  const [isDragging, setIsDragging] = useState(false);
  
  const workspaceRef = useRef(null);
  const gateIdRef = useRef(0);
  const successTimeoutRef = useRef(null);

  // Levels are now imported from ./logicGateLevels.js

  const gateTypes = {
    AND: {
      name: 'AND',
      inputs: 2,
      color: 'bg-blue-600 border-blue-400',
      symbol: '&',
      logic: (a, b) => a && b,
      width: 80,
      height: 60
    },
    OR: {
      name: 'OR',
      inputs: 2,
      color: 'bg-green-600 border-green-400',
      symbol: '≥1',
      logic: (a, b) => a || b,
      width: 80,
      height: 60
    },
    NOT: {
      name: 'NOT',
      inputs: 1,
      color: 'bg-red-600 border-red-400',
      symbol: '!',
      logic: (a) => !a,
      width: 60,
      height: 50
    },
    XOR: {
      name: 'XOR',
      inputs: 2,
      color: 'bg-purple-600 border-purple-400',
      symbol: '=1',
      logic: (a, b) => (a && !b) || (!a && b),
      width: 80,
      height: 60
    },
    NAND: {
      name: 'NAND',
      inputs: 2,
      color: 'bg-orange-600 border-orange-400',
      symbol: '&̄',
      logic: (a, b) => !(a && b),
      width: 80,
      height: 60
    },
    NOR: {
      name: 'NOR',
      inputs: 2,
      color: 'bg-pink-600 border-pink-400',
      symbol: '≥̄1',
      logic: (a, b) => !(a || b),
      width: 80,
      height: 60
    }
  };

  const snapToGrid = (x, y) => ({
    x: Math.round(x / 20) * 20,
    y: Math.round(y / 20) * 20
  });

  const getWorkspaceCoords = (clientX, clientY) => {
    if (!workspaceRef.current) return { x: 0, y: 0 };
    const rect = workspaceRef.current.getBoundingClientRect();
    return {
      x: clientX - rect.left,
      y: clientY - rect.top
    };
  };

  const createGate = useCallback((type, x, y) => {
    if (x < 0 || y < 0) return;
    
    const snapped = snapToGrid(x, y);
    const newGate = {
      id: `gate_${gateIdRef.current++}`,
      type,
      x: snapped.x,
      y: snapped.y,
      inputs: {},
      output: null
    };
    
    setGates(prev => [...prev, newGate]);
    return newGate;
  }, []);

  const handlePaletteClick = (type) => {
    const lvl = levels[currentLevel - 1] || levels[0];
    const currentGateCount = gates.filter(g => g.type === type).length;
    const maxAllowed = lvl.maxGates[type] || 0;
    
    if (currentGateCount >= maxAllowed) {
      setStatusMessage(`Maximum ${maxAllowed} ${type} gates allowed for this level`);
      setStatusColor('text-red-400');
      setTimeout(() => {
        setStatusMessage('');
        setStatusColor('text-yellow-400');
      }, 2000);
      return;
    }
    
    if (!workspaceRef.current) return;
    const rect = workspaceRef.current.getBoundingClientRect();
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    createGate(type, centerX, centerY);
  };

  const handleGatePointerDown = (gate, event) => {
    event.preventDefault();
    event.stopPropagation();
    try { event.currentTarget.setPointerCapture?.(event.pointerId); } catch (e) {}
    
    if (event.button === 2) {
      removeGate(gate.id);
      return;
    }

    if (event.button === 0 || event.pointerType === 'touch' || event.pointerType === 'pen') {
      const workspaceCoords = getWorkspaceCoords(event.clientX, event.clientY);
      const offset = {
        x: workspaceCoords.x - gate.x,
        y: workspaceCoords.y - gate.y
      };
      
      setDragOffset(offset);
      setDraggedGate(gate.id);
      setIsDragging(false);
    }
  };

  const handlePointerMove = (event) => {
    if (!draggedGate) return;
    
    if (!isDragging) {
      setIsDragging(true);
    }
    
    const workspaceCoords = getWorkspaceCoords(event.clientX, event.clientY);
    const newPos = snapToGrid(
      workspaceCoords.x - dragOffset.x,
      workspaceCoords.y - dragOffset.y
    );
    
    if (newPos.x >= 0 && newPos.y >= 0 && newPos.x <= 520 && newPos.y <= 320) {
      setGates(prev => prev.map(gate => 
        gate.id === draggedGate 
          ? { ...gate, x: newPos.x, y: newPos.y }
          : gate
      ));
    }
  };

  const handlePointerUp = (gate) => {
    if (draggedGate && !isDragging) {
      handleWiring(gate || gates.find(g => g.id === draggedGate));
    }
    
    setDraggedGate(null);
    setDragOffset({ x: 0, y: 0 });
    setIsDragging(false);
  };

  const handleWiring = (targetGate) => {
    // targetGate is a gate object
    if (!wireStart) {
      // Start from a gate (for gate → gate connections)
      setWireStart(targetGate);
      setStatusMessage('Selected gate. Now click another gate to connect.');
      setStatusColor('text-blue-400');
      return;
    }
    // If wireStart is a level input name ("A"|"B"|"C"|"D"), connect it to the clicked gate
    if (typeof wireStart === 'string') {
      createConnection(wireStart, targetGate);
      setWireStart(null);
      setStatusMessage('');
      return;
    }
    // Otherwise, if wireStart is a different gate, connect gate-to-gate
    if (wireStart && wireStart.id && wireStart.id !== targetGate.id) {
      createConnection(wireStart, targetGate);
      setWireStart(null);
      setStatusMessage('');
      return;
    }
    // Same node clicked or unknown start; cancel
    setWireStart(null);
    setStatusMessage('');
  };

  const createConnection = (from, to) => {
    // Connect output of 'from' (gate or input node) to next available input of 'to' gate
    const gateType = gateTypes[to.type];
    const currentInputs = Object.keys(to.inputs).length;
    
    if (currentInputs >= gateType.inputs) {
      setStatusMessage('Gate has no available inputs');
      setStatusColor('text-red-400');
      setTimeout(() => {
        setStatusMessage('');
        setStatusColor('text-yellow-400');
      }, 2000);
      return;
    }

    const inputSlot = currentInputs === 0 ? 'input1' : 'input2';
    const isFromLevelInput = typeof from === 'string' && ['A','B','C','D'].includes(from);
    const newConnection = {
      id: `conn_${gateIdRef.current++}`,
      from: isFromLevelInput ? from : from.id,
      to: to.id,
      toInput: inputSlot
    };
    
    setConnections(prev => [...prev, newConnection]);
    
    // Update gate inputs
    setGates(prev => prev.map(gate => {
      if (gate.id === to.id) {
        return {
          ...gate,
          inputs: {
            ...gate.inputs,
            [inputSlot]: isFromLevelInput ? from : from.id
          }
        };
      }
      return gate;
    }));
  };

  const removeGate = (gateId) => {
    setGates(prev => prev.filter(g => g.id !== gateId));
    setConnections(prev => prev.filter(c => c.from !== gateId && c.to !== gateId));
    if (wireStart && wireStart.id === gateId) {
      setWireStart(null);
      setStatusMessage('');
    }
  };

  const removeConnection = (connectionId) => {
    const connection = connections.find(c => c.id === connectionId);
    if (connection) {
      // Remove from gate inputs
      setGates(prev => prev.map(gate => {
        if (gate.id === connection.to) {
          const newInputs = { ...gate.inputs };
          delete newInputs[connection.toInput];
          return { ...gate, inputs: newInputs };
        }
        return gate;
      }));
      
      setConnections(prev => prev.filter(c => c.id !== connectionId));
    }
  };

  const clearWorkspace = () => {
    setGates([]);
    setConnections([]);
    setWireStart(null);
    setSimulation({});
    setStatusMessage('Workspace cleared');
    setStatusColor('text-yellow-400');
  };

  const getConnectionPath = (connection) => {
    const fromGate = gates.find(g => g.id === connection.from);
    const toGate = gates.find(g => g.id === connection.to);
    if (!fromGate || !toGate) return '';
    
    const fromType = gateTypes[fromGate.type];
    const toType = gateTypes[toGate.type];
    
    const x1 = fromGate.x + fromType.width;
    const y1 = fromGate.y + fromType.height / 2;
    
    const inputY = connection.toInput === 'input1' ? 
      toGate.y + toType.height * 0.3 : 
      toGate.y + toType.height * 0.7;
    const x2 = toGate.x;
    const y2 = inputY;
    
    return `M ${x1} ${y1} L ${x2} ${y2}`;
  };

  const simulateCircuit = useCallback(() => {
    const currentLevelData = levels[currentLevel - 1];
    const sim = { ...currentLevelData.inputs };
    const processed = new Set();
    
    // Process gates in dependency order
    const processGate = (gate) => {
      if (processed.has(gate.id)) return sim[gate.id];
      
      const gateType = gateTypes[gate.type];
      const inputValues = [];
      
      // Get input values: require explicit wiring; no automatic fallback to level inputs
      const slotNames = gateType.inputs === 2 ? ['input1', 'input2'] : ['input1'];
      slotNames.forEach((slotName) => {
        const fromId = gate.inputs[slotName];
        if (!fromId) {
          return; // slot not wired
        }
        if (sim[fromId] !== undefined) {
          inputValues.push(sim[fromId] ? 1 : 0);
        } else {
          const inputGate = gates.find(g => g.id === fromId);
          if (inputGate) {
            inputValues.push(processGate(inputGate));
          }
        }
      });
      
      // Calculate output
      let output = 0;
      if (inputValues.length === gateType.inputs) {
        if (gateType.inputs === 1) {
          output = gateType.logic(inputValues[0]) ? 1 : 0;
        } else {
          output = gateType.logic(inputValues[0], inputValues[1]) ? 1 : 0;
        }
      }
      
      sim[gate.id] = output;
      processed.add(gate.id);
      return output;
    };
    
    // Process all gates
    gates.forEach(gate => processGate(gate));
    
    setSimulation(sim);
    return sim;
  }, [gates, currentLevel]);

  const checkSolution = () => {
    const sim = simulateCircuit();
    const currentLevelData = levels[currentLevel - 1];
    
    // Find output gates (gates not connected to other gates' inputs)
    const outputGates = gates.filter(gate => 
      !connections.some(conn => conn.from === gate.id)
    );
    
    const targetOutputKeys = Object.keys(currentLevelData.targetOutputs);
    
    if (outputGates.length !== targetOutputKeys.length) {
      setStatusMessage(`Need exactly ${targetOutputKeys.length} output gate(s)`);
      setStatusColor('text-red-400');
      return false;
    }
    
    // Check if outputs match targets
    let allMatch = true;
    outputGates.forEach((gate, index) => {
      const outputKey = targetOutputKeys[index];
      const expectedValue = currentLevelData.targetOutputs[outputKey];
      const actualValue = sim[gate.id];
      
      if (actualValue !== expectedValue) {
        allMatch = false;
      }
    });
    
    if (allMatch) {
      setStatusMessage('SUCCESS! Level completed!');
      setStatusColor('text-green-400');
      
      if (successTimeoutRef.current) {
        clearTimeout(successTimeoutRef.current);
        successTimeoutRef.current = null;
      }
      successTimeoutRef.current = setTimeout(() => {
        if (currentLevel < levels.length) {
          setCurrentLevel(prev => prev + 1);
          clearWorkspace();
          setStatusColor('text-yellow-400');
        } else {
          setStatusMessage('Congratulations! All levels completed!');
          setStatusColor('text-purple-400');
        }
        successTimeoutRef.current = null;
      }, 2000);
      return true;
    } else {
      setStatusMessage('Output doesn\'t match target. Try again!');
      setStatusColor('text-red-400');
      setTimeout(() => {
        setStatusMessage('');
        setStatusColor('text-yellow-400');
      }, 3000);
      return false;
    }
  };

  const toggleInput = (inputName) => {
    const currentLevelData = levels[currentLevel - 1];
    setInputs(prev => ({
      ...prev,
      [inputName]: prev[inputName] === 1 ? 0 : 1
    }));
    
    // Update level data
    levels[currentLevel - 1].inputs[inputName] = inputs[inputName] === 1 ? 0 : 1;
    
    // Re-simulate
    setTimeout(() => simulateCircuit(), 100);
  };

  useEffect(() => {
    // Cancel any pending success-advance when level changes
    if (successTimeoutRef.current) {
      clearTimeout(successTimeoutRef.current);
      successTimeoutRef.current = null;
    }
    const currentLevelData = levels[currentLevel - 1];
    setInputs(currentLevelData.inputs);
    setOutputs(currentLevelData.targetOutputs);
    clearWorkspace();
  }, [currentLevel]);

  useEffect(() => {
    simulateCircuit();
  }, [gates, connections, inputs, simulateCircuit]);

  useEffect(() => {
    const handleMoveGlobal = (event) => {
      if (draggedGate) {
        event.preventDefault();
        handlePointerMove(event);
      }
    };
    const handleUpGlobal = () => {
      if (draggedGate) {
        handlePointerUp();
      }
    };
    const handleContextMenu = (event) => event.preventDefault();

    if (draggedGate) {
      document.addEventListener('pointermove', handleMoveGlobal, { passive: false });
      document.addEventListener('pointerup', handleUpGlobal, { passive: false });
    }
    document.addEventListener('contextmenu', handleContextMenu);

    return () => {
      document.removeEventListener('pointermove', handleMoveGlobal);
      document.removeEventListener('pointerup', handleUpGlobal);
      document.removeEventListener('contextmenu', handleContextMenu);
    };
  }, [draggedGate, dragOffset, isDragging, gates]);

  const currentLevelData = levels[currentLevel - 1];

  return (
    <div className="w-full h-screen bg-gray-900 text-white flex">
      {/* Gate Palette */}
      <div className="w-48 bg-gray-800 p-4 border-r border-gray-600">
        <h3 className="text-lg font-bold mb-4">Logic Gates:</h3>
        <div className="space-y-3">
          {currentLevelData.availableGates.map(gateType => {
            const config = gateTypes[gateType];
            const usedCount = gates.filter(g => g.type === gateType).length;
            const maxCount = currentLevelData.maxGates[gateType] || 0;
            
            return (
              <div
                key={gateType}
                className={`p-3 rounded cursor-pointer transition-colors ${
                  usedCount >= maxCount 
                    ? 'bg-gray-700 opacity-50 cursor-not-allowed' 
                    : 'bg-gray-700 hover:bg-gray-600'
                }`}
                onClick={() => handlePaletteClick(gateType)}
              >
                <div className={`${config.color} border-2 rounded p-2 mb-2 flex items-center justify-center`}>
                  <span className="text-white font-bold text-lg">{config.symbol}</span>
                </div>
                <div className="text-xs text-center text-gray-300">{config.name}</div>
                <div className="text-xs text-center text-gray-400">{usedCount}/{maxCount}</div>
              </div>
            );
          })}
        </div>

        {/* Inputs Section */}
        <div className="mt-8">
          <h4 className="text-md font-bold mb-3">Inputs:</h4>
          <div className="space-y-2">
            {Object.entries(inputs).map(([name, value]) => (
              <div key={name} className="flex items-center justify-between">
                <button
                  type="button"
                  className="text-sm text-blue-300 hover:underline"
                  onClick={() => {
                    setWireStart(name);
                    setStatusMessage(`Selected ${name}. Now click a gate to connect.`);
                    setStatusColor('text-blue-400');
                  }}
                >
                  {name}:
                </button>
                <button
                  onClick={() => toggleInput(name)}
                  className={`px-3 py-1 rounded text-sm font-bold ${
                    value ? 'bg-green-600 text-white' : 'bg-gray-600 text-gray-300'
                  }`}
                >
                  {value}
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Target Outputs */}
        <div className="mt-6">
          <h4 className="text-md font-bold mb-3">Target Output:</h4>
          <div className="space-y-2">
            {Object.entries(outputs).map(([name, value]) => (
              <div key={name} className="flex items-center justify-between">
                <span className="text-sm">{name}:</span>
                <div className={`px-3 py-1 rounded text-sm font-bold ${
                  value ? 'bg-yellow-600 text-white' : 'bg-gray-600 text-gray-300'
                }`}>
                  {value}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="bg-gray-800 p-4 border-b border-gray-600">
          <h1 className="text-2xl font-bold text-center">{currentLevelData?.title}</h1>
          <p className="text-center text-gray-300 mt-2">{currentLevelData?.description}</p>
        </div>

        {/* Workspace */}
        <div className="flex-1 p-4 relative">
          <div 
            ref={workspaceRef}
            className="w-full h-96 bg-gray-900 border-2 border-gray-600 relative overflow-hidden"
            style={{
              backgroundImage: `
                linear-gradient(rgba(75, 85, 99, 0.3) 1px, transparent 1px),
                linear-gradient(90deg, rgba(75, 85, 99, 0.3) 1px, transparent 1px)
              `,
              backgroundSize: '20px 20px'
            }}
            onMouseDown={(e) => {
              if (e.target === workspaceRef.current && wireStart) {
                setWireStart(null);
                setStatusMessage('');
              }
            }}
          >
            {/* SVG for connections */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none">
              {connections.map(connection => (
                <path
                  key={connection.id}
                  d={getConnectionPath(connection)}
                  stroke="#60a5fa"
                  strokeWidth="3"
                  fill="none"
                  className="pointer-events-auto cursor-pointer hover:stroke-red-400"
                  onClick={() => removeConnection(connection.id)}
                />
              ))}
              
              {wireStart && typeof wireStart === 'object' && wireStart.type && (
                <circle
                  cx={wireStart.x + gateTypes[wireStart.type].width}
                  cy={wireStart.y + gateTypes[wireStart.type].height / 2}
                  r="6"
                  fill="yellow"
                  className="animate-pulse"
                />
              )}
            </svg>

            {/* Gates */}
            {gates.map(gate => {
              const config = gateTypes[gate.type];
              const output = simulation[gate.id];
              
              return (
                <div
                  key={gate.id}
                  className={`absolute cursor-pointer select-none ${draggedGate === gate.id ? 'z-10 opacity-75' : 'z-0'}`}
                  style={{
                    left: gate.x,
                    top: gate.y,
                    width: config.width,
                    height: config.height,
                    touchAction: 'none'
                  }}
                  onPointerDown={(e) => handleGatePointerDown(gate, e)}
                  onClick={() => handleWiring(gate)}
                >
                  <div className={`${config.color} border-2 rounded w-full h-full flex items-center justify-center relative`}>
                    <span className="text-white font-bold text-xl">{config.symbol}</span>
                    
                    {/* Input indicators */}
                    {config.inputs === 2 && (
                      <>
                        <div className="absolute left-0 top-1/4 w-2 h-2 bg-gray-300 rounded-full -translate-x-1"></div>
                        <div className="absolute left-0 bottom-1/4 w-2 h-2 bg-gray-300 rounded-full -translate-x-1"></div>
                      </>
                    )}
                    {config.inputs === 1 && (
                      <div className="absolute left-0 top-1/2 w-2 h-2 bg-gray-300 rounded-full -translate-x-1 -translate-y-1/2"></div>
                    )}
                    
                    {/* Output indicator */}
                    <div className={`absolute right-0 top-1/2 w-3 h-3 rounded-full translate-x-1.5 -translate-y-1/2 ${
                      output ? 'bg-green-400' : 'bg-gray-400'
                    }`}></div>
                  </div>
                  
                  <div className="text-xs text-center text-gray-300 mt-1 pointer-events-none">
                    {config.name}
                  </div>
                  <div className="text-xs text-center text-gray-400 pointer-events-none">
                    {output !== undefined ? output : '?'}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Controls */}
        <div className="bg-gray-800 p-4 border-t border-gray-600 flex justify-between items-center">
          <div className="space-x-4">
            <button
              onClick={checkSolution}
              className="bg-green-600 hover:bg-green-700 px-4 py-2 rounded font-bold"
            >
              CHECK SOLUTION
            </button>
            <button
              onClick={clearWorkspace}
              className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded font-bold"
            >
              CLEAR ALL
            </button>
            <button
              onClick={simulateCircuit}
              className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded font-bold"
            >
              SIMULATE
            </button>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="text-sm">Level {currentLevel} of {levels.length}</div>
            {currentLevel > 1 && (
              <button
                onClick={() => setCurrentLevel(prev => prev - 1)}
                className="bg-blue-600 hover:bg-blue-700 px-3 py-1 rounded text-sm"
              >
                Previous
              </button>
            )}
            {currentLevel < levels.length && (
              <button
                onClick={() => setCurrentLevel(prev => prev + 1)}
                className="bg-blue-600 hover:bg-blue-700 px-3 py-1 rounded text-sm"
              >
                Next
              </button>
            )}
          </div>
        </div>

        {/* Status */}
        {statusMessage && (
          <div className={`bg-gray-800 p-2 text-center ${statusColor} font-bold`}>
            {statusMessage}
          </div>
        )}
      </div>
    </div>
  );
};

export default LogicGatePuzzle;