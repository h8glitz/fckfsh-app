import React from "react";
import { useTranslation } from "../../utils/i18n";
import { translateShowDescription } from "../../utils/showUtils";

const StagesShow = () => {
  const { t } = useTranslation();
  
  const stages = [
    {
      title: "Этап 1: Ткань вдохновения",
      status: "Завершен",
      completed: true,
    },
    {
      title: "Этап 2: Игла и нить",
      status: "До начала этапа осталось 0:58",
      action: true,
    },
    {
      title: "Этап 3: Пробный показ",
      status: "Доступ будет открыт по завершению предыдущего этапа.",
    },
    {
      title: "Этап 4: Свет софитов",
      status: "Доступ будет открыт по завершению предыдущего этапа.",
    },
    {
      title: "Этап 5: Триумф стиля",
      status: "Доступ будет открыт по завершению предыдущего этапа.",
    },
  ];

  return (
    <div className="bg-[#f5f5f5] min-h-screen w-full">
      <div className="relative bg-[#e2e2e2] w-full mx-auto rounded-b-3xl shadow-md pb-5 pt-0">
        {/* Header with background image and brand info */}
        <div className="relative" style={{height: '120px'}}>
          <img
            src="/shows/background/versace.webp"
            alt="Header"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="flex items-center justify-between px-6 pt-4 pb-2 bg-[#e2e2e2] rounded-b-3xl -mt-8 z-10 relative">
          <div>
            <h1 className="text-2xl font-bold text-black leading-tight">Versace</h1>
            <p className="text-base font-semibold text-[#494949] mt-1">{translateShowDescription("Весна-лето Милан 2025", t)}</p>
          </div>
          <img src="/shows/brand_icons/versace.svg" alt="logo" className="h-10 w-10" />
        </div>

        {/* Stages */}
        <div className="mt-2">
          {stages.map((stage, idx) => (
            <div
              key={idx}
              className={`w-[90%] mx-auto p-3 rounded-3xl my-3 flex flex-col items-start ${
                idx === 1 ? "bg-white" : "bg-[#cbcbcb]"
              }`}
            >
              <div className="ml-2 font-bold text-[#222] text-lg">{stage.title}</div>
              {stage.completed && (
                <div className="flex items-center ml-2 mt-1">
                  <p className="text-base font-light text-black mr-2">Завершен</p>
                  <img src="/shows/accept.svg" alt="completed" className="w-6 h-6" />
                </div>
              )}
              {stage.action && (
                <>
                  <p className="text-base text-[#494949] font-bold mt-1 ml-2">{stage.status}</p>
                  <button
                    type="button"
                    disabled
                    className="block bg-[#bdbdbd] text-white text-center font-bold text-base rounded-2xl w-fit mx-auto px-6 py-1 mt-2 opacity-70 cursor-not-allowed"
                  >
                    {t("play")}
                  </button>
                </>
              )}
              {!stage.completed && !stage.action && (
                <p className="text-base font-light text-black ml-2 mt-1">{stage.status}</p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default StagesShow; 