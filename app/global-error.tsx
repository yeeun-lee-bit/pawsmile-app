'use client'

/** 공통 틀 자체가 실패했을 때. 다른 부품에 기대지 않고 단독으로 그린다. */
export default function GlobalError() {
  const button = { display: 'block', width: '100%', minHeight: 48, marginTop: 24, border: 0, borderRadius: 17, background: '#365c48', color: '#fff', fontSize: 15, fontWeight: 600 }
  return (
    <html lang="ko">
      <body style={{ margin: 0, padding: '120px 28px', fontFamily: 'sans-serif', textAlign: 'center', color: '#26342d', background: '#f8f8f4' }}>
        <h1 style={{ fontSize: 21 }}>앱을 여는 중 문제가 생겼어요</h1>
        <p style={{ fontSize: 14, lineHeight: 1.7 }}>저장된 기록은 그대로 있어요. 다시 열어 주세요.</p>
        <button type="button" style={button} onClick={() => window.location.replace('/')}>
          다시 열기
        </button>
      </body>
    </html>
  )
}
