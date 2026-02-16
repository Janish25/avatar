import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export interface AvatarData {
  adUserId: string;
  avatar: string;
  avatarUrl: string;
  gender: string;
}

export interface ApiResponse<T> {
  data: T;
  error: boolean;
  message: string;
}

class AvatarApiService {
  /**
   * Create new avatar
   */
  async createAvatar(avatarData: AvatarData): Promise<ApiResponse<any>> {
    try {
      const response = await axios.post(`${API_URL}/avatar`, avatarData);
      return response.data;
    } catch (error: any) {
      console.error('Error creating avatar:', error);
      throw new Error(error.response?.data?.message || 'Failed to create avatar');
    }
  }

  /**
   * Update existing avatar
   */
  async updateAvatar(adUserId: string, avatarData: Partial<AvatarData>): Promise<ApiResponse<any>> {
    try {
      const response = await axios.put(`${API_URL}/avatar/${adUserId}`, avatarData);
      return response.data;
    } catch (error: any) {
      console.error('Error updating avatar:', error);
      throw new Error(error.response?.data?.message || 'Failed to update avatar');
    }
  }

  /**
   * Get avatar by user ID
   */
  async getAvatar(adUserId: string): Promise<ApiResponse<any>> {
    try {
      const response = await axios.get(`${API_URL}/avatar/${adUserId}`);
      return response.data;
    } catch (error: any) {
      console.error('Error fetching avatar:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch avatar');
    }
  }

  /**
   * Delete avatar
   */
  async deleteAvatar(adUserId: string): Promise<ApiResponse<any>> {
    try {
      const response = await axios.delete(`${API_URL}/avatar/${adUserId}`);
      return response.data;
    } catch (error: any) {
      console.error('Error deleting avatar:', error);
      throw new Error(error.response?.data?.message || 'Failed to delete avatar');
    }
  }
}

export const avatarApi = new AvatarApiService();
