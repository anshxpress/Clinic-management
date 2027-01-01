import React from 'react'
import Breadcrumb from '../../components/Breadcrumb';
import OurServices from '../../components/OurServices';

const OurServicesPage:React.FC = () => {
  return (
    <>
      <Breadcrumb
        title="Our Services"
        items={[{ label: "Home", link: "/" }, { label: "Our Services" }]}
      />
      <OurServices/>
    </>
  );
}

export default OurServicesPage