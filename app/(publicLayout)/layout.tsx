import Footer from '@/components/Footer'
import Header from '@/components/Navigation'
import React from 'react'

function layout({ children}:{children: React.ReactNode}) {
  return (
    <>
    <Header/>
      {children}
    <Footer/>
    </>
  )
}

export default layout
