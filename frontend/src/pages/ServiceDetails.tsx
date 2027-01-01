import { useLocation } from "react-router-dom";
import HeartSurgeryServiceDetails from "./HeartSurgeryServiceDetails";
import OnlineMonitoringServiceDetails from "./OnlineMonitoringServiceDetails";
import DiagonoseAndResearchServiceDetails from "./DiagonoseAndResearchServiceDetails";
import HeartSurgeryExpertServiceDetails from "./HeartSurgeryExpertServiceDetails";

export default function ServiceDetails() {
  const location = useLocation();
  const pageNo = typeof location.state?.pageNo === "number" ? location.state.pageNo : 1;

  function RenderPage() {
    switch (pageNo) {
      case 1:
        return <HeartSurgeryServiceDetails />;
      case 2:
        return <OnlineMonitoringServiceDetails />;
      case 3:
        return <DiagonoseAndResearchServiceDetails />;
      case 4:
        return <HeartSurgeryExpertServiceDetails />;
      default:
        return <HeartSurgeryServiceDetails />;
    }
  }

  return <RenderPage />;
}