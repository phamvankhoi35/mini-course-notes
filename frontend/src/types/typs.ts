export interface Note {
    id: number;
    title: string;
    content: string;
    image_url?: string;
    created_at?: string;
    updated_at?: string;
    public_token?: string | null;
}

export interface ApiListResponse<T> {
    data: T[];
    meta: {
        total: number;
        page: number;
        limit: number;
    };
}