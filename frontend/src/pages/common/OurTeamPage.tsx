import OurTeam from "../../components/OurTeam";
const OurTeamPage:React.FC = () => {
    return (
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
      <OurTeam />
        </div>
      </div>
    </section>
    );
};

export default OurTeamPage;