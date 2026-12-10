
import MainPage from "./(appcomponents)/MainPage/page";

export default function Home() {
  return (
    <div className="relative w-full min-h-screen overflow-x-clip bg-background">
      <div className="relative z-10 w-full">
        <MainPage />
      </div>
    </div>
  );
}
