import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { loginUser } from '../../services/authService'

function Login() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false) // 1. Added state for visibility
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      const response = await loginUser( email, password )
      login( response.accessToken, response.user )
      if (response.user?.role?.toUpperCase() === 'ADMIN') {
        navigate('/admin')
      } else {
        navigate('/')
      }
    } catch (error) {
      console.error(error)
      setError( 'Invalid email or password.' )
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-container">
        <div className="auth-header">
          <p className="section-eyebrow">
            WELCOME BACK
          </p>
          <h1>
            Sign in to ShopX
          </h1>
          <p>
            Access your account, orders, and personalized shopping experience.
          </p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(event) => setEmail(event.target.value) }
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">
              Password
            </label>
            <input
              id="password"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(event) => setPassword(event.target.value) }
              required
            />
          </div>

          <div className="auth-options">
            <label className="remember-me">
              <input
                type="checkbox"
              />
              <span>
                Remember me
              </span>
            </label>
            <Link to="/forgot-password">Forgot password?</Link>
          </div>

          {error && ( <p className="auth-error"> {error} </p> )}

          <button
            type="submit"
            className="auth-submit-button"
            disabled={loading}
            >
            {loading ? 'Signing In...' : 'Sign In' }
          </button>
        </form>

        <div className="auth-footer">
          <p>
            Don't have an account?
          </p>
          <Link to="/register">
            Create an account
          </Link>
        </div>
      </div>
    </main>
  )
}

export default Login

// import { useState } from 'react'
// import { Link, useNavigate } from 'react-router-dom'
// import { useAuth } from '../../context/AuthContext'
// import { loginUser } from '../../services/authService'
//
// function Login() {
//   const navigate = useNavigate()
//   const { login } = useAuth()
//   const [email, setEmail] = useState('')
//   const [password, setPassword] = useState('')
//   const [showPassword, setShowPassword] = useState(false) // 1. Added state for visibility
//   const [error, setError] = useState('')
//   const [loading, setLoading] = useState(false)
//
//   const handleSubmit = async (event) => {
//     event.preventDefault()
//     setError('')
//     setLoading(true)
//     try {
//       const response = await loginUser( email, password )
//       login( response.accessToken, response.user )
//       navigate('/')
//     } catch (error) {
//       console.error(error)
//       setError( 'Invalid email or password.' )
//     } finally {
//       setLoading(false)
//     }
//   }
//
//   return (
//       <main className="auth-page">
//         <div className="auth-container">
//           <div className="auth-header">
//             <p className="section-eyebrow">
//               WELCOME BACK
//             </p>
//             <h1>
//               Sign in to ShopX
//             </h1>
//             <p>
//               Access your account, orders, and personalized shopping experience.
//             </p>
//           </div>
//
//           <form className="auth-form" onSubmit={handleSubmit}>
//             <div className="form-group">
//               <label htmlFor="email">Email</label>
//               <input
//                   id="email"
//                   type="email"
//                   placeholder="Enter your email"
//                   value={email}
//                   onChange={(event) => setEmail(event.target.value) }
//                   required
//               />
//             </div>
//
//             <div className="form-group">
//               <label htmlFor="password">
//                 Password
//               </label>
//               {/* 2. Wrapped input and toggle button in a relative container */}
//               <div className="password-input-wrapper" style={{ position: 'relative' }}>
//                 <input
//                     id="password"
//                     type={showPassword ? 'text' : 'password'} // Dynamic type based on state
//                     placeholder="Enter your password"
//                     value={password}
//                     onChange={(event) => setPassword(event.target.value) }
//                     required
//                     style={{ paddingRight: '2.5rem' }} // Add padding so text doesn't overlap the icon
//                 />
//                 <button
//                     type="button"
//                     className="password-toggle-btn"
//                     onClick={() => setShowPassword((prev) => !prev)}
//                     aria-label={showPassword ? 'Hide password' : 'Show password'}
//                     style={{
//                       position: 'absolute',
//                       right: '10px',
//                       top: '50%',
//                       transform: 'translateY(-50%)',
//                       background: 'none',
//                       border: 'none',
//                       cursor: 'pointer',
//                       display: 'flex',
//                       alignItems: 'center',
//                       padding: 0,
//                       color: '#666'
//                     }}
//                 >
//                   {showPassword ? (
//                       /* Eye Slash Icon (Hide) */
//                       <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//                         <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
//                         <line x1="1" y1="1" x2="23" y2="23"></line>
//                       </svg>
//                   ) : (
//                       /* Eye Icon (Show) */
//                       <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//                         <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
//                         <circle cx="12" cy="12" r="3"></circle>
//                       </svg>
//                   )}
//                 </button>
//               </div>
//             </div>
//
//             <div className="auth-options">
//               <label className="remember-me">
//                 <input
//                     type="checkbox"
//                 />
//                 <span>
//                 Remember me
//               </span>
//               </label>
//               <Link to="/forgot-password">Forgot password?</Link>
//             </div>
//
//             {error && ( <p className="auth-error"> {error} </p> )}
//
//             <button
//                 type="submit"
//                 className="auth-submit-button"
//                 disabled={loading}
//             >
//               {loading ? 'Signing In...' : 'Sign In' }
//             </button>
//           </form>
//
//           <div className="auth-footer">
//             <p>
//               Don't have an account?
//             </p>
//             <Link to="/register">
//               Create an account
//             </Link>
//           </div>
//         </div>
//       </main>
//   )
// }
//
// export default Login