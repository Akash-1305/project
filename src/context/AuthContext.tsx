import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import { apiService } from "../services/api";

interface AuthContextType {
  user: any;
  userType: "admin" | "member" | null;
  isAuthenticated: boolean;
  login: (
    email: string,
    password: string,
    userType: "admin" | "member"
  ) => Promise<boolean>;
  logout: () => void;
  // Refresh the full user object from the server and update context/localStorage
  refreshUser: () => Promise<void>;
  // Optimistically update the user's balance in context (amount can be positive or negative)
  updateUserBalance: (amountDelta: number) => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<any>(null);
  const [userType, setUserType] = useState<"admin" | "member" | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is logged in from localStorage
    const storedUser = localStorage.getItem("user");
    const storedUserType = localStorage.getItem("userType");

    if (storedUser && storedUserType) {
      setUser(JSON.parse(storedUser));
      setUserType(storedUserType as "admin" | "member");
    }

    setLoading(false);
  }, []);

  const login = async (
    email: string,
    password: string,
    userType: "admin" | "member"
  ): Promise<boolean> => {
    try {
      setLoading(true);
      const response = await apiService.login({ email, password, userType });

      if (response === "admin" || response === "user") {
        const userData: any = {
          email,
          userType: response === "admin" ? "admin" : "member",
        };

        // If it's a member, fetch their full data
        if (response === "user") {
          try {
            const memberData = await apiService.getMember(email);
            userData.user = memberData;
          } catch (error) {
            console.error("Error fetching member data:", error);
          }
        }

        setUser(userData);
        setUserType(response === "admin" ? "admin" : "member");

        localStorage.setItem("user", JSON.stringify(userData));
        localStorage.setItem(
          "userType",
          response === "admin" ? "admin" : "member"
        );

        console.log("Login successful:", userData); // ✅ Success message
        return true;
      } else {
        console.log("Login failed: Invalid credentials"); // ❌ Failure message
        return false;
      }
    } catch (error) {
      console.error("Login error:", error); // ❌ Error message
      return false;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    setUserType(null);
    localStorage.removeItem("user");
    localStorage.removeItem("userType");
  };

  // Re-fetch the user's full data from the API and update context/localStorage.
  const refreshUser = async () => {
    if (!user || !user.user || !user.user.email) return;
    try {
      const fresh = await apiService.getMember(user.user.email);
      const newUser = { ...user, user: fresh };
      setUser(newUser);
      localStorage.setItem("user", JSON.stringify(newUser));
    } catch (err) {
      console.error("refreshUser failed:", err);
    }
  };

  // Optimistically adjust the user's balance locally. Does not persist to server.
  const updateUserBalance = (amountDelta: number) => {
    setUser((prev: any) => {
      if (!prev || !prev.user) return prev;
      const updated = {
        ...prev,
        user: {
          ...prev.user,
          balance:
            (typeof prev.user.balance === "number" ? prev.user.balance : 0) +
            amountDelta,
        },
      };
      try {
        localStorage.setItem("user", JSON.stringify(updated));
      } catch (e) {
        // ignore localStorage errors
      }
      return updated;
    });
  };

  const value = {
    user,
    userType,
    isAuthenticated: !!user,
    login,
    logout,
    refreshUser,
    updateUserBalance,
    loading,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
