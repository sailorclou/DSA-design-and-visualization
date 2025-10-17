import { Scene3D } from './components/Scene3D';
import { ControlPanel } from './components/ControlPanel';
import './App.css';

function App() {
  return (
    <div className="app">
      <Scene3D />
      <div className="ui-overlay">
        <ControlPanel />
      </div>
    </div>
  );
}

export default App;

