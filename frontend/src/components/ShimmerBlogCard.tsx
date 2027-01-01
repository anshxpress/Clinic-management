import { useEffect, useState } from "react";

export default function ShimmerBlogCard() {
  const [item, setItem] = useState<number>(0);

  useEffect(()=>{
    const num = getRandmoNum();
    setItem(num);  
  }, []);

  function getRandmoNum() {
    return Math.floor(Math.random() * (20 - 5 + 1)) + 5; 
  }

  function ShimmerCard(){
      return (
        <div className="col-xl-4 col-md-6 col-lg-4 mb-4">
          <div className="w-full h-[220px] bg-gray-300 animate-pulse rounded-lg"></div>

          <div className="mt-4 space-y-3">
            <div className="w-2/3 h-4 bg-gray-300 animate-pulse rounded"></div>
            <div className="w-1/3 h-4 bg-gray-300 animate-pulse rounded"></div>

            <div className="w-full h-3 bg-gray-200 animate-pulse rounded"></div>
            <div className="w-4/5 h-3 bg-gray-200 animate-pulse rounded"></div>

            <div className="w-1/4 h-3 bg-gray-300 animate-pulse rounded"></div>
          </div>
        </div>
      );
    }

  return(
    <div className="row">
      {Array.from({length: item}).map((_,index)=><ShimmerCard key={index}/>)}
    </div>
  )
}
