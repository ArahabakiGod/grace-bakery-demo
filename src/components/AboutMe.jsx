import React from 'react'
import { DEMO } from '../demo/flag'
import { DemoAbout } from '../demo/DemoHome'

function AboutMe() {
  if (DEMO) return <DemoAbout />
  return (
    <div>AboutMe</div>
  )
}

export default AboutMe