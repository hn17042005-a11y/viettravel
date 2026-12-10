import axiosClient from '../../api/axiosClient';
import { ENDPOINTS } from '../../api/endpoints';

export const adminService = {
  pingPartner: async (host) => {
    return await axiosClient.get(`${ENDPOINTS.SYSTEM.PING}?host=${encodeURIComponent(host)}`);
  },

  triggerCrash: async () => {
    return await axiosClient.get(ENDPOINTS.SYSTEM.CRASH);
  },
};
