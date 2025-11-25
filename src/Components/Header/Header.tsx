import React, { useState } from "react";
import styles from './Header.module.css';
import { Link } from "react-router-dom";
import { mockAuthData, mockUsageData, mockUserData } from "../../mockData";
import MobileModal from "../MobileModal/MobileModal";


const Header: React.FC = () => {
    const [isModalOpen, setIsModalOpen] = useState(false);

    const handleOpenModal = () => {
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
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
                    {mockAuthData.isAuth
                        ? <section className={styles.header__userData}>
                            <section className={styles.header__usage}>
                                <span>Использовано компаний
                                    <span className={ styles.highlightNumber }>{mockUsageData.usedCompanies}</span>
                                </span>
                                <span>Лимит по компаниям
                                    <span className={ styles.highlightLimit }>{mockUsageData.companyLimit}</span>
                                </span>
                            </section>
                            <section className={styles.header__profile}>
                                <div className={ styles.header__profileInfo }>
                                    <span className={ styles.header__userName }>{ mockUserData.name }</span>
                                    <button className={ styles.header__outBtn }>Выйти</button>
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
            <MobileModal isOpen={isModalOpen} onClose={handleCloseModal} />
        </header>
    )
}

export default Header;