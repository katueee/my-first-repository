import { useGameStore } from './store/gameStore';
import { TitleScreen } from './components/screens/TitleScreen';
import { VillageScreen } from './components/screens/VillageScreen';
import { TaskScreen } from './components/screens/TaskScreen';
import { TaskPlayScreen } from './components/screens/TaskPlayScreen';
import { InventoryScreen } from './components/screens/InventoryScreen';
import { RoomScreen } from './components/screens/RoomScreen';
import { AlbumScreen } from './components/screens/AlbumScreen';
import { ParentSettingsScreen } from './components/screens/ParentSettingsScreen';
import { RewardPopup } from './components/common/RewardPopup';

function App() {
  const screen = useGameStore((s) => s.screen);

  const renderScreen = () => {
    switch (screen) {
      case 'title': return <TitleScreen />;
      case 'village': return <VillageScreen />;
      case 'task': return <TaskScreen />;
      case 'taskPlay': return <TaskPlayScreen />;
      case 'inventory': return <InventoryScreen />;
      case 'room': return <RoomScreen />;
      case 'album': return <AlbumScreen />;
      case 'parentSettings': return <ParentSettingsScreen />;
      default: return <TitleScreen />;
    }
  };

  return (
    <>
      {renderScreen()}
      <RewardPopup />
    </>
  );
}

export default App;
