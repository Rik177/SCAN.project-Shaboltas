import React, { useEffect } from 'react';
import styles from './Notification.module.css';

interface NotificationProps {
    message: string;
    type?: 'error' | 'success' | 'info';
    onClose: () => void;
    duration?: number;
}

const Notification: React.FC<NotificationProps> = ({ 
    message, 
    type = 'error', 
    onClose, 
    duration = 5000 
}) => {
    useEffect(() => {
        const timer = setTimeout(() => {
            onClose();
        }, duration);

        return () => clearTimeout(timer);
    }, [duration, onClose]);

    return (
        <div className={`${styles.notification} ${styles[`notification_${type}`]}`}>
            <div className={styles.notification__content}>
                <span className={styles.notification__message}>{message}</span>
                <button 
                    className={styles.notification__close}
                    onClick={onClose}
                    aria-label="Закрыть уведомление"
                >
                    ×
                </button>
            </div>
        </div>
    );
};

export default Notification;



