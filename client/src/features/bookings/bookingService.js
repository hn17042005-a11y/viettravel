import axiosClient from '../../api/axiosClient';
import { ENDPOINTS } from '../../api/endpoints';

export const bookingService = {
  createBooking: async (bookingData) => {
    return await axiosClient.post(ENDPOINTS.BOOKINGS.BASE, bookingData);
  },

  getMyBookings: async () => {
    return await axiosClient.get(ENDPOINTS.BOOKINGS.MY_BOOKINGS);
  },

  getBookingById: async (id) => {
    return await axiosClient.get(ENDPOINTS.BOOKINGS.DETAIL(id));
  },

  getPaymentInfo: async (id) => {
    return await axiosClient.get(ENDPOINTS.BOOKINGS.PAYMENT_INFO(id));
  },

  cancelBooking: async (id) => {
    return await axiosClient.post(ENDPOINTS.BOOKINGS.CANCEL(id), {});
  },
};
