import { useState, useEffect } from 'react'
import type { FC } from 'react'
import { generateShares, reconstructSecret } from '../lib/shamir'
import { AGENT_EMOJIS, AGENT_NAMES } from '../App'
import './MissionScreen.css'

interface Mission {
  id: number
  title: string
  story: string
  n: number   // total agents
  k: number   // threshold
  secret: number  // 0-250
  secretLabel: string
  successMsg: string
}

const MISSIONS: Mission[] = [
  {
    id: 1, title: 'ミッション1: 金庫の暗証番号', n: 3, k: 2,
    story: '3人のエージェントがそれぞれ暗証番号のシェアを持っている。2人集まれば金庫を開けられる。誰と組む？',
    secret: 42, secretLabel: '暗証番号: 042',
    successMsg: '金庫を開錠した！中には極秘ファイルが入っていた。',
  },
  {
    id: 2, title: 'ミッション2: 核の発射コード', n: 5, k: 3,
    story: '5人の将官がそれぞれ発射コードのシェアを持っている。3人の合意がなければ発射できない。3人を選べ。',
    secret: 137, secretLabel: '発射コード: 137',
    successMsg: '3人の合意が確認された。コードが復元された。',
  },
  {
    id: 3, title: 'ミッション3: 宝の地図', n: 4, k: 4,
    story: '4人全員のシェアが必要な最高機密。1人でも欠けると地図は永遠に失われる。全員を集めよ。',
    secret: 200, secretLabel: '座標: X=200',
    successMsg: '全員集合！宝の場所が明らかになった。',
  },
  {
    id: 4, title: 'ミッション4: 裏切り者を探せ', n: 5, k: 2,
    story: 'どの2人の組み合わせでも解錠できる。全15通りの組み合わせをすべて試して、仕組みを理解せよ。',
    secret: 99, secretLabel: '秘密コード: 099',
    successMsg: 'どの2人でも同じ秘密が復元された。これがシャミア法の力！',
  },
]

const AGENT_COLORS = ['#f59e0b', '#ec4899', '#10b981', '#60a5fa', '#f97316']

interface Props {
  clearedMissions: Set<number>
  onClear: (id: number) => void
  onBack: () => void
}

