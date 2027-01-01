import React from "react";

interface BreadcrumbProps {
  title: string;
  items: { label: string; link?: string }[];
}

const Breadcrumb: React.FC<BreadcrumbProps> = ({ title, items }) => {
  return (
    <section className="breadcrumb bg-light ">
      <div className="container">
        <div className="row">
          <div className="col-12">
            <div className="breadcrumb_text text-center">
              <h1 className="text-capitalize mb-3">{title}</h1>
              <ul className="list-unstyled d-inline-flex gap-2 m-0">
                {items.map((item, index) => (
                  <li key={index} className="text-capitalize">
                    {item.link ? (
                      <a
                        href={item.link}
                        className="text-decoration-none text-primary"
                      >
                        {item.label}
                      </a>
                    ) : (
                      <span className="text-dark fw-semibold">
                        {item.label}
                      </span>
                    )}
                    {index < items.length - 1 && (
                      <span className="mx-2">/</span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Breadcrumb;
