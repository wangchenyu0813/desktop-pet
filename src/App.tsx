import { PanelApp } from './routes/PanelApp';
import { PetApp } from './routes/PetApp';

function getView() {
  const params = new URLSearchParams(window.location.search);
  return params.get('view') === 'panel' ? 'panel' : 'pet';
}

export default function App() {
  return getView() === 'panel' ? <PanelApp /> : <PetApp />;
}
