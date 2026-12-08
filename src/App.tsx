import Toolbar from './components/Toolbar.tsx'
import Sidebar from './components/Sidebar.tsx'
import CanvasArea from './components/CanvasArea.tsx'
import PropertiesPanel from './components/PropertiesPanel.tsx'
import Footer from './components/Footer.tsx'

export default function App() {
  return (
    <div className="flex h-full flex-col bg-neutral-900 text-neutral-100">
      <Toolbar />
      <div className="flex min-h-0 flex-1">
        <Sidebar />
        <CanvasArea />
        <PropertiesPanel />
      </div>
      <Footer />
    </div>
  )
}
