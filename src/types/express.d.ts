// set by the auth middleware from the session
declare global {
  namespace Express {
    interface User {
      id: number;
      email: string;
      role: string;
    }

    interface Request {
      user?: User;
    }
  }
}

export {};
