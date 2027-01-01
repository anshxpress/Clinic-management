import React, { useEffect, useState } from 'react'
import axiosInstance from '../utils/axiosInstace';

interface TeamMember {
  id: number;
  name: string;
  designation: string;
  department: string;
  description: string;
  image: string;
  twitter?: string;
  linkedin?: string;
}

interface OurTeamProps {
  data?: TeamMember[];
}

const OurTeam: React.FC<OurTeamProps> = ({ data }) => {
  const apiUrl = import.meta.env.VITE_API_BASE_URL;
  const [team, setTeam] = useState<TeamMember[]>(data || []);
  const [visibleCount, setVisibleCount] = useState(4);

  const fetchOurTeam = async () => {
    try {
      const res = await axiosInstance.get(`ourteam/allourteam`);
      setTeam(res.data);
    } catch (err) {
      console.error(err);
    }
  }

  useEffect(() => {
    if (!data) fetchOurTeam();
  }, [data]);

  return (
  <>
          <div className="container mx-auto px-4">
<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
  {team.slice(0, visibleCount).map((item: TeamMember) => (
    <div
      key={item.id}
      className="wow fadeInUp"
      data-wow-duration="1s"
      style={{
        visibility: "visible",
        animationDuration: "1s",
        animationName: "fadeInUp",
      }}
    >
      <div className="single_team">
        <div className="team_img">
          <img
            src={`${apiUrl}${item.image}`}
            alt={item.name}
            className="img-fluid w-full"
          />

          <div className="team_overlay">
            <ul className="team_icon">
              {item.twitter && (
                <li>
                  <a href={item.twitter} target="_blank">
                    <i className="fab fa-twitter" />
                  </a>
                </li>
              )}
              {item.linkedin && (
                <li>
                  <a href={item.linkedin} target="_blank">
                    <i className="fab fa-linkedin-in" />
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="team_designation">
          <h6>{item.name}</h6>
          <p>{item.designation}</p>
          <p>{item.department}</p>
          <span>{item.description}</span>
          <a href="doctor_details.html">
            <i className="fas fa-plus" />
          </a>
        </div>
      </div>
    </div>
  ))}
</div>
</div>
          {visibleCount < team.length && (
            <div className="col-12 text-center mt_40">
              <button className="common_btn" onClick={() => setVisibleCount(team.length)}>
                View More
              </button>
            </div>
          )}
          </>
  );
}

export default OurTeam;
