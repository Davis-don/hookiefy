// src/components/Spinner/Spinner.tsx

import './spinner.css'


type SpinnerSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl'
type SpinnerVariant = 'brand' | 'light' | 'dark' | 'muted' | 'auto'


type SpinnerProps = {
  size?: SpinnerSize
  variant?: SpinnerVariant
  label?: string
  /** Show the spinner centered inside a full viewport */
  fullscreen?: boolean
}


function Spinner({
  size = 'md',
  variant = 'auto',
  label,
  fullscreen = false,
}: SpinnerProps) {
  const spinner = (
    <div
      className={`yp-spinner yp-spinner-${size} yp-spinner-${variant}`}
      role="status"
      aria-label={label || 'Loading'}
    >
      <span className="yp-spinner-ring" />
      {label && <span className="yp-spinner-label">{label}</span>}
    </div>
  )

  if (fullscreen) {
    return <div className="yp-spinner-fullscreen">{spinner}</div>
  }

  return spinner
}


export default Spinner