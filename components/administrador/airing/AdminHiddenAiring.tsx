"use client";

import { addHiddenAiringAnime } from '@/actions/admin/addHiddenAiringAnime';
import { getHiddenAiringAnimes } from '@/actions/admin/getHiddenAiringAnimes';
import { removeHiddenAiringAnime } from '@/actions/admin/removeHiddenAiringAnime';
import Button from '@/components/general-components/Button';
import { HiddenAiringAnime } from '@/types/admin/HiddenAiringAnime';
import React from 'react';
import { FiEyeOff, FiTrash2 } from 'react-icons/fi';

// Acepta un id numérico o una URL de AniList (https://anilist.co/anime/16498/...)
const parseAnilistId = (input: string): number | null => {
    const match = input.trim().match(/^(?:https?:\/\/anilist\.co\/anime\/)?(\d+)/);
    return match ? Number(match[1]) : null;
};

export default function AdminHiddenAiring() {
    const [items, setItems] = React.useState<HiddenAiringAnime[]>([]);
    const [idInput, setIdInput] = React.useState('');
    const [title, setTitle] = React.useState('');
    const [isLoading, setIsLoading] = React.useState(false);
    const [message, setMessage] = React.useState<string | null>(null);

    const load = React.useCallback(async () => {
        setItems((await getHiddenAiringAnimes()) ?? []);
    }, []);

    React.useEffect(() => {
        load();
    }, [load]);

    const anilistId = parseAnilistId(idInput);

    const handleAdd = async () => {
        if (anilistId === null) return;
        setIsLoading(true);
        setMessage(null);
        const result = await addHiddenAiringAnime(anilistId, title.trim() || undefined);
        setIsLoading(false);
        if (result) {
            setIdInput('');
            setTitle('');
            setMessage('Anime oculto de "en emisión"');
            load();
        } else {
            setMessage('Error al ocultar el anime');
        }
    };

    const handleRemove = async (item: HiddenAiringAnime) => {
        setIsLoading(true);
        setMessage(null);
        const result = await removeHiddenAiringAnime(item.anilistId);
        setIsLoading(false);
        if (result) {
            setMessage('Anime visible de nuevo');
            load();
        } else {
            setMessage('Error al quitar el anime de la lista');
        }
    };

    return (
        <div className='flex-1 p-4 flex flex-col w-full'>
            <span className='text-xs text-text-secondary'>En emisión</span>
            <h2 className='font-bold text-text-primary'>Animes ocultos</h2>
            <p className='text-sm text-text-secondary'>Los animes de esta lista no aparecen en la sección &quot;en emisión&quot;.</p>

            <div className='mt-6 flex flex-col gap-2 max-w-md'>
                <label htmlFor='hidden-anilist-id' className='text-sm text-text-secondary'>ID o URL de AniList</label>
                <input
                    id='hidden-anilist-id'
                    type='text'
                    value={idInput}
                    onChange={(e) => setIdInput(e.target.value)}
                    placeholder='ej: 16498 o https://anilist.co/anime/16498'
                    className='rounded-md border border-border-default bg-bg-tertiary px-3 py-2 text-sm text-text-primary placeholder:text-text-muted outline-none focus:border-accent-primary focus-visible:ring-2 focus-visible:ring-accent-primary/50'
                />
                <label htmlFor='hidden-title' className='text-sm text-text-secondary'>Nombre (opcional, para reconocerlo en la lista)</label>
                <div className='flex gap-2'>
                    <input
                        id='hidden-title'
                        type='text'
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        className='flex-1 rounded-md border border-border-default bg-bg-tertiary px-3 py-2 text-sm text-text-primary placeholder:text-text-muted outline-none focus:border-accent-primary focus-visible:ring-2 focus-visible:ring-accent-primary/50'
                    />
                    <Button
                        variant="primary"
                        onClick={handleAdd}
                        disabled={anilistId === null || isLoading}
                        isLoading={isLoading}
                        leftIcon={<FiEyeOff aria-hidden="true" />}
                    >
                        Ocultar
                    </Button>
                </div>
                {message && <p className='text-sm text-text-secondary'>{message}</p>}
            </div>

            <div className='mt-8 w-full max-w-2xl'>
                <h3 className='font-semibold text-sm text-text-secondary mb-3'>Ocultos actualmente</h3>
                {items.length === 0 ? (
                    <p className='text-sm text-text-tertiary'>No hay animes ocultos.</p>
                ) : (
                    <div className='flex flex-col gap-2'>
                        {items.map((item) => (
                            <div key={item.anilistId} className='flex items-center justify-between rounded-lg border border-border-default px-4 py-3'>
                                <div className='flex flex-col'>
                                    <span className='text-sm font-medium text-text-primary'>{item.title ?? `AniList #${item.anilistId}`}</span>
                                    <span className='text-xs text-text-tertiary'>ID {item.anilistId}</span>
                                </div>
                                <Button
                                    variant="danger"
                                    size="sm"
                                    onClick={() => handleRemove(item)}
                                    disabled={isLoading}
                                    leftIcon={<FiTrash2 aria-hidden="true" />}
                                >
                                    Quitar
                                </Button>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
