import { useState } from 'react'
import type { FC } from 'react'
import { generateShares, reconstructSecret, PRIME_VALUE } from '../lib/shamir'
import { AGENT_EMOJIS, AGENT_NAMES } from '../App'
import './SandboxScreen.css'

interface Props { onBack: () => void }

const AGENT_COLORS = ['#f59e0b', '#ec4899', '#10b981', '#60a5fa', '#f97316']

const SandboxScreen: FC<Props> = ({ onBack }) => {
  const [n, setN] = useState(5)
  const [k, setK] = useState(3)
  const [secret, setSecret] = useState(42)
  const [shares, setShares] = useState<Array<{ x: number; y: number }>>([])
  const [selected, setSelected] = useState<Set<number>>(new Set())
  const [recovered, setRecovered] = useState<number | null>(null)
  const [generated, setGenerated] = useState(false)

  const handleGenerate = () => {
    if (k > n) return
    const s = generateShares(secret, n, k)
    setShares(s)
    setSelected(new Set())
    setRecovered(null)
    setGenerated(true)
  }

  const toggleAgent = (i: number) => {
    setSelected(prev => {
      const next = new Set(prev)
      if (next.has(i)) next.delete(i)
      else next.add(i)
      return next
    })
    setRecovered(null)
  }

  const handleReconstruct = () => {
    const sel = [...selected].map(i => shares[i])
    setRecovered(reconstructSecret(sel))
  }

  const isSuccess = recovered === secret

  return (
    <div className="sandbox-screen">
      <header className="sb-header">
        <button className="btn btn-ghost btn-sm" onClick={onBack}>← 戻る</button>
        <h2>🧪 自由実験モード</h2>
        <div />
      </header>

      <div className="sb-body">
        <p className="sb-desc">n・k・秘密を自由に設定して、シャミアの秘密分散を試してみよう。</p>

        <div className="sb-controls">
          <div className="ctrl-row">
            <label>
              <span>秘密の数値（0〜{PRIME_VALUE - 1}）</span>
              <input type="number" min={0} max={PRIME_VALUE - 1} value={secret}
                onChange={e => { setSecret(Number(e.target.value)); setGenerated(false) }} />
            </label>
            <label>
              <span>エージェント数 n（2〜5）</span>
              <input type="number" min={2} max={5} value={n}
                onChange={e => { setN(Number(e.target.value)); setGenerated(false) }} />
            </label>
            <label>
              <span>閾値 k（2〜n）</span>
              <input type="number" min={2} max={n} value={k}
                onChange={e => { setK(Number(e.target.value)); setGenerated(false) }} />
            </label>
          </div>
          {k > n && <div className="ctrl-warn">⚠️ kはn以下にしてください</div>}
          <button className="btn btn-primary" onClick={handleGenerate} disabled={k > n || secret < 0 || secret >= PRIME_VALUE}>
            🔀 シェアを生成
          </button>
        </div>

        {generated && (
          <>
            <div className="sb-shares">
              <div className="sb-shares-label">{n}人のシェア</div>
              <div className="sb-agents">
                {shares.map((share, i) => (
                  <button
                    key={i}
                    className={`sb-agent ${selected.has(i) ? 'selected' : ''}`}
                    style={selected.has(i) ? { borderColor: AGENT_COLORS[i], background: `${AGENT_COLORS[i]}18` } : {}}
                    onClick={() => toggleAgent(i)}
                  >
                    <span className="sba-emoji">{AGENT_EMOJIS[i]}</span>
                    <span className="sba-name" style={selected.has(i) ? { color: AGENT_COLORS[i] } : {}}>{AGENT_NAMES[i]}</span>
                    <code className="sba-share">({share.x}, {share.y})</code>
                    {selected.has(i) && <span className="sba-check">✓</span>}
                  </button>
                ))}
              </div>
              <div className="sb-sel-info">
                選択: {selected.size}人 ／ 閾値: {k}人
                {selected.size >= k
                  ? <span className="ok"> → 復元可能！</span>
                  : <span className="ng"> → あと{k - selected.size}人必要</span>}
              </div>
              <button
                className="btn btn-primary btn-sm"
                onClick={handleReconstruct}
                disabled={selected.size === 0}
              >
                復元を試みる
              </button>
            </div>

            {recovered !== null && (
              <div className={`sb-result ${isSuccess ? 'success' : 'partial'}`}>
                <div className="sb-result-label">復元結果</div>
                <code className="sb-result-value">{recovered}</code>
                {isSuccess
                  ? <div className="sb-success-msg">✓ 正解！元の秘密 {secret} と一致</div>
                  : <div className="sb-fail-msg">✗ 不一致（{selected.size}人では情報不足。{k}人以上必要）</div>
                }
              </div>
            )}

            <div className="sb-theory">
              <h4>📊 この設定の特性</h4>
              <ul>
                <li>{k}人以上が集まれば必ず秘密 <code>{secret}</code> を復元できる</li>
                <li>{k - 1}人以下では理論上、秘密について何も分からない</li>
                <li>シェアの組み合わせは C({n},{k}) = {comb(n, k)} 通り</li>
                <li>素数 {PRIME_VALUE} を法とする有限体上で計算</li>
              </ul>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

function comb(n: number, k: number): number {
  if (k > n) return 0
  let result = 1
  for (let i = 0; i < k; i++) result = result * (n - i) / (i + 1)
  return Math.round(result)
}

export default SandboxScreen
