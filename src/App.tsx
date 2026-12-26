import { useEffect, useState } from 'react';
import { useHashRoute } from './utils/router';
import { loadSave, persistSave, type SaveState } from './utils/storage';
import { HubPage } from './pages/HubPage';
import { MomorbsPage } from './pages/MomorbsPage';
import { MuzztunePage } from './pages/MuzztunePage';
import { MakayllionPage } from './pages/MakayllionPage';
import { MomoGuessrPage } from './pages/MomoGuessrPage';

export default function App() {
  const route = useHashRoute();
  const [save, setSave] = useState<SaveState>(() => loadSave());

  useEffect(() => {
    persistSave(save);
  }, [save]);

  const updateSave = (updater: (prev: SaveState) => SaveState) => {
    setSave((prev) => updater(prev));
  };

  if (route === '/momorbs') {
    return <MomorbsPage save={save} updateSave={updateSave} />;
  }
  if (route === '/muzztune') {
    return <MuzztunePage save={save} updateSave={updateSave} />;
  }
  if (route === '/makayllion') {
    return <MakayllionPage save={save} updateSave={updateSave} />;
  }
  if (route === '/momoguessr') {
    return <MomoGuessrPage save={save} updateSave={updateSave} />;
  }

  return <HubPage save={save} updateSave={updateSave} setSave={setSave} />;
}
