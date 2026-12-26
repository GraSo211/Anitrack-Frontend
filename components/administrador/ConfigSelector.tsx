"use client";

import React, { useState } from 'react'
import Hero from './hero/AdminHero'
import AdminUsers from './users/AdminUsers'
import AdminHiddenAiring from './airing/AdminHiddenAiring'
import AdminGames from './games/AdminGames'
import { ADMINSELECTOR } from '@/types/admin/AdminSelector';



interface Props {
    selector: ADMINSELECTOR
}

export default function ConfigSelector({ selector }: Props) {

    return (
        <div className='w-full'>
            {
                selector == "dashboard" && <div>a</div>

            }
            {
                selector == "hero" && <Hero></Hero>

            }
            {
                selector == "users" && <AdminUsers></AdminUsers>

            }
            {
                selector == "airing" && <AdminHiddenAiring></AdminHiddenAiring>

            }
            {
                selector == "games" && <AdminGames></AdminGames>

            }
            {
                selector == "configuration" && <div>a</div>

            }

        </div>
    )
}
