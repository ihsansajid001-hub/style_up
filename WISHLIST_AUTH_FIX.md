# Wishlist Authentication Fix

## Problem
Customer was logged in but still seeing "Please login to add items to wishlist" error.

## Root Cause
The `auth-context.tsx` was storing the authentication token in localStorage but **NOT exposing it** through the context API. 

The `wishlist-context.tsx` was trying to access `token` from `useAuth()`:
```typescript
const { isAuthenticated, token } = useAuth();
```

But the AuthContext only provided:
```typescript
{
  user,
  isAuthenticated,
  // ❌ token was missing!
}
```

## Solution Applied

### 1. Added `token` to AuthContextType interface
```typescript
interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  token: string | null;  // ✅ Added
  // ... other methods
}
```

### 2. Added `token` state in AuthProvider
```typescript
const [user, setUser] = useState<User | null>(null);
const [token, setToken] = useState<string | null>(null);  // ✅ Added
```

### 3. Load token from localStorage on mount
```typescript
useEffect(() => {
  const storedAuth = localStorage.getItem('styleup_user_auth');
  if (storedAuth) {
    const { user: storedUser, token: storedToken, expiresAt } = JSON.parse(storedAuth);
    if (expiresAt && Date.now() < expiresAt) {
      setUser(storedUser);
      setToken(storedToken);  // ✅ Added
    }
  }
}, []);
```

### 4. Set token on login
```typescript
setUser(user);
setToken(token);  // ✅ Added
```

### 5. Set token on registration
```typescript
setUser(user);
setToken(token);  // ✅ Added
```

### 6. Clear token on logout
```typescript
setUser(null);
setToken(null);  // ✅ Added
```

### 7. Export token in context value
```typescript
const value: AuthContextType = {
  user,
  isAuthenticated: !!user,
  token,  // ✅ Added
  signIn,
  signUp,
  signOut,
  updateProfile,
  updatePassword
};
```

## Result
Now when customers are logged in:
- ✅ `isAuthenticated` is `true`
- ✅ `token` is available and valid
- ✅ Wishlist API calls include the Bearer token
- ✅ Customers can add/remove items from wishlist
- ✅ No more "Please login" error when already logged in

## Testing
1. Login as a customer
2. Click heart icon on any product
3. Should see "Added to wishlist" success message
4. Click "My Wishlist" to see saved items
5. Items should persist after logout/login
