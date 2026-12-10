import axiosClient from '../../api/axiosClient';
import { ENDPOINTS } from '../../api/endpoints';

export const securityService = {
  getSecurityGuide: async () => {
    return await axiosClient.get(ENDPOINTS.ADMIN.SECURITY_GUIDE);
  },

  resetDatabase: async () => {
    return await axiosClient.post(ENDPOINTS.ADMIN.RESET_DB);
  },
};
