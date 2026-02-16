import { useEffect } from 'react';
import { AvatarCanvas } from './components/AvatarCanvas';
import { ControlPanel } from './components/ControlPanel';
import { getSelectionFromUrl } from './lib/share';
import { useAvatarStore } from './store/useAvatarStore';

function App() {
  const loadSelection = useAvatarStore((state) => state.loadSelection);

  useEffect(() => {
    const selection = getSelectionFromUrl();
    if (selection) {
      loadSelection(selection);
    }
  }, [loadSelection]);

  return (
    <div className="h-screen w-screen overflow-hidden bg-slate-900 flex flex-col lg:flex-row">
      <div className="lg:w-2/3 h-1/2 lg:h-full">
        <AvatarCanvas />
      </div>

      <div className="lg:w-1/3 h-1/2 lg:h-full border-t lg:border-t-0 lg:border-l border-slate-700">
        <ControlPanel />
      </div>
    </div>
  );
}

export default App;
