import React, { useEffect, useRef, useState } from "react";

interface Props {
  children: React.ReactNode;
  className?: string;
}

const RevealOnScroll: React.FC<Props> = ({ children, className }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect(); 
        }
      },
      { threshold: 0.2 }
    );

    if (ref.current) observer.observe(ref.current);

    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`${className ? className : ""} ${
        isVisible ? "fadeInUp" : "opacity-0 translate-y-10"
      }`}
      style={{ transition: "all 0.8s ease" }}
    >
      {children}
    </div>
  );
};

export default RevealOnScroll;
