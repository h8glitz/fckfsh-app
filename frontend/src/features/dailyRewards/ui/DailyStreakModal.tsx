import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import styled from 'styled-components';
import { Loader } from 'lucide-react';
import dailyRewardsAPI, { UserStreak, DailyReward } from '../../../shared/api/dailyRewards';
import { tokens } from '../../../shared/config/design-tokens';

const ModalOverlay = styled(motion.div)`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(5px);
  z-index: 10000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
`;

const ModalContent = styled(motion.div)`
  background: white;
  border-radius: 32px;
  max-width: 360px;
  width: 92%;
  min-height: 150px;
  overflow: hidden;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
  position: relative;
  padding: 24px 20px;
  text-align: center;
  color: #000;
  display: flex;
  flex-direction: column;
  justify-content: center;
`;



const Title = styled.h2`
  color: #000;
  font-size: 22px;
  margin: 0 0 10px;
  font-family: 'gill-bold', sans-serif;
`;

const Description = styled.p`
  color: #666;
  font-family: 'Gill Sans', 'Gill Sans MT', sans-serif;
  font-size: 13px;
  line-height: 1.4;
  margin: 0 0 16px;
`;

// Reward Selection Styles
const RewardList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 16px;
`;

const RewardOption = styled(motion.button)<{ isSelected?: boolean }>`
  width: 100%;
  padding: 12px 16px;
  background: ${props => props.isSelected ? '#f0f0f0' : '#f5f5f5'};
  border: 2px solid ${props => props.isSelected ? '#000' : 'transparent'};
  border-radius: 9999px;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: space-between;
  text-align: left;
  font-family: 'Gill Sans', 'Gill Sans MT', sans-serif;

  &:hover {
    transform: scale(1.02);
    background: #ebebeb;
  }
`;

const RewardInfo = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const RewardDays = styled.span`
  font-family: 'Gill Sans', 'Gill Sans MT', sans-serif;
  font-size: 14px;
  font-weight: 700;
  color: #000;
  text-transform: uppercase;
`;

const RewardLabel = styled.span`
  font-family: 'Gill Sans', 'Gill Sans MT', sans-serif;
  font-size: 11px;
  color: #888;
  font-weight: 500;
`;

const RewardValueBadge = styled.div`
  background: white;
  padding: 5px 10px;
  border-radius: 9999px;
  display: flex;
  align-items: center;
  gap: 4px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.05);
  font-family: 'Gill Sans', 'Gill Sans MT', sans-serif;
  font-weight: 700;
  color: #000;
  font-size: 13px;
`;

const ConfirmButton = styled(motion.button)`
  width: 48%;
  margin: 0 auto;
  padding: 12px 16px;
  background: ${props => props.disabled ? '#ccc' : '#686868'};
  color: white;
  border: none;
  border-radius: 20px;
  font-family: 'Gill Sans', 'Gill Sans MT', sans-serif;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;

  &:not(:disabled) {
    background: #686868;
  }

  &:hover:not(:disabled) {
    opacity: 0.9;
  }
`;

const BoldText = styled.span`
  font-family: 'gill-bold', sans-serif;
`;

// Streak Display Styles - Flame icon with number inside
const StreakFlameContainer = styled(motion.div)`
  position: relative;
  width: 84px;
  height: 113px;
  margin: 0 auto 16px;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const StreakFlameNumber = styled.div`
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -35%);
  font-family: 'Gill Sans', 'Gill Sans MT', sans-serif;
  font-size: 36px;
  font-weight: 700;
  color: #000000;
  line-height: 1;
  z-index: 1;
`;

const StreakSeriesText = styled.div`
  font-family: 'Gill Sans', 'Gill Sans MT', sans-serif;
  font-size: 16px;
  font-weight: 700;
  color: #000000;
  text-align: center;
  margin-bottom: 10px;
`;

const StreakEncouragementText = styled.div`
  font-family: 'Gill Sans', 'Gill Sans MT', sans-serif;
  font-size: 14px;
  font-weight: 400;
  color: #000000;
  text-align: center;
  margin-bottom: 24px;
`;

