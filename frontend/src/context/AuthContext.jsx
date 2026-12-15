import { useEffect, useState, useContext, createContext } from "react";
import { storage } from "@/services/storage";
import { api } from "@/services/api";

// Create global auth context
const AuthContext = createContext(null);

// Provider component wrapping the entire app
export const AuthProvider = ({ children }) => {

  // Store the current user in state if exists already
  const [currentUser, setCurrentUser] = useState(storage.getUser());
  const [isLoadingAuth, setIsLoadingAuth] = useState(false); // true when auth is in progress, false when done 
  const [users, setUsers] = useState([]); // for a list of all users 
  const [isAuthenticated, setIsAuthenticated] = useState(!!currentUser);

  // console.log("[Auth] Current User: ", currentUser)
  // console.log("[Auth] Auth Status: ", isAuthenticated ? "Authenticated" : "Not Authenticated")

  const saveSession = (data) => {
    // Use the new token if provided, otherwise stick with the one we have
    const token = data.token || storage.getToken();
    const user = data.user;

    storage.setToken(token);
    storage.setRole(user.role);
    storage.setUser(user);
    setCurrentUser(user);
  };

  const clearSession = () => {
    console.log("[Auth] Clearing session");
    storage.clearLocalStorage();
    setCurrentUser(null);
  };

  // handle login + store token in user
  const handleLogin = async (formData) => {
    setIsLoadingAuth(true)
    try {
      console.log("[Auth] Login start", formData);
      const res = await api.auth.login(formData);
      console.log("[Auth] Login Data Sent", res.data);
      saveSession(res.data);
      console.log("[Auth] Login success", res.data);
    } catch (err) {
      if (err.respone) {
        const { status } = err.response
        if (status === 400 || status === 401) {
          console.error("Invalid Credentials");
          alert("Invalid Credentials")
        }
      }
      console.error("Login failed:", err.message);
      throw new Error(err.response?.data?.message || "Login failed");
    } finally {
      setIsLoadingAuth(false)
    }
  };

  // handle signup + store token n user
  const handleSignup = async (formData) => {
    setIsLoadingAuth(true)
    try {
      console.log("[Auth] Signup start", formData);
      const res = await api.auth.signup(formData);
      saveSession(res.data);
      console.log("[Auth] Signup success", res.data);
    } catch (err) {
      console.error("Signup failed:", err.message);
      throw new Error(err.response?.data?.message || "Signup failed");
    } finally {
      setIsLoadingAuth(false)
    }
  };

  // Clear local storage and logout
  const handleLogout = async () => {
    try {
      console.log("[Auth] Logout start");
      await api.auth.logout();
      clearSession();
      console.log("[Auth] Logout success");
    } catch (error) {
      console.error("Logout failed:", error.message);
      throw new Error(error.response?.data?.message || "Logout failed");
    }
  };

  const handleUpdateRole = async (targetId, newRole) => {
  try {
    const res = await api.auth.updateRole(targetId, newRole);
    const updatedUser = res.data.user;

    console.log('Role update response:', updatedUser);

    // Forceful state update with String conversion (ID mismatch fix)
    setUsers(prev =>
      prev.map(u => {
        const match = String(u.id || u._id) === String(targetId || updatedUser?._id);
        return match ? { ...u, ...updatedUser, role: newRole } : u;
      })
    );

    // Current user state update
    if (currentUser && String(currentUser.id || currentUser._id) === String(targetId)) {
      setCurrentUser(prev => ({ ...prev, ...updatedUser, role: newRole }));
    }

    // Session save
    if (typeof saveSession === 'function') {
      saveSession({ user: updatedUser });
    }

    return res.data;
  } catch (err) {
    console.log('Error in updating role:', err.message);
    throw err;
  }
};

  const handleUpdateSkills = async (targetId, newSkills = []) => {
    try {
      const res = await api.auth.updateSkills(targetId, newSkills);
      const skilledUser = res.data.user;

      console.log('Skills update response:', skilledUser);

      setUsers(prev =>
        prev.map(u =>
          (u.id === targetId || u._id === targetId)
            ? skilledUser
            : u
        )
      );

      // CRITICAL: If you updated your own skills, force-update local storage immediately
      if (currentUser?.id === targetId || currentUser?._id === targetId) {
        saveSession({ user: skilledUser });
        setCurrentUser(skilledUser); // Forces React state to re-render instantly
      }
      return res.data;
    } catch (err) {
      console.log('Error in updating skills:', err.message);
      throw err;
    }
  };

  const handleRemoveSkill = async (targetId, skillToRemove) => {
    try {
      const res = await api.auth.removeSkill(targetId, skillToRemove);
      const updatedUser = res.data.user;

      console.log('Skill remove response:', updatedUser);

      setUsers(prev =>
        prev.map(u =>
          (u.id === targetId || u._id === targetId)
            ? updatedUser
            : u
        )
      );

      // CRITICAL: Force-update local storage and state for current user
      if (currentUser?.id === targetId || currentUser?._id === targetId) {
        saveSession({ user: updatedUser });
        setCurrentUser(updatedUser); // Forces React state to re-render instantly
      }
      return res.data;
    } catch (err) {
      console.log('Error in removing skill:', err.message);
      throw err;
    }
  };

  const fetchAllUsers = async () => {
    try {
      const res = await api.auth.getAllUsers();
      setUsers(res.data.users);
      console.log('All users fetched successfully', res.data.users)
    } catch (err) {
      console.error("Failed to fetch users", err.message);
    }
  };

  useEffect(() => {
    // if the currentUser exists i.e authorized then fetch all users 
    if (currentUser && users.length === 0) { // no fetch done already
      console.log('Initiating users fetching')
      fetchAllUsers();
    } else {
      setUsers([]);
    }
  }, [currentUser]);

  return (
    // Everything inside "value" is accessible by other components
    // that use the useAuthContext() hook below.
    <AuthContext.Provider
      value={{
        users,
        currentUser,
        // isLoadingAuth,
        handleLogin,
        handleLogout,
        handleSignup,
        handleUpdateRole,
        handleUpdateSkills,
        handleRemoveSkill,
        fetchAllUsers,
        isAuthenticated: !!currentUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook for consuming AuthContext
// This is a convenience function so that components can call useAuthContext()
// instead of useContext(AuthContext) directly.
export const useAuth = () => useContext(AuthContext);


// logout
// no tickets found 
