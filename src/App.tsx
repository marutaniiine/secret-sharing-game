import { useState } from 'react'
import type { FC } from 'react'
import './App.css'
import MissionScreen from './components/MissionScreen'
import SandboxScreen from './components/SandboxScreen'
import TutorialScreen from './components/TutorialScreen'

type View = 'title' | 'tutorial' | 'mission' | 'sandbox'

const App: FC = () => {
  const [view, setView] = useState<View>('title')
  const [clearedMissions, setClearedMissions] = useState<Set<number>>(new Set())

  return (
    <div className="app">
      {view === 'title' && (
        <TitleScreen
          cleared={clearedMissions.size}
          onTutorial={() => setView('tutorial')}
          onMission={() => setView('mission')}
          onSandbox={() => setView('sandbox')}
        />
      )}
      {view === 'tutorial' && <TutorialScreen onBack={() => setView('title')} onStart={() => setView('mission')} />}
      {view === 'mission' && (
        <MissionScreen
          clearedMissions={clearedMissions}
          onClear={(id) => setClearedMissions(prev => new Set([...prev, id]))}
          onBack={() => setView('title')}
        />
      )}
      {view === 'sandbox' && <SandboxScreen onBack={() => setView('title')} />}
    </div>
  )
}

interface TitleProps {
  cleared: number
  onTutorial: () => void
  onMission: () => void
  onSandbox: () => void
}

const AGENT_EMOJIS = ['🕵️', '🥷', '👤', '🦹', '🤖']
const AGENT_NAMES = ['エージェントA', 'エージェントB', 'エージェントC', 'エージェントD', 'エージェントE']

const TitleScreen: FC<TitleProps> = ({ cleared, onTutorial, onMission, onSandbox }) => (
  <div className="title-screen">
    <div className="title-particles">
      {Array.from({ length: 20 }, (_, i) => (
        <div key={i} className="particle" style={{
          left: `${Math.random() * 100}%`,
          top: `${Math.random() * 100}%`,
          animationDelay: `${Math.random() * 3}s`,
          animationDuration: `${2 + Math.random() * 3}s`,
        }} />
      ))}
    </div>
    <div className="title-content">
      <div className="title-agents">
        {AGENT_EMOJIS.map((e, i) => (
          <div key={i} className="agent-bubble" style={{ animationDelay: `${i * 0.2}s` }}>
            <span>{e}</span>
          </div>
        ))}
      </div>
      <div className="title-lock">🔐</div>
      <h1>秘密分散</h1>
      <p className="title-sub">暗号スパイゲーム</p>
      <p className="title-desc">
        秘密は1人では持てない。<br />
        <strong>k人集まれば</strong>初めて復元できる<br />
        シャミアの秘密分散法を体験しよう
      </p>
      {cleared > 0 && (
        <div className="cleared-badge">🏆 {cleared} ミッションクリア</div>
      )}
      <div className="title-buttons">
        <button className="btn btn-primary" onClick={onMission}>🎯 ミッション開始</button>
        <button className="btn btn-secondary" onClick={onTutorial}>📖 仕組みを学ぶ</button>
        <button className="btn btn-secondary" onClick={onSandbox}>🧪 自由に実験する</button>
      </div>
    </div>
  </div>
)

export { AGENT_EMOJIS, AGENT_NAMES }
export default App
