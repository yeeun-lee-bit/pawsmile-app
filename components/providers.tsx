'use client'

import { Toaster } from '@/components/ui/sonner'
import { LocaleGate } from '@/components/locale-gate'
import { AppProvider } from '@/lib/store'

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <LocaleGate>
      <AppProvider>
      {children}
      <Toaster
        position="top-center"
        offset={16}
        toastOptions={{
          className:
            '!rounded-2xl !border !border-border !bg-card !text-foreground !font-sans !text-sm !shadow-lg',
        }}
      />
    </AppProvider>
    </LocaleGate>
  )
}
