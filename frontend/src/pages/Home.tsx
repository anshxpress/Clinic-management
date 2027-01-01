import React, { useEffect, useState } from 'react'
import Banner from '../components/Banner'
import AboutUs from '../components/AboutUs'
import OurServices from '../components/OurServices'
import FAQ from '../components/FAQ'
import BookAppointment from '../components/BookAppointment'
import EmergencyHelpline from '../components/EmergencyHelpline'
import OurTeam from '../components/OurTeam'
import Testimonials from '../components/Testimonials'
import axiosInstance from '../utils/axiosInstace'
import RevealOnScroll from '../components/RevealOnScroll'

const Home: React.FC = () => {
  const [teamData, setTeamData] = useState<NonNullable<React.ComponentProps<typeof OurTeam>["data"]>[number][]>([])

  useEffect(() => {
    axiosInstance
      .get(`ourteam/allourteam`)
      .then(res => setTeamData(res.data))
      .catch(err => console.error(err))
  }, [])

  return (
  <>
    <RevealOnScroll><Banner /></RevealOnScroll>

    <RevealOnScroll><AboutUs /></RevealOnScroll>

    <RevealOnScroll><OurServices /></RevealOnScroll>

    <RevealOnScroll><BookAppointment /></RevealOnScroll>

    {teamData.length > 0 && (
      <RevealOnScroll>
        <section className="team pt_100 xs_pt_70 pb_100 xs_pb_70">
          <div className="container">
            <div className="row">
              <div className="col-xl-12">
                <div className="common_heading center_heading mb_25">
                  <h5>Our Team</h5>
                  <h2>Meet Our Expert Team</h2>
                </div>
              </div>
            </div>
            <div className="row">
              <OurTeam data={teamData} />
            </div>
          </div>
        </section>
      </RevealOnScroll>
    )}

    <RevealOnScroll><Testimonials /></RevealOnScroll>

    <RevealOnScroll><FAQ /></RevealOnScroll>

    <RevealOnScroll><EmergencyHelpline /></RevealOnScroll>

  </>
)

}

export default Home
