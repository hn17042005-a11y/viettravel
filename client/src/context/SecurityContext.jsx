import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import axiosClient from '../api/axiosClient';
import { ENDPOINTS } from '../api/endpoints';
import { SECURITY_MODES, SECURITY_MODE_EVENT } from '../constants/security.constant';

const SecurityContext = createContext();

// The security mode is a server-wide setting. This context only mirrors it:
// it is loaded on start, kept in sync from every API response, and changed by the admin.
export const SecurityProvider = ({ children }) => {
  const [securityMode, setSecurityMode] = useState(SECURITY_MODES.VULNERABLE);
  const [modeLoaded, setModeLoaded] = useState(false);

  const refreshSecurityMode = useCallback(async () => {
    try {
      const res = await axiosClient.get(ENDPOINTS.SYSTEM.SECURITY_MODE);
      if (res.success && res.data?.mode) setSecurityMode(res.data.mode);
    } catch (err) {
      console.error(err);
    } finally {
      setModeLoaded(true);
    }
  }, []);

  useEffect(() => {
    refreshSecurityMode();

    const onModeHeader = (e) => setSecurityMode(e.detail);
    const onFocus = () => refreshSecurityMode();
    window.addEventListener(SECURITY_MODE_EVENT, onModeHeader);
    window.addEventListener('focus', onFocus);
    return () => {
      window.removeEventListener(SECURITY_MODE_EVENT, onModeHeader);
      window.removeEventListener('focus', onFocus);
    };
  }, [refreshSecurityMode]);

  // Admin only (the server rejects anyone else)
  const changeSecurityMode = async (mode) => {
    const res = await axiosClient.put(ENDPOINTS.ADMIN.SECURITY_MODE, { mode });
    if (res.success && res.data?.mode) setSecurityMode(res.data.mode);
    return res;
  };

  return (
    <SecurityContext.Provider
      value={{
        securityMode,
        isSecureMode: securityMode === SECURITY_MODES.SECURE,
        modeLoaded,
        refreshSecurityMode,
        changeSecurityMode,
      }}
    >
      {children}
    </SecurityContext.Provider>
  );
};

export const useSecurity = () => useContext(SecurityContext);
