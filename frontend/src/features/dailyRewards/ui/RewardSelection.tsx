import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import dailyRewardsAPI, { DailyReward } from '../../../shared/api/dailyRewards';
import { tokens } from '../../../shared/config/design-tokens';

const Container = styled.div`
  padding: ${tokens.spacing.large};
  background: ${tokens.colors.background.primary};
  border-radius: ${tokens.borderRadius.large};
  margin: ${tokens.spacing.medium} 0;
`;

const Title = styled.h2`
  color: ${tokens.colors.text.primary};
  text-align: center;
  margin-bottom: ${tokens.spacing.large};
  font-size: ${tokens.fontSize.xlarge};
`;

const Description = styled.p`
  color: ${tokens.colors.text.secondary};
  text-align: center;
  margin-bottom: ${tokens.spacing.xlarge};
  font-size: ${tokens.fontSize.medium};
`;

const RewardsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: ${tokens.spacing.medium};
  margin-bottom: ${tokens.spacing.large};

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const RewardCard = styled(motion.div)<{ $selected?: boolean }>`
  background: ${(props) =>
    props.$selected ? tokens.colors.background.accent : tokens.colors.background.secondary};
  border: 2px solid ${(props) => (props.$selected ? tokens.colors.primary.main : 'transparent')};
  border-radius: ${tokens.borderRadius.medium};
  padding: ${tokens.spacing.large};
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;

  &:hover {
    transform: translateY(-4px);
    box-shadow: ${tokens.shadows.large};
    border-color: ${tokens.colors.primary.main};
  }

  ${(props) =>
    props.$selected &&
    `
    &::after {
      content: '✓';
      position: absolute;
      top: ${tokens.spacing.small};
      right: ${tokens.spacing.small};
      background: ${tokens.colors.primary.main};
      color: white;
      width: 24px;
      height: 24px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: bold;
    }
  `}
`;

const RewardHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: ${tokens.spacing.medium};
`;

const RewardName = styled.h3`
  color: ${tokens.colors.text.primary};
  font-size: ${tokens.fontSize.large};
  margin: 0;
`;

const DaysRequired = styled.div`
  background: ${tokens.colors.primary.main};
  color: white;
  padding: ${tokens.spacing.xsmall} ${tokens.spacing.small};
  border-radius: ${tokens.borderRadius.full};
  font-size: ${tokens.fontSize.small};
  font-weight: bold;
`;

const RewardDescription = styled.p`
  color: ${tokens.colors.text.secondary};
  font-size: ${tokens.fontSize.medium};
  margin-bottom: ${tokens.spacing.medium};
`;

const RewardAmount = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${tokens.spacing.small};
  padding-top: ${tokens.spacing.medium};
  border-top: 1px solid ${tokens.colors.border.primary};
`;

const CurrencyRow = styled.div`
  display: flex;
  align-items: center;
  gap: ${tokens.spacing.small};
`;

const CurrencyIcon = styled.img`
  width: 24px;
  height: 24px;
`;

const CurrencyAmount = styled.span`
  color: ${tokens.colors.text.primary};
  font-size: ${tokens.fontSize.large};
  font-weight: bold;
`;

const CurrencyLabel = styled.span`
  color: ${tokens.colors.text.secondary};
  font-size: ${tokens.fontSize.small};
  margin-left: auto;
`;

const ConfirmButton = styled(motion.button)`
  width: 100%;
  padding: ${tokens.spacing.medium};
  background: ${tokens.colors.primary.main};
  color: white;
  border: none;
  border-radius: ${tokens.borderRadius.medium};
  font-size: ${tokens.fontSize.medium};
  font-weight: bold;
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover:not(:disabled) {
    background: ${tokens.colors.primary.dark};
    transform: translateY(-2px);
    box-shadow: ${tokens.shadows.medium};
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const LoadingSpinner = styled(motion.div)`
  width: 40px;
  height: 40px;
  border: 4px solid ${tokens.colors.border.primary};
  border-top-color: ${tokens.colors.primary.main};
  border-radius: 50%;
  margin: ${tokens.spacing.xlarge} auto;
`;

interface RewardSelectionProps {
  onRewardSelected: (reward: DailyReward) => void;
  currentStreak?: number | null;
}

const RewardSelection: React.FC<RewardSelectionProps> = ({ onRewardSelected, currentStreak }) => {
  const [rewards, setRewards] = useState<DailyReward[]>([]);
  const [selectedRewardId, setSelectedRewardId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadRewards();
  }, []);

  const loadRewards = async () => {
    try {
      setLoading(true);
      const response = await dailyRewardsAPI.getAvailableRewards();
      if (response.success) {
        setRewards(response.rewards);
      }
    } catch (error) {
      console.error('Failed to load rewards:', error);
      setError('Не удалось загрузить награды');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectReward = async () => {
    if (!selectedRewardId) return;

    try {
      setSubmitting(true);
      const response = await dailyRewardsAPI.selectReward(selectedRewardId);
      if (response.success) {
        const selectedReward = rewards.find((r) => r.id === selectedRewardId);
        if (selectedReward) {
          onRewardSelected(selectedReward);
        }
      }
    } catch (error) {
      console.error('Failed to select reward:', error);
      setError('Не удалось выбрать награду');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <Container>
        <LoadingSpinner
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
        />
      </Container>
    );
  }

  if (error) {
    return (
      <Container>
        <Description style={{ color: tokens.colors.error.main }}>{error}</Description>
      </Container>
    );
  }

  return (
    <Container>
      <Title>Выберите вашу цель</Title>
      <Description>
        Выберите награду, к которой вы будете стремиться. Заходите каждый день, чтобы увеличивать свой стрик!
      </Description>

      <RewardsGrid>
        {rewards.map((reward) => (
          <RewardCard
            key={reward.id}
            $selected={selectedRewardId === reward.id}
            onClick={() => setSelectedRewardId(reward.id)}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <RewardHeader>
              <RewardName>{reward.name}</RewardName>
              <DaysRequired>{reward.days_required} дней</DaysRequired>
            </RewardHeader>

            <RewardDescription>{reward.description}</RewardDescription>

            <RewardAmount>
              {reward.glams_reward > 0 && (
                <CurrencyRow>
                  <CurrencyIcon src="/icons/glam.svg" alt="Глэмы" />
                  <CurrencyAmount>{reward.glams_reward}</CurrencyAmount>
                  <CurrencyLabel>глэмов</CurrencyLabel>
                </CurrencyRow>
              )}
              {reward.sapphires_reward > 0 && (
                <CurrencyRow>
                  <CurrencyIcon src="/icons/sapphire.svg" alt="Сапфиры" />
                  <CurrencyAmount>{reward.sapphires_reward}</CurrencyAmount>
                  <CurrencyLabel>сапфиров</CurrencyLabel>
                </CurrencyRow>
              )}
            </RewardAmount>
          </RewardCard>
        ))}
      </RewardsGrid>

      <ConfirmButton
        disabled={!selectedRewardId || submitting}
        onClick={handleSelectReward}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
      >
        {submitting ? 'Выбираем...' : 'Начать путь к награде'}
      </ConfirmButton>
    </Container>
  );
};

export default RewardSelection;