import axios from "axios";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? "http://localhost:5000/api",
});

export const getErrorMessage = (error: unknown): string => {
  if (axios.isAxiosError(error)) {
    if (error.response?.data?.message) {
      return error.response.data.message as string;
    }

    if (!error.response) {
      return "Cannot reach the server. Is the backend running?";
    }
  }

  return "Something went wrong. Please try again.";
};
