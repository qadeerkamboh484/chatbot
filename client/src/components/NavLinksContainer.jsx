import NavUserMenu from "./NavUserMenu";

const NavLinksContainer = ({
  user,
  onLogout,
  onProfile,
  onSettings,
}) => {
  return (
    <div className="w-full">
      {/* User menu */}
      <NavUserMenu
        user={user}
        onLogout={onLogout}
        onProfile={onProfile}
        onSettings={onSettings}
      />
    </div>
  );
};

export default NavLinksContainer;
