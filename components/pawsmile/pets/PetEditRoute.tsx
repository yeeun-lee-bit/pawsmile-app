'use client'
import { useSearchParams } from 'next/navigation'
import { PetEditClient } from './PetEditClient'
export function PetEditRoute() { return <PetEditClient petId={useSearchParams().get('id') ?? ''} /> }
