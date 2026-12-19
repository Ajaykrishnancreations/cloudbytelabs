import { Suspense, lazy } from "react";
import HomeIntro from "../components/HomeIntro";

const HomeSections = lazy(() => import("./HomeSections"));

export default function Home() {
  return (
    <>
      <HomeIntro />
      <Suspense fallback={<div className="home-sections-placeholder" />}>
        <HomeSections />
      </Suspense>
    </>
  );
}
