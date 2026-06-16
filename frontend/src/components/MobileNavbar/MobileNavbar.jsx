import useMobileNavbar from "./useMobileNavbar";
import MobileTopNavbar from "./MobileTopNavbar";
import MobileBottomNavbar from "./MobileBottomNavbar";

const MobileNavbar = () => {
  const { showNav } = useMobileNavbar();

  return (
    <>
      <MobileTopNavbar showNav={showNav} />
      <MobileBottomNavbar showNav={showNav} />
    </>
  );
};

export default MobileNavbar;
