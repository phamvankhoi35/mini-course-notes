import React from 'react'
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
    const { isAuthenticated, logout } = useAuth();

    return (
        <header className="flex justify-between items-center mb-4 border-b pb-2">
            <div className="flex gap-4">
                <Link to="/" className="font-semibold text-lg text-blue-600">
                    Course Notes
                </Link>
            </div>

            <div className="flex gap-4">
                {!isAuthenticated ? (
                    <>
                        <Link to="/login" className="text-gray-700 hover:text-blue-500">Login</Link>
                        <Link to="/signup" className="text-gray-700 hover:text-blue-500">Signup</Link>
                    </>
                ) : (
                    <>
                        <Link to="/mynote" className="text-gray-700 hover:text-blue-500">My Notes</Link>
                        <p>{ }</p>
                        <button
                            onClick={logout}
                            className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600"
                        >
                            Logout
                        </button>
                    </>
                )}
            </div>
        </header>
    )
}