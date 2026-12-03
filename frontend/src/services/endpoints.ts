const defaultOrigin = import.meta.env.PROD ? window.location.origin : 'http://localhost:3000';
const tunnelFrontend = import.meta.env.VITE_TUNNEL_FRONTEND_URL;
const onTunnel = tunnelFrontend && window.location.origin === new URL(tunnelFrontend).origin;
const tunnelBackend = onTunnel ? import.meta.env.VITE_TUNNEL_BACKEND_URL : undefined;

export const apiOrigin = tunnelBackend || import.meta.env.VITE_API_URL || defaultOrigin;
export const socketOrigin = tunnelBackend || import.meta.env.VITE_SOCKET_URL || defaultOrigin;
