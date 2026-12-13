// Illustrative map used on marketing pages and cards (no map tiles needed).
export default function MapArt({ children, radius, className = '', clusters = true }) {
  return (
    <div className={`mapart ${className}`}>
      <svg viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <rect width="400" height="260" fill="#eaf0ea" />
        <path d="M20 40l95-12 12 74-92 10zM240 150l92-22 20 80-90 18zM140 190l70-8 6 60-72 8z" fill="#dde7de" />
        <path d="M330 0h70v90l-60-14z" fill="#e3efd6" />
        <g stroke="#fff" fill="none" strokeLinecap="round">
          <path d="M-10 70L410 150" strokeWidth="11" />
          <path d="M-10 215L410 105" strokeWidth="7" />
          <path d="M150 -10L260 270" strokeWidth="8" />
          <path d="M300 -10L395 270" strokeWidth="5" />
          <path d="M30 -10L90 270" strokeWidth="4" />
          <path d="M-10 10L410 40" strokeWidth="3" />
        </g>
        <g fill="#8a978f" fontSize="7" letterSpacing="1" fontFamily="inherit">
          <text x="55" y="110">DHA PHASE 6</text>
          <text x="315" y="55">ASKARI XI</text>
          <text x="285" y="215">BEDIAN ROAD</text>
        </g>
        {radius && <circle cx="195" cy="128" r="82" fill="#167c6322" stroke="#167c63" strokeWidth="1.5" strokeDasharray="4 3" />}
      </svg>
      {clusters && (
        <>
          <span className="art-chip" style={{ left: '22%', top: '30%' }}>4.8 Cr</span>
          <span className="art-chip" style={{ left: '48%', top: '74%' }}>2.2 Cr</span>
          <span className="art-cluster" style={{ left: '56%', top: '38%', background: '#D08400' }}><b>128</b>2.4 Cr</span>
          <span className="art-cluster" style={{ left: '84%', top: '60%', background: '#B02A6F' }}><b>46</b>1.8 Cr</span>
        </>
      )}
      {children}
    </div>
  );
}
