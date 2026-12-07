
import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from "react";

type AuthUser = {
  token: string;
  email: string;
  userId: string;
  role: string;
};

type AuthContextType = {
  user: AuthUser | null;
  isAuthenticated: boolean;
  login: (user: AuthUser) => void;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function getStoredUser(): AuthUser | null {
  const token = localStorage.getItem("accessToken");

  if (!token) return null;

  return {
    token,
    email: localStorage.getItem("userEmail") ?? "",
    userId: localStorage.getItem("userId") ?? "",
    role: localStorage.getItem("userRole") ?? "",
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(getStoredUser);

  function login(authUser: AuthUser) {
    localStorage.setItem("accessToken", authUser.token);
    localStorage.setItem("userEmail", authUser.email);
    localStorage.setItem("userId", authUser.userId);
    localStorage.setItem("userRole", authUser.role);

    setUser(authUser);
  }

  function logout() {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("userEmail");
    localStorage.removeItem("userId");
    localStorage.removeItem("userRole");

    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: user !== null,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
