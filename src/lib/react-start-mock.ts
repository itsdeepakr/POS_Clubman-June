// Mock for @tanstack/react-start in mobile client / Capacitor environments
export const createServerFn = (optionsOrMethod: any) => {
  const builder: any = (payload: any) => {
    return Promise.resolve({ reply: "Local offline fallback", status: "fallback" });
  };
  builder.inputValidator = () => builder;
  builder.handler = (handlerFn: any) => {
    const wrapped: any = (args: any) => {
      // Direct call fallback on client
      return handlerFn({ data: args?.data || {} });
    };
    wrapped.url = "/api/mock";
    wrapped.serverFnMeta = {};
    return wrapped;
  };
  return builder;
};

export const createMiddleware = () => {
  const middleware: any = {
    server: () => middleware,
    client: () => middleware,
  };
  return middleware;
};

export const createStart = () => {
  return {};
};
