import React from 'react'

interface Props {
  genres: string[];
}

export default function Genres({ genres }: Props) {
  return (
    <div className='flex gap-1.5 mt-4 flex-wrap'>
        {genres.map((genre, index) => 
            <span key={index} className="rounded-md border border-border-default px-2 py-1 text-caption text-text-secondary">{genre}</span>
        )}
    
    </div>
  )
}
