import React from 'react'
import Games from '../components/Games'
import Marque from '../components/Marque'
import SpinWheel from '../components/Lucky-Wheel/SpinWheel'
function Home() {
  return (
    <>
    <Marque/>
   
    {import.meta.env.VITE_FLAG_V === "V1" && (
        //  <SpinWheel/>
         <Games/>
      )}

   
    </>
  )
}

export default Home