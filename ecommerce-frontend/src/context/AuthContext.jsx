import {
  createContext,
  useContext,
  useState,
} from 'react'

const AuthContext = createContext()

function AuthProvider({ children }) {

  const [token, setToken] = useState(
    () => localStorage.getItem('shopx-token')
  )

  const [user, setUser] = useState(()=> {
      const savedUser = localStorage.getItem('shopx-user')
      return savedUser ? JSON.parse(savedUser) : null
  })

  const login = (accessToken, userData) => {

    localStorage.setItem('shopx-token', accessToken)
      localStorage.setItem( 'shopx-user', JSON.stringify(userData) )

      setToken(accessToken)
      setUser(userData)
  }

  const logout = () => {

    localStorage.removeItem('shopx-token')
      localStorage.removeItem('shopx-user')

    setToken(null)
    setUser(null)
  }

  const isAuthenticated = Boolean(token)

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        isAuthenticated,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}

export default AuthProvider