const StreakConfirmButton = styled(motion.button)`
  width: 100%;
  padding: 16px;
  background: #686868;
  color: white;
  border: none;
  border-radius: 20px;
  font-family: 'Gill Sans', 'Gill Sans MT', sans-serif;
  font-size: 16px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    opacity: 0.9;
  }
`;

const LoadingWrapper = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px;
  color: #666;
  gap: 16px;
`;

const LoadingText = styled.div`
  font-size: 14px;
  font-weight: 500;
`;

const ErrorMessage = styled.div`
  color: #ff4d4d;
  padding: 20px;
  text-align: center;
  font-size: 14px;
`;

interface DailyStreakModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DailyStreakModal: React.FC<DailyStreakModalProps> = ({ isOpen, onClose }) => {
  const [userStreak, setUserStreak] = useState<UserStreak | null>(null);
  const [availableRewards, setAvailableRewards] = useState<DailyReward[]>([]);
  const [selectedRewardId, setSelectedRewardId] = useState<number | null>(null);
  const [isFirstTime, setIsFirstTime] = useState(false);
  const [loading, setLoading] = useState(true); // Start as true
  const [error, setError] = useState<string | null>(null);
  const [showCelebration, setShowCelebration] = useState(false);
  const [checkInLoading, setCheckInLoading] = useState(false);
  const [autoCheckInProgress, setAutoCheckInProgress] = useState(false);
  const [forgiveMessage, setForgiveMessage] = useState<string | null>(null);
  const [streakResetReason, setStreakResetReason] = useState<string | null>(null);
  const [animatingStreak, setAnimatingStreak] = useState<number | null>(null);
  const [previousStreak, setPreviousStreak] = useState<number>(0);

  useEffect(() => {
    if (isOpen) {
      loadData();
    }
  }, [isOpen]);

  // Auto-close after celebration
  useEffect(() => {
    if (showCelebration) {
      const timer = setTimeout(() => {
        setShowCelebration(false);
        onClose();
      }, 5000); // Show celebration for 5 seconds
      return () => clearTimeout(timer);
    }
  }, [showCelebration]);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const streakResponse = await dailyRewardsAPI.getUserStreak();
      console.log('🎯 Streak Response:', streakResponse);
      if (streakResponse.success) {
        setUserStreak(streakResponse.streak);

          // Check if user needs to select a new reward
          if (!streakResponse.streak.selected_reward_id || streakResponse.streak.reward_claimed) {
            setIsFirstTime(true);
            
            // Determine the reason for reward selection
            if (streakResponse.streak.reward_claimed) {
              setStreakResetReason("Поздравляем с получением награды! Выберите новую цель:");
            } else if (streakResponse.missedDays > 2 || (streakResponse.missedDays > 1 && streakResponse.streak.forgive_used)) {
              setStreakResetReason("К сожалению, вы прервали серию входов. Начните заново с новой наградой:");
            } else if (!streakResponse.streak.selected_reward_id) {
              setStreakResetReason(null); // First time user
            }
            
            const rewardsResponse = await dailyRewardsAPI.getAvailableRewards();
            if (rewardsResponse.success) {
              setAvailableRewards(rewardsResponse.rewards);
            } else {
               setError("Не удалось загрузить список наград");
            }
          } else {
              setIsFirstTime(false);
              setLoading(false);
              
            // Check if user missed a day and can forgive
            if (streakResponse.missedDays > 0 && streakResponse.canForgive) {
              setForgiveMessage(streakResponse.message);
            }
            
            // Auto check-in if possible
            console.log('🔍 Can check in?', streakResponse.canCheckIn);
            if (streakResponse.canCheckIn) {
               console.log('✅ Starting auto check-in...');
               // Set up animation for check-in
               setPreviousStreak(streakResponse.streak.current_streak);
               setAnimatingStreak(streakResponse.streak.current_streak + 1);
               // Perform check-in immediately
               await performCheckIn();
            } else {
               console.log('❌ Cannot check in today');
            }
            
            // No auto-close - user must click "Подтвердить" button
          }
      } else {
        setError("Не удалось получить данные о прогрессе");
      }
    } catch (error) {
      console.error('Failed to load data:', error);
      setError("Ошибка соединения с сервером");
    } finally {
      setLoading(false);
    }
  };

  const performCheckIn = async () => {
    try {
      console.log('🔄 Performing check-in...');
      const response = await dailyRewardsAPI.checkIn();
      console.log('✅ Check-in response:', response);
      if (response.success) {
        // Store previous streak for animation
        if (userStreak) {
          setPreviousStreak(userStreak.current_streak);
          setAnimatingStreak(response.streak.current_streak);
        }
        
        setUserStreak(response.streak);
        
        // If reward earned, show celebration
        if (response.rewardEarned) {
          setShowCelebration(true);
          // Clear animation states during celebration
          setAnimatingStreak(null);
          setPreviousStreak(response.streak.current_streak);
        }
      }
    } catch (error) {
      console.error('Check-in failed:', error);
    }
  };

  const handleSelectReward = async () => {
    if (!selectedRewardId) return;

    try {
      setCheckInLoading(true);
      const response = await dailyRewardsAPI.selectReward(selectedRewardId);
      if (response.success) {
        // For first time, animate from 0 to 1
        setPreviousStreak(0);
        setAnimatingStreak(1);
        
        setUserStreak(response.streak);
        setIsFirstTime(false);
        // Immediately perform first check-in
        await performCheckIn();
        
        // Auto close after showing the first streak
        setTimeout(() => {
          onClose();
        }, 3500); // Slightly longer to see full animation
      }
    } catch (error) {
      console.error('Failed to select reward:', error);
    } finally {
      setCheckInLoading(false);
    }
  };

  const getDaysWord = (count: number) => {
    if (count === 1) return 'ДЕНЬ';
    if (count >= 2 && count <= 4) return 'ДНЯ';
    return 'ДНЕЙ';
  };

  const getRewardLabel = (days: number) => {
    if (days <= 3) return 'Базовая награда';
    if (days <= 7) return 'Улучшенная награда';
    return 'Эксклюзивная награда';
  };

  // Sort rewards by days required
  const sortedRewards = [...availableRewards].sort((a, b) => a.days_required - b.days_required);

  const renderContent = () => {
    if (loading) {
      return (
        <LoadingWrapper>
          <Loader size={32} className="animate-spin" />
          <LoadingText>Загрузка данных...</LoadingText>
        </LoadingWrapper>
      );
    }

    if (error) {
      return (
        <div className="flex flex-col items-center justify-center p-4">
          <ErrorMessage>{error}</ErrorMessage>
          <ConfirmButton onClick={loadData} style={{ marginTop: 16, width: 'auto', padding: '12px 24px' }}>
            Повторить
          </ConfirmButton>
        </div>
      );
    }

    if (isFirstTime) {
      return (
        <>
          <Title>Награда за вход</Title>
          <Description>
            {streakResetReason || <>Вы получаете <BoldText>возможность получить ценные награды!</BoldText> Выберите, за какой период посещений вы хотите получить свой главный приз:</>}
          </Description>

          <RewardList>
            {sortedRewards.map((reward) => (
              <RewardOption
                key={reward.id}
                isSelected={selectedRewardId === reward.id}
                onClick={() => setSelectedRewardId(reward.id)}
                whileTap={{ scale: 0.98 }}
              >
                <RewardInfo>
                  <RewardDays>{reward.days_required} {getDaysWord(reward.days_required)}</RewardDays>
                  <RewardLabel>{getRewardLabel(reward.days_required)}</RewardLabel>
                </RewardInfo>
                <RewardValueBadge>
                  {reward.days_required === 21 ? (
                    <>
                      {reward.glams_reward} <img src="/icons/glam.svg" alt="Glam" style={{ width: 16, height: 16 }} /> + {reward.sapphires_reward} <img src="/icons/sapphire.svg" alt="Sapphire" style={{ width: 16, height: 16 }} />
                    </>
                  ) : reward.sapphires_reward > 0 ? (
                    <>{reward.sapphires_reward} <img src="/icons/sapphire.svg" alt="Sapphire" style={{ width: 16, height: 16 }} /></>
                  ) : (
                    <>{reward.glams_reward} <img src="/icons/glam.svg" alt="Glam" style={{ width: 16, height: 16 }} /></>
                  )}
                </RewardValueBadge>
              </RewardOption>
            ))}
          </RewardList>

          <ConfirmButton
            disabled={!selectedRewardId || checkInLoading}
            onClick={handleSelectReward}
            whileTap={{ scale: 0.98 }}
          >
            {checkInLoading ? 'Обработка...' : 'Подтвердить'}
          </ConfirmButton>
        </>
      );
    }

    // Show celebration if reward was earned
    if (showCelebration && userStreak) {
      const rewardAmount = userStreak.DailyReward?.sapphires_reward || userStreak.DailyReward?.glams_reward || 0;
      const rewardIcon = userStreak.DailyReward?.sapphires_reward ? '💎' : '🔥';
      
      return (
        <motion.div 
          style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", duration: 0.6, delay: 0.2 }}
        >
          <motion.div 
            style={{ fontSize: '48px', marginBottom: '16px' }}
            animate={{ 
              rotate: [0, -10, 10, -10, 10, 0],
              scale: [1, 1.2, 1]
            }}
            transition={{ duration: 0.8, delay: 0.5 }}
          >
            {rewardIcon}
          </motion.div>
          <Title style={{ fontSize: '28px', marginBottom: '16px' }}>
            🎉 Поздравляем!
          </Title>
          <Description style={{ fontSize: '16px', marginBottom: '8px' }}>
            Вы достигли {userStreak.current_streak} {getDaysWord(userStreak.current_streak)} подряд и получаете:
          </Description>
          <motion.div 
            style={{ fontSize: '24px', fontWeight: 'bold', color: userStreak.DailyReward?.sapphires_reward ? '#4169E1' : '#FF9500' }}
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.8 }}
          >
            {rewardAmount} {userStreak.DailyReward?.sapphires_reward ? 'сапфиров' : 'глэмов'}!
          </motion.div>
        </motion.div>
      );
    }
    
    // Regular daily view - show current streak
    if (userStreak && !isFirstTime) {
      // Show 1 if streak is 0 (first day after selecting reward)
      const displayStreak = animatingStreak !== null ? animatingStreak : (userStreak.current_streak || 1);
      const showAnimation = animatingStreak !== null;

      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
          {/* Flame icon with streak number */}
          <StreakFlameContainer
            initial={showAnimation ? { scale: 0.8, opacity: 0 } : { scale: 1, opacity: 1 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
          >
            <img
              src="/icons/streak-flame.svg"
              alt="Streak flame"
              style={{ width: '100%', height: '100%' }}
            />
            <AnimatePresence mode="wait">
              <motion.div
                key={displayStreak}
                initial={showAnimation ? { y: 10, opacity: 0 } : { opacity: 1 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -10, opacity: 0 }}
                transition={{ duration: 0.3 }}
                style={{
                  position: 'absolute',
                  top: '50%',
                  left: '40%',
                  transform: 'translate(-50%, -50%)',
                  fontFamily: "'Gill Sans', 'Gill Sans MT', sans-serif",
                  fontSize: '36px',
                  fontWeight: 700,
                  color: '#000000',
                  lineHeight: 1,
                  zIndex: 1
                }}
              >
                {displayStreak}
              </motion.div>
            </AnimatePresence>
          </StreakFlameContainer>

          {/* Series text */}
          <StreakSeriesText>
            Ваша серия длится {displayStreak} {getDaysWord(displayStreak).toLowerCase()}
          </StreakSeriesText>

          {/* Encouragement text */}
          <StreakEncouragementText>
            {forgiveMessage || 'Продолжайте в том же духе!'}
          </StreakEncouragementText>

          {/* Confirm button */}
          <StreakConfirmButton
            onClick={onClose}
            whileTap={{ scale: 0.98 }}
          >
            Подтвердить
          </StreakConfirmButton>
        </div>
      );
    }

    // Default: empty state should not be shown
    return null;
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <ModalOverlay
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <ModalContent
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            onClick={(e) => e.stopPropagation()}
          >

            {renderContent()}
          </ModalContent>
        </ModalOverlay>
      )}
    </AnimatePresence>
  );
};
