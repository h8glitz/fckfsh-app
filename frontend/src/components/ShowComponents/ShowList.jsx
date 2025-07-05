import React, { useState, useEffect } from "react";
import { useNavigate } from 'react-router-dom';
import { showService } from '../../services/showService';
import { useTranslation } from "../../utils/i18n";
import { translateShowDescription } from "../../utils/showUtils";

const ShowList = () => {
  const navigate = useNavigate();
  const [shows, setShows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { t } = useTranslation();

  useEffect(() => {
    loadShows();
  }, []);

  const loadShows = async () => {
    try {
      setLoading(true);
      const data = await showService.getShows();
      setShows(data);
    } catch (err) {
      setError('Ошибка при загрузке показов');
      console.error('Ошибка загрузки показов:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleStartShow = async (showId) => {
    try {
      const result = await showService.startShow(showId);
      if (result.participation) {
        navigate(`/show-stage/${result.participation.id}`);
      }
    } catch (err) {
      alert(err.response?.data?.error || 'Ошибка при начале участия');
    }
  };

  const formatCooldown = (minutes) => {
    if (minutes < 60) {
      return `${minutes} ${t("show.minutes")}`;
    }
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return `${hours}${t("show.hoursShort")}${remainingMinutes}${t("show.minutesShort")}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#e2e2e2] flex items-center justify-center">
        <div className="text-xl">{t("show.loading")}</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#e2e2e2] flex items-center justify-center">
        <div className="text-xl text-red-500">{error}</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#e2e2e2] flex flex-col items-center pt-[20px]">
      <div className="w-full relative mb-4">
        <h1 className="text-[28px] font-gill-bold text-center pt-[50px]">{t("show.title")}</h1>
      </div>
      {shows.length === 0 ? (
        <div className="text-center text-gray-500 mt-8">{t("show.noShows")}</div>
      ) : (
        shows.map((show) => (
          <div key={show.id} className="w-[92%] max-w-[300px] mb-4">
            <img src={show.backgroundImage} alt={show.brand} className="w-full rounded-t-[30px] -mb-6" />
            <div className="bg-white rounded-b-[30px] overflow-hidden shadow-sm px-4 pt-8 pb-4">
              <div className="flex justify-between items-center text-lg font-bold text-black">
                <span className="leading-tight">{show.brand}</span>
                <img src={show.brandIcon} alt="logo" className="h-4" />
              </div>
              <p className="text-sm font-semibold text-[#494949] my-1">{translateShowDescription(show.description, t)}</p>
              <div className="flex flex-col items-center text-sm text-[#494949] space-y-2 my-2">
                <div className="flex items-center gap-2 w-[80%]">
                  <img src={show.isUnlocked ? "/shows/unlock.svg" : "/shows/lock.svg"} alt="icon" className="h-6" />
                  <span>
                    {show.isUnlocked
                      ? `${t("show.reward")}: ${show.rewardCoins} глэмов`
                      : `${t("show.requiredLevel")} ${show.requiredLevel}`
                    }
                  </span>
                </div>
                {show.isActive && show.currentParticipation && (
                  <div className="flex items-center gap-2 w-[80%]">
                    <img src="/shows/game_clock.svg" alt="active" className="h-6" />
                    <span>{t("show.activeParticipation")} (этап {show.currentParticipation.currentStage})</span>
                  </div>
                )}
                {!show.canParticipate && show.cooldownRemaining > 0 && (
                  <div className="flex items-center gap-2 w-[80%]">
                    <img src="/shows/clock.svg" alt="cooldown" className="h-6" />
                    <span>{t("show.cooldown")}: {formatCooldown(show.cooldownRemaining)}</span>
                  </div>
                )}
              </div>
              
              {show.isActive && show.currentParticipation ? (
                <button
                  onClick={() => navigate(`/show-stage/${show.currentParticipation.id}`)}
                  className="bg-[#28a745] text-white font-bold py-2 w-1/2 rounded-md mx-auto block text-sm"
                >
                  {t("show.continue")}
                </button>
              ) : show.canParticipate ? (
                <button
                  onClick={() => handleStartShow(show.id)}
                  className="bg-[#424242] text-white font-bold py-2 w-1/2 rounded-md mx-auto block text-sm"
                >
                  {t("show.participate")}
                </button>
              ) : (
                <button
                  disabled
                  className="bg-[#bdbdbd] text-white font-bold py-2 w-1/2 rounded-md mx-auto block text-sm opacity-70 cursor-not-allowed"
                >
                  {!show.isUnlocked ? t("show.locked") : t("show.unavailable")}
                </button>
              )}
            </div>
          </div>
        ))
      )}
    </div>
  );
};

export default ShowList; 