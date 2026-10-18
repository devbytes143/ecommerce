import { useEffect, useState } from 'react'
import {getCurrentUser, updateCurrentUser, changePassword,} from '../../services/userService'

function Profile() {

    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    const [isEditing, setIsEditing] = useState(false)
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        userName: '',
        mobileNumber: '',
    })
    const [saving, setSaving] = useState(false)
    const [success, setSuccess] = useState('')

    const handleChange = (event) => {

        const { name, value } = event.target

        setFormData((currentData) => ({
            ...currentData,
            [name]: value,
        }))
    }

    const handleSubmit = async (event) => {

        event.preventDefault()

        setSaving(true)
        setSuccess('')
        setError('')

        try {

            const updatedUser = await updateCurrentUser(formData)

            setUser(updatedUser)

            setFormData({
                firstName: updatedUser.firstName || '',
                lastName: updatedUser.lastName || '',
                userName: updatedUser.userName || '',
                mobileNumber: updatedUser.mobileNumber || '',
            })

            setIsEditing(false)

            setSuccess('Profile updated successfully.')

        } catch (error) {
            console.error(error)
            setError(error.response?.data?.message || 'Unable to update your profile.')
        } finally {

            setSaving(false)

        }
    }

    const [showPasswordForm, setShowPasswordForm] = useState(false)
    const [passwordData, setPasswordData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
    })
    const [passwordSaving, setPasswordSaving] = useState(false)
    const [passwordSuccess, setPasswordSuccess] = useState('')
    const [passwordError, setPasswordError] = useState('')

    const handlePasswordChange = (event) => {
        const { name, value } = event.target
        setPasswordData((currentData) => ({
            ...currentData,
            [name]: value,
        }))
    }

    const handlePasswordSubmit = async (event) => {
        event.preventDefault()
        setPasswordSuccess('')
        setPasswordError('')
        setPasswordSaving(true)
        try {
            await changePassword(passwordData)
            setPasswordSuccess('Password changed successfully.')
            setPasswordData({
                currentPassword: '',
                newPassword: '',
                confirmPassword: '',
            })
            setShowPasswordForm(false)
        } catch (error) {
            console.error(error)
            setPasswordError(error.response?.data?.message || 'Unable to change password.'
            )
        } finally {
            setPasswordSaving(false)
        }
    }

    useEffect(() => {

        const loadUser = async () => {

            try {

                const userData = await getCurrentUser()

                setUser(userData)

                setFormData({
                    firstName: userData.firstName || '',
                    lastName: userData.lastName || '',
                    userName: userData.userName || '',
                    mobileNumber: userData.mobileNumber || '',
                })

            } catch (error) {

                console.error(error)

                setError('Unable to load profile.')

            } finally {

                setLoading(false)

            }
        }

        loadUser()

    }, [])

    if (loading) {
        return (
            <main className="profile-page">
                <div className="profile-container">
                    <p>Loading profile...</p>
                </div>
            </main>
        )
    }

    return (
        <main className="profile-page">

            <div className="profile-container">

                <p className="section-eyebrow">
                    MY ACCOUNT
                </p>

                <h1>
                    My Profile
                </h1>

                {success && (
                    <p className="profile-success">
                        {success}
                    </p>
                )}

                {user && !isEditing && (
                    <div className="profile-card">
                        <p>
                            <strong>First Name:</strong>{user.firstName}
                        </p>
                        <p>
                            <strong>Last Name:</strong>{user.lastName}
                        </p>
                        <p>
                            <strong>Username:</strong>{user.userName}
                        </p>
                        <p>
                            <strong>Email:</strong>{user.email}
                        </p>
                        <p>
                            <strong>Mobile:</strong>{user.mobileNumber}
                        </p>
                        <p>
                            <strong>Role:</strong>{user.role}
                        </p>
                        <button className="profile-edit-button"
                            onClick={() => {
                                setIsEditing(true)
                                setSuccess('')
                                setError('')
                            }}
                            >
                            Edit Profile
                        </button>
                    </div>
                )}

                {user && isEditing && (
                    <form className="profile-card profile-form"
                        onSubmit={handleSubmit}
                        >

                        {error && (
                            <p className="profile-error">
                                {error}
                            </p>
                        )}

                        <div className="profile-form-group">
                            <label htmlFor="firstName">First Name</label>
                            <input
                                id="firstName"
                                name="firstName"
                                value={formData.firstName}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="profile-form-group">
                            <label htmlFor="lastName">Last Name</label>
                            <input
                                id="lastName"
                                name="lastName"
                                value={formData.lastName}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="profile-form-group">
                            <label htmlFor="userName">Username</label>
                            <input
                                id="userName"
                                name="userName"
                                value={formData.userName}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="profile-form-group">
                            <label htmlFor="mobileNumber">Mobile Number</label>
                            <input
                                id="mobileNumber"
                                name="mobileNumber"
                                value={formData.mobileNumber}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="profile-form-actions">
                            <button
                                type="submit"
                                className="profile-save-button"
                                disabled={saving}
                                >
                                {saving ? 'Saving...' : 'Save Changes'}
                            </button>

                            <button
                                type="button"
                                className="profile-cancel-button"
                                onClick={() => {
                                    setIsEditing(false)
                                    setSuccess('')
                                    setError('')
                                }}
                                >
                                Cancel
                            </button>
                        </div>
                    </form>
                )}

                <div className="password-section">
                    <div className="password-section-header">
                        <div>
                            <p className="password-section-label">
                                SECURITY
                            </p>
                            <h2>
                                Password
                            </h2>
                            <p>
                                Keep your account secure by using a strong password.
                            </p>
                        </div>

                        {!showPasswordForm && (
                            <button
                                className="change-password-button"
                                onClick={() => {
                                    setShowPasswordForm(true)
                                    setPasswordSuccess('')
                                    setPasswordError('')
                                }}
                            >
                                Change Password
                            </button>
                        )}

                    </div>

                    {passwordSuccess && (
                        <p className="password-success">
                            {passwordSuccess}
                        </p>
                    )}

                    {passwordError && (
                        <p className="password-error">
                            {passwordError}
                        </p>
                    )}

                    {showPasswordForm && (
                        <form className="password-form"
                            onSubmit={handlePasswordSubmit}
                            >
                            <div className="profile-form-group">
                                <label htmlFor="currentPassword">Current Password</label>
                                <input
                                    id="currentPassword"
                                    name="currentPassword"
                                    type="password"
                                    value={passwordData.currentPassword}
                                    onChange={handlePasswordChange}
                                    required
                                />
                            </div>
                            <div className="profile-form-group">
                                <label htmlFor="newPassword">New Password</label>
                                <input
                                    id="newPassword"
                                    name="newPassword"
                                    type="password"
                                    value={passwordData.newPassword}
                                    onChange={handlePasswordChange}
                                    required
                                />
                            </div>
                            <div className="profile-form-group">
                                <label htmlFor="confirmPassword">Confirm New Password</label>
                                <input
                                    id="confirmPassword"
                                    name="confirmPassword"
                                    type="password"
                                    value={passwordData.confirmPassword}
                                    onChange={handlePasswordChange}
                                    required
                                />
                            </div>
                            <div className="profile-form-actions">
                                <button type="submit"
                                    className="profile-save-button"
                                    disabled={passwordSaving}
                                    >
                                    {passwordSaving ? 'Changing Password...' : 'Change Password'}
                                </button>

                                <button type="button"
                                    className="profile-cancel-button"
                                    onClick={() => {
                                        setShowPasswordForm(false)
                                        setPasswordError('')
                                        setPasswordSuccess('')
                                    }}
                                    >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    )}
                </div>
            </div>
        </main>
    )
}

export default Profile