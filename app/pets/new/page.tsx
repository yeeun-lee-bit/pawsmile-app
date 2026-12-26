import type { Metadata } from 'next'
import { PetForm } from '@/components/pawsmile/pets/PetForm'

export const metadata: Metadata = {
  title: '우리 아이 등록',
  description: '이름과 사진, 견종과 생일을 입력해 우리 아이를 등록해요.',
}

export default function NewPetPage() {
  return <PetForm />
}
