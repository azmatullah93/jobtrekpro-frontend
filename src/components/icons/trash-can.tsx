import { ComponentProps } from 'react'

export default function TrashCan(props: ComponentProps<'svg'>) {
  return (
    <svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M5.0169 4.04303L5.48707 2.61328H8.83015L9.30032 4.04303H5.0169ZM6.7214 10.5384H7.5964V6.76253H6.7214V10.5384ZM10.2214 4.04303L9.46307 1.73828H4.85415L4.09582 4.04303H2.24023L3.1234 13.2591H11.1938L12.0758 4.04303H10.2214Z"
        fill="#DA2323"
      />
    </svg>
  )
}
