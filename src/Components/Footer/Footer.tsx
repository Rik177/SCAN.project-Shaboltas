import React from "react";

import { Link } from "react-router-dom";

import styles from './Footer.module.css'

const Footer:React.FC = () => { 
    return (
        <footer className={styles.footer}>
            <div className={ `${ styles.footer__container } container` }>
                <Link className={ styles.footer__logo } to='/'>
                    <img className={ styles.footer__image } src="/pictures/white-logo.svg" alt="" />
                </Link>
                <section className={ styles.footer__info }>
                    <p>г. Москва, Цветной б-р, 40</p>
                    <p>+7 495 771 21 11</p>
                    <p>info@skan.ru</p>
                    <span className={ styles.footer__copy }>Copyright. 2022</span>
                </section>
            </div>
        </footer>
    )
}

export default Footer;