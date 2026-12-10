import axiosClient from '../../api/axiosClient';
import { ENDPOINTS } from '../../api/endpoints';

export const transportService = {
  getTransports: async (params = {}) => {
    return await axiosClient.get(ENDPOINTS.TRANSPORTS.BASE, { params });
  },

  getTransportById: async (id) => {
    return await axiosClient.get(ENDPOINTS.TRANSPORTS.DETAIL(id));
  },

  bookTransport: async (bookingData) => {
    return await axiosClient.post(ENDPOINTS.TRANSPORTS.BOOK, bookingData);
  },

  getMyBookings: async () => {
    return await axiosClient.get(ENDPOINTS.TRANSPORTS.MY_BOOKINGS);
  },
};
