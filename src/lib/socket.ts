import { io, type Socket } from "socket.io-client";
import { useAuthStore } from "@/stores/auth-store";

let socket: Socket | null = null;

/** Socket origin: NEXT_PUBLIC_SOCKET_URL, otherwise the origin of the API base URL. */
export function socketUrl(): string {
  if (process.env.NEXT_PUBLIC_SOCKET_URL) return process.env.NEXT_PUBLIC_SOCKET_URL;
  const base = process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000/v1";
  try {
    return new URL(base).origin;
  } catch {
    return "http://localhost:3000";
  }
}

/** Single shared connection. Authenticates with the same token the API client uses. */
export function connectSocket(): Socket {
  if (!socket) {
    socket = io(socketUrl(), {
      autoConnect: false,
      withCredentials: true,
      reconnection: true,
      auth: (cb) => cb({ token: useAuthStore.getState().token }),
    });
  }
  if (!socket.connected) socket.connect();
  return socket;
}

export function disconnectSocket() {
  if (!socket) return;
  socket.removeAllListeners();
  socket.disconnect();
  socket = null;
}
