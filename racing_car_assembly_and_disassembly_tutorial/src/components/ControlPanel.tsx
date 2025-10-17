import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { componentTypeColors } from '../data/f1CarComponents';

export const ControlPanel: React.FC = () => {
  const {
    components,
    selectedComponent,
    isAssemblyMode,
    currentStep,
    assemblyPath,
    disassemblyPath,
    toggleAssemblyMode,
    setCurrentStep,
    installComponent,
    removeComponent,
    generateAssemblyPath,
    generateDisassemblyPath,
    resetScene
  } = useStore();

  const [selectedComponentType, setSelectedComponentType] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');

  // 过滤零部件
  const filteredComponents = components.filter(comp => {
    const matchesType = selectedComponentType === 'all' || comp.type === selectedComponentType;
    const matchesSearch = comp.name.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesType && matchesSearch;
  });

  // 获取零部件类型列表
  const componentTypes = ['all', ...Array.from(new Set(components.map(c => c.type)))];

  // 处理装配步骤
  const handleAssemblyStep = (step: number) => {
    if (assemblyPath && step < assemblyPath.steps.length) {
      const stepData = assemblyPath.steps[step];
      if (stepData.action === 'install') {
        installComponent(stepData.componentId);
      }
      setCurrentStep(step + 1);
    }
  };

  // 处理拆解步骤
  const handleDisassemblyStep = (step: number) => {
    if (disassemblyPath && step < disassemblyPath.steps.length) {
      const stepData = disassemblyPath.steps[step];
      if (stepData.action === 'remove') {
        removeComponent(stepData.componentId);
      }
      setCurrentStep(step + 1);
    }
  };

  return (
    <div className="control-panel">
      {/* 模式切换 */}
      <div className="mode-switch">
        <h3>操作模式</h3>
        <button
          className={`mode-btn ${isAssemblyMode ? 'active' : ''}`}
          onClick={() => toggleAssemblyMode()}
        >
          装配模式
        </button>
        <button
          className={`mode-btn ${!isAssemblyMode ? 'active' : ''}`}
          onClick={() => toggleAssemblyMode()}
        >
          拆解模式
        </button>
      </div>

      {/* 路径生成 */}
      <div className="path-generation">
        <h3>路径规划</h3>
        {isAssemblyMode ? (
          <button onClick={generateAssemblyPath} className="generate-btn">
            生成装配路径
          </button>
        ) : (
          <div className="disassembly-input">
            <select
              onChange={(e) => {
                if (e.target.value) {
                  generateDisassemblyPath(e.target.value);
                }
              }}
              defaultValue=""
            >
              <option value="">选择要拆解的零部件</option>
              {components.filter(c => c.isInstalled).map(comp => (
                <option key={comp.id} value={comp.id}>
                  {comp.name}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* 当前路径显示 */}
      {assemblyPath && isAssemblyMode && (
        <div className="current-path">
          <h3>装配路径 ({currentStep}/{assemblyPath.totalSteps})</h3>
          <div className="path-steps">
            {assemblyPath.steps.map((step, index) => (
              <div
                key={step.id}
                className={`path-step ${index === currentStep ? 'current' : ''} ${index < currentStep ? 'completed' : ''}`}
                onClick={() => handleAssemblyStep(index)}
              >
                <span className="step-number">{index + 1}</span>
                <span className="step-description">{step.description}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {disassemblyPath && !isAssemblyMode && (
        <div className="current-path">
          <h3>拆解路径 ({currentStep}/{disassemblyPath.totalSteps})</h3>
          <div className="path-steps">
            {disassemblyPath.steps.map((step, index) => (
              <div
                key={step.id}
                className={`path-step ${index === currentStep ? 'current' : ''} ${index < currentStep ? 'completed' : ''}`}
                onClick={() => handleDisassemblyStep(index)}
              >
                <span className="step-number">{index + 1}</span>
                <span className="step-description">{step.description}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 零部件列表 */}
      <div className="components-list">
        <h3>零部件列表</h3>
        
        {/* 过滤和搜索 */}
        <div className="filters">
          <select
            value={selectedComponentType}
            onChange={(e) => setSelectedComponentType(e.target.value)}
          >
            {componentTypes.map(type => (
              <option key={type} value={type}>
                {type === 'all' ? '全部类型' : type}
              </option>
            ))}
          </select>
          <input
            type="text"
            placeholder="搜索零部件..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* 零部件列表 */}
        <div className="components-grid">
          {filteredComponents.map(component => (
            <div
              key={component.id}
              className={`component-item ${component.isInstalled ? 'installed' : 'not-installed'} ${component.id === selectedComponent ? 'selected' : ''}`}
              onClick={() => useStore.getState().setSelectedComponent(component.id)}
            >
              <div
                className="component-color"
                style={{ backgroundColor: componentTypeColors[component.type] || '#ccc' }}
              />
              <div className="component-info">
                <div className="component-name">{component.name}</div>
                <div className="component-type">{component.type}</div>
                <div className="component-status">
                  {component.isInstalled ? '已安装' : '未安装'}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 操作按钮 */}
      <div className="action-buttons">
        <button onClick={resetScene} className="reset-btn">
          重置场景
        </button>
      </div>
    </div>
  );
};

