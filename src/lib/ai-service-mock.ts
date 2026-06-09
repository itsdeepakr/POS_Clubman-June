// Mock of ai-service for mobile and Capacitor client environments
export const askStatefulAgent = (payload: any) => {
  return Promise.resolve({
    reply: "Raktix local gateway offline. Falling back to local offline AI core.",
    status: "fallback",
  });
};
