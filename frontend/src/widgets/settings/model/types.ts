export interface SettingsOption {
  id: string;
  label: string;
  value: any;
  type: 'toggle' | 'select' | 'range' | 'button';
  options?: { label: string; value: any }[];
  min?: number;
  max?: number;
  step?: number;
}

export interface SettingsSection {
  id: string;
  title: string;
  options: SettingsOption[];
}

export interface SettingsMenuProps {
  sections?: SettingsSection[];
  onSettingChange?: (sectionId: string, optionId: string, value: any) => void;
  onClose?: () => void;
  isOpen?: boolean;
}

export interface SettingsMenuState {
  activeSection: string | null;
  settings: Record<string, any>;
}