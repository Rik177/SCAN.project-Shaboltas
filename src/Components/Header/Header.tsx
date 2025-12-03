import React, { useState, useEffect } from "react";
import styles from './Header.module.css';
import { Link, useNavigate } from "react-router-dom";
import { mockUserData } from "../../mockData";
import { isAuthenticated, logout } from "../../api/authApi";
import { info } from "../../api/accountInfoApi";
import type { IInfoResponse } from "../../types";
import MobileModal from "../MobileModal/MobileModal";


const Header: React.FC = () => {
    
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isAuth, setIsAuth] = useState(false);
    const [accountInfo, setAccountInfo] = useState<IInfoResponse | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const checkAuth = () => {
            const authenticated = isAuthenticated();
            setIsAuth(authenticated);
            
            if (authenticated) {
                loadAccountInfo();
            } else {
                setAccountInfo(null);
            }
        };

        const loadAccountInfo = async () => {
            setIsLoading(true);
            try {
                const data = await info();
                setAccountInfo(data);
            } catch (error) {
                if (error instanceof Error) {
                    const isUnauthorized = error.message.includes('401') || 
                                            error.message.includes('Unauthorized') ||
                                            error.message.includes('Неправильный Access Token');
                    if (isUnauthorized) {
                        logout();
                        setIsAuth(false);
                        setAccountInfo(null);
                        setIsLoading(false);
                        return;
                    }
                }
                console.error('Ошибка загрузки данных аккаунта:', error);
            } finally {
                setIsLoading(false);
            }
        };

        checkAuth();

        window.addEventListener('storage', checkAuth);
        
        window.addEventListener('authStateChanged', checkAuth);

        return () => {
            window.removeEventListener('storage', checkAuth);
            window.removeEventListener('authStateChanged', checkAuth);
        };
    }, []);

    const handleOpenModal = () => {
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
    };

    const handleLogout = () => {
        logout();
        setIsAuth(false);
        window.dispatchEvent(new Event('authStateChanged'));
        navigate('/');
    };


    
    return (
        <header className={styles.header}> 
            <div className={`${styles.header__container}  container`}>
                <Link to='/' className={styles.header__logoLink}>
                    <img className={styles.logo} src="/pictures/logo.svg" alt="Логотип компании" />
                </Link>
                
                <nav className={ `${styles.header__nav} ${ styles.nav }` }>
                    <ul className={styles.nav__list}>
                        <li className={styles.nav__listItem}>
                            <Link to='/' className={ styles.nav__link }>Главная</Link>
                        </li>
                        <li className={styles.nav__listItem}>
                            <Link to='#' className={ styles.nav__link }>
                                Тарифы
                            </Link>
                        </li>
                        <li className={styles.nav__listItem}>
                            <Link to='#' className={ styles.nav__link }>
                                FAQ
                            </Link>
                        </li>
                    </ul>
                </nav>
                <section className={styles.header__user}>
                    {isAuth
                        ? <section className={styles.header__userData}>
                            <section className={styles.header__usage}>
                                {isLoading ? (
                                    <img src="/pictures/spinner.svg" alt="Загрузка..." className={styles.header__spinner} />
                                ) : accountInfo ? (
                                    <>
                                        <span>Использовано компаний
                                            <span className={ styles.highlightNumber }>{accountInfo.eventFiltersInfo.usedCompanyCount}</span>
                                        </span>
                                        <span>Лимит по компаниям
                                            <span className={ styles.highlightLimit }>{accountInfo.eventFiltersInfo.companyLimit}</span>
                                        </span>
                                    </>
                                ) : null}
                            </section>
                            <section className={styles.header__profile}>
                                <div className={ styles.header__profileInfo }>
                                    <span className={ styles.header__userName }>{ mockUserData.name }</span>
                                    <button className={ styles.header__outBtn } onClick={handleLogout}>Выйти</button>
                                </div>
                                
                                <img src={ mockUserData.avatarUrl } alt="" />
                            </section>
                        </section>
                        : <section className={ styles.header__authButtons }>
                            <button className={ styles.header__registerBtn }>Зарегистрироваться</button>
                            <Link to='/login' className={styles.header__loginBtn}>Войти</Link>
                        </section>
                    }
                </section>
                <button className={styles.header__burger} onClick={handleOpenModal}>
                    <img src="/pictures/burger.svg" alt="" />
                </button>
            </div>
            <MobileModal isOpen={isModalOpen} onClose={handleCloseModal} isAuth={isAuth} />
        </header>
    )
}

export default Header;