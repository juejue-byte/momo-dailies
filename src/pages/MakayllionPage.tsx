import type { SaveState } from '../utils/storage';

export function MakayllionPage(_props: {
  save: SaveState;
  updateSave: (updater: (prev: SaveState) => SaveState) => void;
}) {
  return (
    <div className="fixed inset-0 w-full h-full bg-[#050a14] overflow-hidden">
      <iframe
        src="./makayllion/index.html"
        title="Makayllion — One in a Makayllion"
        className="w-full h-full border-0 block"
        allow="autoplay"
      />
    </div>
  );
}
