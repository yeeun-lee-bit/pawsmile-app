import type { DogSize, Gender, Neutered, SmileAngle } from './types'

export const SMILE_ANGLE_LABELS: Record<SmileAngle, string> = {
  front: '앞니',
  left: '왼쪽',
  right: '오른쪽',
  gum: '잇몸',
}

export const SMILE_ANGLE_GUIDE: Record<
  SmileAngle,
  { title: string; howTo: string; avoid: string }
> = {
  front: {
    title: '앞니',
    howTo: '아이의 얼굴 정면에서 입술을 살짝 들고 앞니가 보이게 담아요.',
    avoid: '얼굴을 꽉 붙잡거나 입을 크게 벌리게 하지 않아요.',
  },
  left: {
    title: '왼쪽',
    howTo: '아이의 왼쪽 옆에서 입꼬리를 살짝 들어 올려 어금니 쪽을 보여주세요.',
    avoid: '목을 꺾거나 고개를 억지로 돌리지 않아요.',
  },
  right: {
    title: '오른쪽',
    howTo: '오른쪽 옆에서도 같은 거리와 각도로 짧게 담아보세요.',
    avoid: '한 번에 오래 붙잡지 말고 2~3초 안에 찍어요.',
  },
  gum: {
    title: '잇몸',
    howTo: '윗입술을 아주 살짝 올려 잇몸의 색과 부기 여부가 보이게 담아요.',
    avoid: '잇몸을 손으로 누르거나 자극하지 않아요.',
  },
}

export const DOG_SIZE_LABELS: Record<Exclude<DogSize, ''>, string> = {
  small: '소형견',
  medium: '중형견',
  large: '대형견',
}

export const GENDER_LABELS: Record<Exclude<Gender, ''>, string> = {
  male: '남아',
  female: '여아',
}

export const NEUTERED_LABELS: Record<Exclude<Neutered, ''>, string> = {
  yes: '했어요',
  no: '안 했어요',
  unknown: '잘 모르겠어요',
}

export function angleCaption(angle: SmileAngle): string {
  return `${SMILE_ANGLE_LABELS[angle]} 사진`
}
