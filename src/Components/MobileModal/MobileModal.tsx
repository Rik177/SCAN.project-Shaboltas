import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import styles from './MobileModal.module.css';
import { mockAuthData } from '../../mockData';

interface IMobileModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const MobileModal: React.FC<IMobileModalProps> = ({ isOpen, onClose }) => {
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }

        return () => {
            document.body.style.overflow = '';
        };
    }, [isOpen]);

    if (!isOpen) return null;

    return (
        <>
            <div className={styles.overlay} onClick={onClose}></div>
            <div className={styles.modal}>
                <div className={styles.modal__header}>
                    <Link to='/' className={styles.modal__logoLink} onClick={onClose}>
                        <img className={styles.modal__logo} src="/pictures/modal-logo.svg" alt="Логотип компании" />
                    </Link>
                    <button className={styles.modal__closeBtn} onClick={onClose} aria-label="Закрыть меню">
                        <img src="/pictures/close-modal.svg" alt="" />
                    </button>
                </div>
                
                <nav className={styles.modal__nav}>
                    <ul className={styles.modal__navList}>
                        <li className={styles.modal__navItem}>
                            <Link to='/' className={styles.modal__navLink} onClick={onClose}>Главная</Link>
                        </li>
                        <li className={styles.modal__navItem}>
                            <Link to='#' className={styles.modal__navLink} onClick={onClose}>Тарифы</Link>
                        </li>
                        <li className={styles.modal__navItem}>
                            <Link to='#' className={styles.modal__navLink} onClick={onClose}>FAQ</Link>
                        </li>
                    </ul>
                </nav>

                <div className={styles.modal__footer}>
                    {!mockAuthData.isAuth && (
                        <>
                            <Link to='#' className={styles.modal__registerLink} onClick={onClose}>
                                Зарегистрироваться
                            </Link>
                            <button className={styles.modal__loginBtn} onClick={onClose}>
                                Войти
                            </button>
                        </>
                    )}
                </div>
            </div>
        </>
    );
};

export default MobileModal;

