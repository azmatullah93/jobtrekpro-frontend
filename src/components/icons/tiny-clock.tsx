import type { ComponentProps } from 'react'

export default function TinyClock(props: ComponentProps<'svg'>) {
  return (
    <svg width="23" height="23" viewBox="0 0 23 23" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      <rect
        x="0.47619"
        y="0.47619"
        width="21.9048"
        height="21.9048"
        rx="3.33333"
        stroke="currentColor"
        strokeWidth="0.952381"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M14.2148 13.5462L10.9141 11.5775V7.42397H12.0391V10.9385L14.7916 12.5802L14.2148 13.5462ZM4.16406 18.5742H18.7891V3.94922H4.16406V18.5742Z"
        fill="currentColor"
      />
    </svg>
  )
}
