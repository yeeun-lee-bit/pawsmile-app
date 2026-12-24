'use client'

import { Toaster } from '@/components/ui/sonner'
import { AppProvider } from '@/lib/store'

export function Providers({ children }: { children: React.ReactNode }) {
  return (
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
  )
}
