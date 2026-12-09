import React from 'react';
import { Dialog, DialogContent } from '@mui/material';
import ClosedDatesCalendar from './ClosedDatesCalendar';

const ClosedDatesModal = ({ open, onClose }) => {
    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth="lg"
            fullWidth
        >
            <DialogContent>
                <ClosedDatesCalendar />
            </DialogContent>
        </Dialog>
    );
};

export default ClosedDatesModal;