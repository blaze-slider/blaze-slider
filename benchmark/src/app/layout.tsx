import type { ReactNode } from 'react'
import { GeistSans } from 'geist/font/sans'
import '@glidejs/glide/dist/css/glide.core.min.css'
import 'blaze-slider/dist/blaze.css'
import 'flickity/css/flickity.css'
import 'keen-slider/keen-slider.min.css'
import 'slick-carousel/slick/slick.css'
import 'swiper/css'
import './style.css'
import '../layout-shift-fixes.css'

export const metadata = { title: 'Slider benchmark' }

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={GeistSans.className}>
      <body>{children}</body>
    </html>
  )
}
