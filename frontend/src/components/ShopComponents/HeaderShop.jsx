import React from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "../../utils/i18n";

const Header = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();

  return (
<header className="sticky top-0 z-50 flex bg-[#525252] items-center justify-between w-full py-4 px-4 backdrop-blur-md backdrop-saturate-150">
  <div
    onClick={() => navigate(-1)}
    className="cursor-pointer w-10 h-10 flex items-center justify-center p-2"
  >
  </div>
  <h1 className="text-[28px] font-gill-bold text-white flex-grow text-center pt-[50px]">
    {t("main.shop.title")}
  </h1>
  <div className="w-10"></div>
</header>

  );
};

export default Header;
