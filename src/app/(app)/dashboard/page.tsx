import ContinueReading from "./_components/ContinueReading";
import PanchangamInfo from "./_components/PanchangamInfo";
import DevotionalQuickAccess from "./_components/DevotionalQuickAccess";

const Page = () => {
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-4">
      <ContinueReading />
      <DevotionalQuickAccess className="flex-1" />
      <PanchangamInfo />
    </div>
  );
};

export default Page;
