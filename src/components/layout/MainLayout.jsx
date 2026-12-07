import { useLayoutEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Header } from './Header'
import { Footer } from './Footer'
import { HomeSupport } from './HomeSupport'

export const MainLayout = () => {
  const { pathname } = useLocation()

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [pathname])

  return <>
    <Header />
    <Outlet />
    <Footer />
    <HomeSupport />
  </>
}