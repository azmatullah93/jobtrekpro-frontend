import type { ComponentProps } from 'react'

export default function UploadIcon(props: ComponentProps<'svg'>) {
  return (
    <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M25.5001 8.629L30.5561 13.701L32.6821 11.583L23.9981 2.875L15.3401 11.587L17.4661 13.701L22.5001 8.637V21.039H25.5001V8.629Z"
        fill="#FA7E16"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M25.5001 21.039L25.5 33.5584H22.5L22.5001 21.039L4.5 21.0384V44.0784H43.5V21.0384L25.5001 21.039Z"
        fill="#FA7E16"
      />
    </svg>
  )
}
