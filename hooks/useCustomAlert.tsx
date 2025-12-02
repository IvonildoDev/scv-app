import CustomAlert from '@/components/CustomAlert';
import React, { useState } from 'react';

interface AlertConfig {
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  onConfirm?: () => void;
  confirmText?: string;
  cancelText?: string;
}

export const useCustomAlert = () => {
  const [alertConfig, setAlertConfig] = useState<AlertConfig | null>(null);

  const showAlert = (config: AlertConfig) => {
    setAlertConfig(config);
  };

  const hideAlert = () => {
    setAlertConfig(null);
  };

  const AlertComponent = alertConfig ? (
    <CustomAlert
      visible={true}
      type={alertConfig.type}
      title={alertConfig.title}
      message={alertConfig.message}
      onClose={hideAlert}
      onConfirm={alertConfig.onConfirm}
      confirmText={alertConfig.confirmText}
      cancelText={alertConfig.cancelText}
    />
  ) : null;

  return {
    showAlert,
    AlertComponent,
  };
};
