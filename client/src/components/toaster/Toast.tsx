// src/components/toaster/Toast.tsx

import { Toaster } from 'sonner'
import './toast.css'

function AppToaster() {
  return (
    <Toaster
      position="top-right"
      richColors
      closeButton
      expand
      gap={20}
      offset={32}
      visibleToasts={4}
      toastOptions={{
        style: {
          fontSize: '1.65rem',
          fontWeight: 700,
          padding: '2rem 2.5rem',
          borderRadius: '22px',
          maxWidth: '720px',
          minWidth: '480px',
          lineHeight: 1.5,
          textAlign: 'left',
          justifyContent: 'flex-start',
          letterSpacing: '-0.01em',
        },
        className: 'app-sonner-toast',
      }}
    />
  )
}

export default AppToaster