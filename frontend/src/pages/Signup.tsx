import React, { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom';
import axiosClient from '../api/axiosClient';
import { useAuth } from '../context/AuthContext';

const Signup = () => {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [phone, setPhone] = useState("");
    const [fullname, setFullname] = useState("");
    const [err, setErr] = useState("");
    const navigate = useNavigate();
    const { login } = useAuth();

    async function handleSignup(e: FormEvent) {
        e.preventDefault();
        setErr("");
        try {
            const res = await axiosClient.post("/auth/signup", { username, password, phone, fullname });
            login(res.data.token);
            navigate("/");
        } catch (err: any) {
            setErr(err.response?.data?.message || "Signup failed");
        }
    }

    return (
        <div className="flex flex-col items-center justify-center min-h-screen">
            <h2 className="text-xl mb-4">Signup</h2>
            <form onSubmit={handleSignup} className="p-6 border rounded-lg">
                <input
                    className="border p-2 mb-3 w-full"
                    placeholder="Username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                />

                <input
                    className="border p-2 mb-3 w-full"
                    placeholder="Password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                />

                <input
                    className="border p-2 mb-3 w-full"
                    placeholder="text"
                    type="phone"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                />

                <input
                    className="border p-2 mb-3 w-full"
                    placeholder="Fullname"
                    type="text"
                    value={fullname}
                    onChange={(e) => setFullname(e.target.value)}
                />
                {err && <p className="error">{err}</p>}
                <button type="submit" className="bg-amber-600 text-white p-2 rounded w-full">Sign Up</button>
            </form>
        </div>
    );
}

export default Signup