import React, { useState, useRef, useCallback, useEffect } from 'react';

const CircuitBuilderGame = () => {
  const [currentLevel, setCurrentLevel] = useState(1);
  const [components, setComponents] = useState([]);
  const [connections, setConnections] = useState([]);
  const [wireStart, setWireStart] = useState(null);
  const [statusMessage, setStatusMessage] = useState('');
  const [statusColor, setStatusColor] = useState('text-yellow-400');
  const [draggedComponent, setDraggedComponent] = useState(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [resistanceOhms, setResistanceOhms] = useState(5);
  
  const workspaceRef = useRef(null);
  const componentIdRef = useRef(0);

  const levels = [
    {
      title: "Level 1: Basic Closed Circuit",
      description: "Light up a bulb using a battery",
      requiredComponents: ['battery', 'bulb'],
      checkSuccess: () => checkBasicCircuit()
    },
    {
      title: "Level 2: Switch Control", 
      description: "Add a switch so the bulb glows only when ON",
      requiredComponents: ['battery', 'bulb', 'switch'],
      checkSuccess: () => checkSwitchCircuit()
    },
    {
      title: "Level 3: Series Circuit",
      description: "Connect two bulbs in series (6V battery)",
      requiredComponents: ['battery6v', 'bulb', 'bulb'],
      checkSuccess: () => checkSeriesCircuit()
    },
    {
      title: "Level 4: Parallel Circuit", 
      description: "Connect two bulbs in parallel (6V battery)",
      requiredComponents: ['battery6v', 'bulb', 'bulb'],
      checkSuccess: () => checkParallelCircuit()
    },
    {
      title: "Level 5: Ohm's Law",
      description: "Add resistor for 2A current (10V battery)",
      requiredComponents: ['battery10v', 'resistor', 'bulb'],
      checkSuccess: () => checkOhmsLaw()
    }
  ];

  const componentTypes = {
    battery: { 
      name: 'Battery', 
      color: 'bg-gray-800 border-red-500', 
      width: 60, 
      height: 30,
      render: (comp) => (
        <div className={`${componentTypes.battery.color} border-2 rounded flex items-center justify-between px-1`}>
          <div className="w-2 h-5 bg-black rounded"></div>
          <div className="w-2 h-5 bg-red-500 rounded"></div>
        </div>
      )
    },
    battery6v: { 
      name: '6V Battery', 
      color: 'bg-gray-700 border-red-500', 
      width: 70, 
      height: 35,
      render: (comp) => (
        <div className={`${componentTypes.battery6v.color} border-2 rounded flex items-center justify-between px-1`}>
          <div className="w-3 h-6 bg-black rounded"></div>
          <span className="text-white text-xs font-bold">6V</span>
          <div className="w-3 h-6 bg-red-500 rounded"></div>
        </div>
      )
    },
    battery10v: { 
      name: '10V Battery', 
      color: 'bg-gray-600 border-red-500', 
      width: 80, 
      height: 40,
      render: (comp) => (
        <div className={`${componentTypes.battery10v.color} border-2 rounded flex items-center justify-between px-1`}>
          <div className="w-3 h-7 bg-black rounded"></div>
          <span className="text-white text-sm font-bold">10V</span>
          <div className="w-3 h-7 bg-red-500 rounded"></div>
        </div>
      )
    },
    bulb: { 
      name: 'Bulb', 
      color: 'border-yellow-400', 
      width: 50, 
      height: 50,
      render: (comp) => (
        <div className={`${componentTypes.bulb.color} border-3 border-dashed rounded-full flex items-center justify-center relative`}>
          <div className="w-6 h-6 rounded-full border-2 border-yellow-400"></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-4 h-0.5 bg-yellow-400 rotate-45 absolute"></div>
            <div className="w-4 h-0.5 bg-yellow-400 -rotate-45 absolute"></div>
          </div>
        </div>
      )
    },
    switch: { 
      name: 'Switch', 
      color: 'bg-gray-600 border-gray-400', 
      width: 60, 
      height: 40,
      render: (comp) => (
        <div className={`${componentTypes.switch.color} border-2 rounded flex items-center justify-between px-2`}>
          <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
          <div className={`h-1 flex-1 mx-2 ${comp.isOn ? 'bg-green-400' : 'bg-gray-400'} ${comp.isOn ? '' : 'transform -rotate-12 origin-left'}`}></div>
          <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
        </div>
      )
    },
    resistor: { 
      name: 'Resistor', 
      color: 'bg-amber-800 border-amber-600', 
      width: 60, 
      height: 30,
      render: (comp) => (
        <div className={`${componentTypes.resistor.color} border-2 rounded flex items-center justify-center relative overflow-hidden`}>
          <div className="absolute inset-x-0 top-1 bottom-1 flex items-center justify-between px-1">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="w-0.5 h-full bg-black transform rotate-45"></div>
            ))}
          </div>
        </div>
      )
    }
  };

  const snapToGrid = (x, y) => {
    return {
      x: Math.round(x / 20) * 20,
      y: Math.round(y / 20) * 20
    };
  };

  const getWorkspaceCoords = (clientX, clientY) => {
    if (!workspaceRef.current) return { x: 0, y: 0 };
    const rect = workspaceRef.current.getBoundingClientRect();
    return {
      x: clientX - rect.left,
      y: clientY - rect.top
    };
  };

  const createComponent = useCallback((type, x, y) => {
    if (x < 0 || y < 0) return;
    
    const snapped = snapToGrid(x, y);
    const newComponent = {
      id: `comp_${componentIdRef.current++}`,
      type,
      x: snapped.x,
      y: snapped.y,
      connections: [],
      isOn: type === 'switch' ? false : true
    };
    
    setComponents(prev => [...prev, newComponent]);
    return newComponent;
  }, []);

  const handlePaletteClick = (type) => {
    if (!workspaceRef.current) return;
    const rect = workspaceRef.current.getBoundingClientRect();
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    createComponent(type, centerX, centerY);
  };

  const handleComponentPointerDown = (component, event) => {
    event.preventDefault();
    // Ensure we capture subsequent pointer events for consistent dragging
    try { event.currentTarget.setPointerCapture?.(event.pointerId); } catch (e) {}
    
    if (event.button === 2) { // Right click
      removeComponent(component.id);
      return;
    }

    if (event.button === 0 || event.pointerType === 'touch' || event.pointerType === 'pen') { // Primary / touch / pen
      const workspaceCoords = getWorkspaceCoords(event.clientX, event.clientY);
      const offset = {
        x: workspaceCoords.x - component.x,
        y: workspaceCoords.y - component.y
      };
      
      setDragOffset(offset);
      setDraggedComponent(component.id);
      
      // Handle wiring
      handleWiring(component);
    }
  };

  const handlePointerMove = (event) => {
    if (!draggedComponent) return;
    
    const workspaceCoords = getWorkspaceCoords(event.clientX, event.clientY);
    const newPos = snapToGrid(
      workspaceCoords.x - dragOffset.x,
      workspaceCoords.y - dragOffset.y
    );
    
    if (newPos.x >= 0 && newPos.y >= 0) {
      setComponents(prev => prev.map(comp => 
        comp.id === draggedComponent 
          ? { ...comp, x: newPos.x, y: newPos.y }
          : comp
      ));
    }
  };

  const handlePointerUp = () => {
    setDraggedComponent(null);
    setDragOffset({ x: 0, y: 0 });
  };

  const handleWiring = (component) => {
    if (!wireStart) {
      setWireStart(component);
      setStatusMessage('Click another component to connect');
      setStatusColor('text-blue-400');
    } else if (wireStart.id !== component.id) {
      createWire(wireStart, component);
      setWireStart(null);
      setStatusMessage('');
    } else {
      setWireStart(null);
      setStatusMessage('');
    }
  };

  const createWire = (comp1, comp2) => {
    const existing = connections.find(c => 
      (c.comp1 === comp1.id && c.comp2 === comp2.id) || 
      (c.comp1 === comp2.id && c.comp2 === comp1.id)
    );
    if (existing) return;
    
    const newConnection = {
      id: `wire_${componentIdRef.current++}`,
      comp1: comp1.id,
      comp2: comp2.id
    };
    
    setConnections(prev => [...prev, newConnection]);
  };

  const removeComponent = (componentId) => {
    setComponents(prev => prev.filter(c => c.id !== componentId));
    setConnections(prev => prev.filter(c => c.comp1 !== componentId && c.comp2 !== componentId));
    if (wireStart && wireStart.id === componentId) {
      setWireStart(null);
      setStatusMessage('');
    }
  };

  const removeWire = (wireId) => {
    setConnections(prev => prev.filter(c => c.id !== wireId));
  };

  const toggleSwitch = (componentId) => {
    setComponents(prev => prev.map(comp => 
      comp.id === componentId && comp.type === 'switch'
        ? { ...comp, isOn: !comp.isOn }
        : comp
    ));
  };

  const clearWorkspace = () => {
    setComponents([]);
    setConnections([]);
    setWireStart(null);
    setStatusMessage('Workspace cleared');
    setStatusColor('text-yellow-400');
  };

  const getWirePath = (connection) => {
    const comp1 = components.find(c => c.id === connection.comp1);
    const comp2 = components.find(c => c.id === connection.comp2);
    if (!comp1 || !comp2) return '';
    
    const type1 = componentTypes[comp1.type];
    const type2 = componentTypes[comp2.type];
    
    const x1 = comp1.x + (type1?.width || 50) / 2;
    const y1 = comp1.y + (type1?.height || 30) / 2;
    const x2 = comp2.x + (type2?.width || 50) / 2;
    const y2 = comp2.y + (type2?.height || 30) / 2;
    
    return `M ${x1} ${y1} L ${x2} ${y2}`;
  };

  // Circuit checking functions
  const areConnected = (comp1Id, comp2Id) => {
    return connections.some(conn => 
      (conn.comp1 === comp1Id && conn.comp2 === comp2Id) || 
      (conn.comp1 === comp2Id && conn.comp2 === comp1Id)
    );
  };

  const checkBasicCircuit = () => {
    const battery = components.find(c => c.type === 'battery');
    const bulb = components.find(c => c.type === 'bulb');
    return battery && bulb && areConnected(battery.id, bulb.id);
  };

  const checkSwitchCircuit = () => {
    const battery = components.find(c => c.type === 'battery');
    const bulb = components.find(c => c.type === 'bulb');
    const switchComp = components.find(c => c.type === 'switch');
    
    if (!battery || !bulb || !switchComp) return false;
    
    return switchComp.isOn && areConnected(battery.id, bulb.id) && 
           (areConnected(battery.id, switchComp.id) || areConnected(switchComp.id, bulb.id));
  };

  const checkSeriesCircuit = () => {
    const battery = components.find(c => c.type === 'battery6v');
    const bulbs = components.filter(c => c.type === 'bulb');
    
    if (!battery || bulbs.length !== 2) return false;
    
    return areConnected(battery.id, bulbs[0].id) && 
           areConnected(bulbs[0].id, bulbs[1].id) && 
           areConnected(bulbs[1].id, battery.id);
  };

  const checkParallelCircuit = () => {
    const battery = components.find(c => c.type === 'battery6v');
    const bulbs = components.filter(c => c.type === 'bulb');
    
    if (!battery || bulbs.length !== 2) return false;
    
    return areConnected(battery.id, bulbs[0].id) && 
           areConnected(battery.id, bulbs[1].id);
  };

  const checkOhmsLaw = () => {
    const battery = components.find(c => c.type === 'battery10v');
    const resistor = components.find(c => c.type === 'resistor');
    const bulb = components.find(c => c.type === 'bulb');
    
    if (!battery || !resistor || !bulb) return false;
    
    const wiredCorrectly = areConnected(battery.id, resistor.id) && 
           areConnected(resistor.id, bulb.id) && 
           areConnected(bulb.id, battery.id);

    if (!wiredCorrectly) return false;

    // Ohm's law check: V = I * R; expect ~2A with 10V battery => R ~= 5Ω
    const voltage = 10;
    const resistance = Number(resistanceOhms);
    if (!isFinite(resistance) || resistance <= 0) return false;
    const current = voltage / resistance;
    const targetCurrent = 2; // amps
    const tolerance = 0.1; // ±0.1A tolerance
    return Math.abs(current - targetCurrent) <= tolerance;
  };

  const testCircuit = () => {
    const level = levels[currentLevel - 1];
    if (level.checkSuccess()) {
      setStatusMessage('SUCCESS! Level completed!');
      setStatusColor('text-green-400');
      
      setTimeout(() => {
        if (currentLevel < levels.length) {
          setCurrentLevel(prev => prev + 1);
          clearWorkspace();
          setStatusColor('text-yellow-400');
        } else {
          setStatusMessage('Congratulations! All levels completed!');
          setStatusColor('text-purple-400');
        }
      }, 2000);
    } else {
      setStatusMessage('Circuit not working correctly. Try again!');
      setStatusColor('text-red-400');
      setTimeout(() => {
        setStatusMessage('');
        setStatusColor('text-yellow-400');
      }, 3000);
    }
  };

  const loadLevel = (levelNum) => {
    if (levelNum <= levels.length) {
      setCurrentLevel(levelNum);
      clearWorkspace();
    }
  };

  useEffect(() => {
    const handleMove = (event) => handlePointerMove(event);
    const handleUp = () => handlePointerUp();
    const handleContextMenu = (event) => event.preventDefault();

    document.addEventListener('pointermove', handleMove, { passive: false });
    document.addEventListener('pointerup', handleUp, { passive: false });
    document.addEventListener('contextmenu', handleContextMenu);

    return () => {
      document.removeEventListener('pointermove', handleMove);
      document.removeEventListener('pointerup', handleUp);
      document.removeEventListener('contextmenu', handleContextMenu);
    };
  }, [draggedComponent, dragOffset]);

  const currentLevelData = levels[currentLevel - 1];

  return (
    <div className="w-full h-screen bg-gray-900 text-white flex">
      {/* Component Palette */}
      <div className="w-48 bg-gray-800 p-4 border-r border-gray-600">
        <h3 className="text-lg font-bold mb-4">Components:</h3>
        <div className="space-y-3">
          {Object.entries(componentTypes).map(([type, config]) => (
            <div
              key={type}
              className="p-3 bg-gray-700 rounded cursor-pointer hover:bg-gray-600 transition-colors"
              onClick={() => handlePaletteClick(type)}
            >
              <div className="flex items-center justify-center mb-2">
                <div 
                  className="flex items-center justify-center"
                  style={{ width: config.width, height: config.height }}
                >
                  {config.render({ isOn: type === 'switch' ? false : true })}
                </div>
              </div>
              <div className="text-xs text-center text-gray-300">{config.name}</div>
            </div>
          ))}
        </div>
        
        <div className="mt-8 text-sm space-y-2">
          <h4 className="font-bold">How to Play:</h4>
          <div className="text-xs text-gray-300 space-y-1">
            <div>• Click components to add</div>
            <div>• Drag to move them</div>
            <div>• Click then another to wire</div>
            <div>• Right-click to delete</div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="bg-gray-800 p-4 border-b border-gray-600">
          <h1 className="text-2xl font-bold text-center">{currentLevelData?.title}</h1>
          <p className="text-center text-gray-300 mt-2">{currentLevelData?.description}</p>
          {currentLevel === 5 && (
            <div className="mt-3 flex items-center justify-center space-x-2">
              <label className="text-sm text-gray-300">Resistance (Ω):</label>
              <input
                type="number"
                min="0.1"
                step="0.1"
                value={resistanceOhms}
                onChange={(e) => setResistanceOhms(e.target.value)}
                className="w-24 bg-gray-700 border border-gray-600 rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <span className="text-xs text-gray-400">Target current ≈ 2A at 10V</span>
            </div>
          )}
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
              // Cancel wiring if clicking on empty workspace
              if (e.target === workspaceRef.current && wireStart) {
                setWireStart(null);
                setStatusMessage('');
              }
            }}
          >
            {/* SVG for wires */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none">
              {connections.map(connection => (
                <path
                  key={connection.id}
                  d={getWirePath(connection)}
                  stroke="white"
                  strokeWidth="3"
                  fill="none"
                  className="pointer-events-auto cursor-pointer hover:stroke-red-400"
                  onClick={() => removeWire(connection.id)}
                />
              ))}
              
              {/* Temporary wire while wiring */}
              {wireStart && (
                <circle
                  cx={wireStart.x + (componentTypes[wireStart.type]?.width || 50) / 2}
                  cy={wireStart.y + (componentTypes[wireStart.type]?.height || 30) / 2}
                  r="8"
                  fill="yellow"
                  className="animate-pulse"
                />
              )}
            </svg>

            {/* Components */}
            {components.map(component => {
              const config = componentTypes[component.type];
              return (
                <div
                  key={component.id}
                  className={`absolute cursor-pointer select-none ${draggedComponent === component.id ? 'z-10' : 'z-0'}`}
                  onPointerDown={(e) => handleComponentPointerDown(component, e)}
                  style={{
                    left: component.x,
                    top: component.y,
                    width: config.width,
                    height: config.height,
                    touchAction: 'none'
                  }}
                  onClick={component.type === 'switch' ? () => toggleSwitch(component.id) : undefined}
                >
                  {config.render(component)}
                  <div className="text-xs text-center text-gray-300 mt-1">
                    {config.name}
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
              onClick={testCircuit}
              className="bg-green-600 hover:bg-green-700 px-4 py-2 rounded font-bold"
            >
              TEST CIRCUIT
            </button>
            <button
              onClick={clearWorkspace}
              className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded font-bold"
            >
              CLEAR ALL
            </button>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="text-sm">
              Level {currentLevel} of {levels.length}
            </div>
            {currentLevel > 1 && (
              <button
                onClick={() => loadLevel(currentLevel - 1)}
                className="bg-blue-600 hover:bg-blue-700 px-3 py-1 rounded text-sm"
              >
                Previous
              </button>
            )}
            {currentLevel < levels.length && (
              <button
                onClick={() => loadLevel(currentLevel + 1)}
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

export default CircuitBuilderGame;