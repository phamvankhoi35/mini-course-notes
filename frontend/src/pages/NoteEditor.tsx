import React, { useEffect, useState } from 'react'
import axiosClient from '../api/axiosClient';

import { useNavigate, useParams } from 'react-router-dom';

type Note = {
    id?: number
    title: string
    content: string
    image_url?: string | null
    is_public: boolean
}

const NoteEditor = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [imageUrl, setImageUrl] = useState<File | string | null>(null);
    const [isPublic, setIsPublic] = useState(false);

    useEffect(() => {
        if (id && id !== 'new') {
            axiosClient.get(`/notes/${id}`).then(res => {
                setTitle(res.data.title);
                setContent(res.data.content || '');
                setImageUrl(res.data.image_url || '');
                setIsPublic(res.data.is_public === 1 || res.data.is_public === true);
            }).catch(err => console.error(err));
        }
    }, [id]);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setImageUrl(e.target.files[0] || null)
        }
    }

    const handleSave = async () => {
        try {
            const formData = new FormData();
            formData.append('title', title);
            formData.append('content', content);
            formData.append('is_public', isPublic ? '1' : '0');
            if (imageUrl instanceof File) {
                formData.append('image', imageUrl);
            }

            if (id === 'new') {
                await axiosClient.post('/notes', formData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
                alert('Add new note successfully!');
            } else {
                await axiosClient.put(`/notes/${id}`, formData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
                alert('Updated');
            }
            navigate("/");
        } catch (err: any) {
            alert(err?.response?.data?.message || 'Error saving note');
        }
    };

    const handleDelete = async () => {
        if (!id || id === 'new') return;
        if (!confirm('Delete?')) return;
        await axiosClient.delete(`/notes/${id}`);
        navigate('/');
    };

    const handleShare = async () => {
        if (!id || id === 'new') return;
        const res = await axiosClient.post(`/notes/${id}/share`);
        setIsPublic(res.data.isPublic);
    };

    const handleUnshare = async () => {
        if (!id || id === 'new') return;
        await axiosClient.post(`/notes/${id}/unshare`);
        setIsPublic(false);
    };

    return (
        <div className="space-y-3">
            <h2 className="text-lg font-semibold">{id === 'new' ? 'New Note' : 'Edit Note'}</h2>
            <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Title" className="border p-2 w-full rounded" />

            <div>
                <label className="block text-sm font-medium">Image</label>
                {imageUrl && (
                    typeof imageUrl === 'string' ? (
                        <img
                            src={`http://localhost:4000${imageUrl}`}
                            alt="Preview"
                            className="mt-2 w-50 h-50 object-contain rounded border border-gray-400"
                        />
                    ) : (
                        <img
                            src={URL.createObjectURL(imageUrl)}
                            alt="Preview"
                            className="mt-2 w-50 h-50 object-contain rounded border border-gray-400"
                        />
                    )
                )}

                <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="mt-3 w-50 p-2 text-center bg-gray-400 rounded"
                />
            </div>

            <textarea placeholder='Content' value={content} onChange={e => setContent(e.target.value)} rows={8} className="border p-2 w-full rounded" />

            <div className="flex items-center gap-2">
                <input
                    type="checkbox"
                    checked={isPublic}
                    onChange={(e) => setIsPublic(e.target.checked)}
                />
                <label>Public</label>
            </div>

            <div className="flex gap-2">
                {
                    id === 'new'
                        ?
                        <>
                            <button onClick={handleSave} className="bg-blue-500 text-white px-4 py-2 rounded cursor-pointer">Create</button>
                        </>
                        :
                        <>
                            <button onClick={handleSave} className="bg-blue-500 text-white px-4 py-2 rounded cursor-pointer">Save</button>
                            <button onClick={handleDelete} className="bg-red-500 text-white px-4 py-2 rounded cursor-pointer">Delete</button>
                            <button onClick={handleShare} className="bg-yellow-500 text-black px-4 py-2 rounded cursor-pointer">Share</button>
                            <button onClick={handleUnshare} className="px-4 py-2 border rounded cursor-pointer">Unshare</button>
                        </>
                }
            </div>

            {isPublic && <div className="mt-2">Public path: <code>{isPublic}</code></div>}
        </div>
    )
}

export default NoteEditor;