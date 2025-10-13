export interface BanScreenProps {
  reason?: string;
  banDate?: string;
  unbanDate?: string;
  supportEmail?: string;
  onContactSupport?: () => void;
}