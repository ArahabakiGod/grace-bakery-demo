import React, { useState } from 'react'
import SettingList from './SettingList'
import SettingConstructor from './SettingConstructor'
import ClosedDatesModal from './closedDates/ClosedDatesModal'
import { IconButton, Tooltip } from '@mui/material'
import DateRangeIcon from '@mui/icons-material/DateRange'

function AdminPanel() {
    const [isClosedDatesOpen, setIsClosedDatesOpen] = useState(false);

    return (
        <div className='bg-cream'>
            <div className='flex justify-between items-center'>
                <h1 className='text-4xl text-beige p-2'>Инструменты администратора</h1>

                <Tooltip title="Управление закрытыми датами">
                    <IconButton
                        color="primary"
                        onClick={() => setIsClosedDatesOpen(true)}
                        className="mr-4"
                    >
                        <DateRangeIcon />
                    </IconButton>
                </Tooltip>
            </div>

            <div className='grid grid-cols-12'>
                <SettingList />
                <SettingConstructor />
            </div>

            <ClosedDatesModal
                open={isClosedDatesOpen}
                onClose={() => setIsClosedDatesOpen(false)}
            />
        </div>
    );
}

export default AdminPanel