const MissionScreen: FC<Props> = ({ clearedMissions, onClear, onBack }) => {
  const [missionIdx, setMissionIdx] = useState(0)
  const mission = MISSIONS[missionIdx]

  const [shares, setShares] = useState<Array<{ x: number; y: number }>>([])
  const [selected, setSelected] = useState<Set<number>>(new Set())
  const [result, setResult] = useState<number | null>(null)
  const [success, setSuccess] = useState(false)
  const [attempts, setAttempts] = useState(0)

  useEffect(() => {
    const s = generateShares(mission.secret, mission.n, mission.k)
    setShares(s)
    setSelected(new Set())
    setResult(null)
    setSuccess(false)
    setAttempts(0)
  }, [mission])

  const toggleAgent = (i: number) => {
    if (success) return
    setSelected(prev => {
      const next = new Set(prev)
      if (next.has(i)) next.delete(i)
      else next.add(i)
      return next
    })
    setResult(null)
  }

  const handleReconstruct = () => {
    const selectedShares = [...selected].map(i => shares[i])
    const recovered = reconstructSecret(selectedShares)
    setResult(recovered)
    setAttempts(a => a + 1)
    if (recovered === mission.secret) {
      setSuccess(true)
      onClear(mission.id)
    }
  }

  const canReconstruct = selected.size >= mission.k

  return (
    <div className="mission-screen">
      <header className="ms-header">
        <button className="btn btn-ghost btn-sm" onClick={onBack}>← 戻る</button>
        <span className="ms-progress">{missionIdx + 1} / {MISSIONS.length}</span>
        <div className="ms-cleared-dots">
          {MISSIONS.map(m => (
            <div key={m.id} className={`cleared-dot ${clearedMissions.has(m.id) ? 'done' : ''}`} />
          ))}
        </div>
      </header>

      <div className="ms-body">
        <div className="mission-header">
          <h2>{mission.title}</h2>
          <div className="mission-params">
            <span className="param-badge">エージェント: {mission.n}人</span>
            <span className="param-badge accent">閾値: {mission.k}人</span>
          </div>
        </div>

        <div className="mission-story">{mission.story}</div>

        {/* Shares display */}
        <div className="shares-card">
          <div className="shares-label">各エージェントのシェア（暗号化された断片）</div>
          <div className="agents-grid">
            {shares.map((share, i) => (
              <button
                key={i}
                className={`agent-card ${selected.has(i) ? 'selected' : ''} ${success && selected.has(i) ? 'success' : ''}`}
                style={selected.has(i) ? { borderColor: AGENT_COLORS[i], background: `${AGENT_COLORS[i]}18` } : {}}
                onClick={() => toggleAgent(i)}
                disabled={success}
              >
                <div className="ac-emoji">{AGENT_EMOJIS[i]}</div>
                <div className="ac-name" style={selected.has(i) ? { color: AGENT_COLORS[i] } : {}}>{AGENT_NAMES[i]}</div>
                <div className="ac-share">
                  <span className="share-label">シェア</span>
                  <code className="share-value">({share.x}, {share.y})</code>
                </div>
                {selected.has(i) && <div className="ac-selected-mark">✓</div>}
              </button>
            ))}
          </div>
          <div className="select-status">
            選択中: {selected.size}人 / 必要: {mission.k}人
            {selected.size < mission.k && <span className="need-more"> あと{mission.k - selected.size}人</span>}
          </div>
        </div>

        {/* Action */}
        {!success && (
          <div className="ms-action">
            <button
              className="btn btn-primary"
              onClick={handleReconstruct}
              disabled={!canReconstruct}
              style={{ opacity: canReconstruct ? 1 : 0.5 }}
            >
              🔓 秘密を復元する
            </button>

            {result !== null && !success && (
              <div className="result-wrong">
                <span>復元結果: <code>{result}</code></span>
                <span className="rw-msg">
                  {selected.size < mission.k
                    ? `→ シェアが不足しています（{mission.k}人必要）`
                    : `→ 間違い。別の組み合わせを試してみよう`}
                </span>
              </div>
            )}
          </div>
        )}

        {success && (
          <div className="ms-success">
            <div className="success-icon">🎉</div>
            <h3>ミッション成功！</h3>
            <div className="secret-reveal">
              <span className="sr-label">復元された秘密:</span>
              <code className="sr-value">{result}</code>
              <span className="sr-label2">{mission.secretLabel}</span>
            </div>
            <p className="success-msg">{mission.successMsg}</p>
            <div className="success-stats">試行回数: {attempts}回</div>
            <div className="success-actions">
              {missionIdx < MISSIONS.length - 1 ? (
                <button className="btn btn-primary" onClick={() => setMissionIdx(i => i + 1)}>
                  次のミッションへ →
                </button>
              ) : (
                <button className="btn btn-primary" onClick={onBack}>
                  🏆 全ミッション完了！
                </button>
              )}
              <button className="btn btn-ghost btn-sm" onClick={() => {
                const s = generateShares(mission.secret, mission.n, mission.k)
                setShares(s); setSelected(new Set()); setResult(null); setSuccess(false); setAttempts(0)
              }}>もう一度</button>
            </div>
          </div>
        )}

        {/* Math explanation */}
        <div className="math-box">
          <div className="math-label">🧮 内部で起きていること</div>
          <p>秘密 <code>{mission.secret}</code> を {mission.k}-of-{mission.n} で分散。
          シェアは素数251を法とする有限体上の多項式評価値。
          {mission.k}点のラグランジュ補間で切片（秘密）を復元。</p>
        </div>
      </div>
    </div>
  )
}

export default MissionScreen
