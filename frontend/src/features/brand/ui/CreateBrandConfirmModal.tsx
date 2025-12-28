import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import styled from 'styled-components';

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
  overflow: hidden;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
  position: relative;
  padding: 24px 20px;
  text-align: center;
  color: #000;
  display: flex;
  flex-direction: column;
  align-items: center;

  .dark & {
    background: #1a1a1a;
    color: #fff;
  }
`;

const Title = styled.h2`
  color: #000;
  font-size: 22px;
  margin: 0 0 8px;
  font-family: 'gill-bold', sans-serif;

  .dark & {
    color: #fff;
  }
`;

const BrandName = styled.span`
  font-family: 'gill-bold', sans-serif;
  color: #000;

  .dark & {
    color: #fff;
  }
`;

const Description = styled.p`
  color: #666;
  font-family: 'Gill Sans', 'Gill Sans MT', sans-serif;
  font-size: 14px;
  line-height: 1.4;
  margin: 0 0 20px;

  .dark & {
    color: #999;
  }
`;

const CostBadge = styled(motion.div)`
  background: #f5f5f5;
  padding: 12px 24px;
  border-radius: 9999px;
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 20px;
  font-family: 'gill-bold', sans-serif;
  font-size: 18px;
  color: #000;

  .dark & {
    background: #2a2a2a;
    color: #fff;
  }
`;

const ButtonsContainer = styled.div`
  display: flex;
  gap: 12px;
  width: 100%;
`;

const CancelButton = styled(motion.button)`
  flex: 1;
  padding: 14px 16px;
  background: #f0f0f0;
  color: #000;
  border: none;
  border-radius: 16px;
  font-family: 'gill-bold', sans-serif;
  font-size: 15px;
  cursor: pointer;
  transition: all 0.2s;

  &:hover:not(:disabled) {
    background: #e5e5e5;
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .dark & {
    background: #333;
    color: #fff;

    &:hover:not(:disabled) {
      background: #444;
    }
  }
`;

const ConfirmButton = styled(motion.button)`
  flex: 1;
  padding: 14px 16px;
  background: #686868;
  color: white;
  border: none;
  border-radius: 16px;
  font-family: 'gill-bold', sans-serif;
  font-size: 15px;
  cursor: pointer;
  transition: all 0.2s;

  &:hover:not(:disabled) {
    opacity: 0.9;
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const Note = styled.p`
  font-family: 'Gill Sans', 'Gill Sans MT', sans-serif;
  font-size: 11px;
  color: #999;
  margin: 16px 0 0;
  line-height: 1.4;

  .dark & {
    color: #666;
  }
`;

interface CreateBrandConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  brandName: string;
  isLoading?: boolean;
}

export const CreateBrandConfirmModal: React.FC<CreateBrandConfirmModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  brandName,
  isLoading = false,
}) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <ModalOverlay
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={!isLoading ? onClose : undefined}
        >
          <ModalContent
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Title */}
            <Title>Создать бренд?</Title>

            {/* Description */}
            <Description>
              Вы собираетесь создать бренд <BrandName>"{brandName}"</BrandName>
            </Description>

            {/* Cost badge */}
            <CostBadge
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2 }}
            >
              <span>40</span>
              <img
                src="/icons/sapphire.svg"
                alt="Sapphire"
                style={{ width: 20, height: 20 }}
              />
            </CostBadge>

            {/* Buttons */}
            <ButtonsContainer>
              <CancelButton
                onClick={onClose}
                disabled={isLoading}
                whileTap={{ scale: 0.98 }}
              >
                Отмена
              </CancelButton>
              <ConfirmButton
                onClick={onConfirm}
                disabled={isLoading}
                whileTap={{ scale: 0.98 }}
              >
                {isLoading ? 'Создание...' : 'Создать'}
              </ConfirmButton>
            </ButtonsContainer>

            {/* Note */}
            <Note>
              С вашего баланса будет списано 40 сапфиров
            </Note>
          </ModalContent>
        </ModalOverlay>
      )}
    </AnimatePresence>
  );
};
