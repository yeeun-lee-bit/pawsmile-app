/** 이름 뒤에 받침에 맞는 조사를 붙인다. 한글이 아니면 받침이 없는 것으로 본다. */
export function josa(word: string, withBatchim: '과' | '을', without: '와' | '를'): string {
  const code = word.charCodeAt(word.length - 1) - 0xac00
  const batchim = code >= 0 && code <= 11171 && code % 28 !== 0
  return `${word}${batchim ? withBatchim : without}`
}

/** 시각 뒤의 '로/으로'. 읽는 소리(분, 정각의 시)에 맞춘다. 예: 8시 → 로, 8시 30분 → 으로 */
export function timeWithRo(label: string): string {
  return `${label}${label.endsWith(':00') ? '로' : '으로'}`
}

/** 화면에 보여 줄 보호자 호칭. 저장된 닉네임은 그대로 두고, 이미 호칭이 있으면 덧붙이지 않는다. */
export function caregiverTitle(nickname: string): string {
  const name = nickname.trim()
  if (!name) return '우리 아이 견주님'
  if (/(님|엄마|아빠|맘|파파|언니|누나|오빠|이모|삼촌|할머니|할아버지)$/.test(name)) return name
  return /(견주|보호자|집사)$/.test(name) ? `${name}님` : `${name} 견주님`
}
