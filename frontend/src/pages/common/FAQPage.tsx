import React from 'react'
import Breadcrumb from '../../components/Breadcrumb';
import FAQ from '../../components/FAQ';

const FAQPage:React.FC = () => {
  return (
    <>
      <Breadcrumb
        title="FAQ"
        items={[{ label: "Home", link: "/" }, { label: "FAQ" }]}
      />
      <FAQ/>
    </>
  );
}

export default FAQPage