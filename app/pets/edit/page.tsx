import { Suspense } from 'react'
import { PetEditRoute } from '@/components/pawsmile/pets/PetEditRoute'
export default function Page() { return <Suspense fallback={null}><PetEditRoute /></Suspense> }
