import type { FC } from 'react'
import './TutorialScreen.css'

interface Props { onBack: () => void; onStart: () => void }

const TutorialScreen: FC<Props> = ({ onBack, onStart }) => (
  <div className="tut-screen">
    <header className="tut-header">
      <button className="btn btn-ghost btn-sm" onClick={onBack}>← 戻る</button>
      <h2>秘密分散とは？</h2>
      <div />
    </header>
    <div className="tut-body">
      <section className="tut-section">
        <div className="tut-icon">🔐</div>
        <h3>秘密を分割して安全に保管する技術</h3>
        <p>
          「秘密分散法」とは、1つの秘密情報を複数のピース（シェア）に分割し、
          <strong>一定数以上が集まった時だけ</strong>元の秘密を復元できる暗号技術です。
        </p>
      </section>

      <section className="tut-section">
        <div className="tut-icon">📊</div>
        <h3>k-of-n とは</h3>
        <div className="tut-example">
          <div className="tut-scenario">
            <div className="scenario-label">例: 3-of-5 設定</div>
            <div className="agents-row">
              {['A','B','C','D','E'].map((a, i) => (
                <div key={a} className={`tut-agent ${i < 3 ? 'active' : ''}`}>
                  <span className="ta-emoji">{['🕵️','🥷','👤','🦹','🤖'][i]}</span>
                  <span className="ta-name">{a}</span>
                  {i < 3 && <span className="ta-key">🔑</span>}
                </div>
              ))}
            </div>
            <div className="tut-arrow">5人のうち3人以上が鍵を持ち寄れば → 🔓 解錠！</div>
          </div>
        </div>
        <p>
          n人にシェアを配布し、そのうち<strong>k人が集まれば</strong>秘密を復元できます。
          k-1人以下では<strong>絶対に何も分からない</strong>のが数学的な保証です。
        </p>
      </section>

      <section className="tut-section">
        <div className="tut-icon">🧮</div>
        <h3>シャミアの秘密分散法（1979年）</h3>
        <p>
          数学者<strong>アディ・シャミア</strong>が考案した方法。
          秘密をk-1次多項式の「切片（y軸との交点）」として埋め込みます。
          各エージェントはその多項式上の1点（シェア）を受け取ります。
        </p>
        <div className="math-visual">
          <div className="mv-label">秘密 = 多項式の切片 (x=0の値)</div>
          <div className="mv-graph">
            <svg viewBox="0 0 280 160" className="polynomial-svg">
              <line x1="30" y1="10" x2="30" y2="150" stroke="#2d1f5a" strokeWidth="2"/>
              <line x1="20" y1="140" x2="270" y2="140" stroke="#2d1f5a" strokeWidth="2"/>
              <path d="M 30 80 Q 100 20 180 60 T 270 40" fill="none" stroke="#a78bfa" strokeWidth="2.5"/>
              <circle cx="30" cy="80" r="6" fill="#f59e0b"/>
              <text x="36" y="76" fill="#f59e0b" fontSize="11">秘密(x=0)</text>
              <circle cx="80" cy="38" r="5" fill="#ec4899"/>
              <text x="86" y="36" fill="#ec4899" fontSize="10">シェアA</text>
              <circle cx="150" cy="56" r="5" fill="#10b981"/>
              <text x="156" y="54" fill="#10b981" fontSize="10">シェアB</text>
              <circle cx="220" cy="48" r="5" fill="#60a5fa"/>
              <text x="226" y="46" fill="#60a5fa" fontSize="10">シェアC</text>
            </svg>
          </div>
          <p className="mv-note">k点が揃えば多項式が確定 → 切片（秘密）が復元される</p>
        </div>
      </section>

      <section className="tut-section">
        <div className="tut-icon">🌍</div>
        <h3>実際の使用例</h3>
        <ul className="use-cases">
          <li>🏦 銀行のマスターキー分散保管</li>
          <li>🔑 ビットコインウォレットのシード分散</li>
          <li>🏛 核兵器の発射コード（複数人の同意が必要）</li>
          <li>☁️ クラウドサービスの暗号化キー管理</li>
        </ul>
      </section>

      <div className="tut-cta">
        <button className="btn btn-primary" onClick={onStart}>
          🎯 ミッションに挑戦する
        </button>
      </div>
    </div>
  </div>
)

export default TutorialScreen
