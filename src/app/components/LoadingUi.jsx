"use client";
import dynamic from "next/dynamic";
const Lottie = dynamic(() => import("lottie-react"), { ssr: false });
import loadingUi from "../../../public/lodingUi.json";

const LoadingAnimaition = () => {
  const style = {
    width: "300px",
  };
  return (
    <div>
      <Lottie style={style} animationData={loadingUi} loop={true} />
    </div>
  );
};

export default LoadingAnimaition;
