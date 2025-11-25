import React from "react";
import { useState } from "react";

import Header from "../../Components/Header/Header";
import Footer from "../../Components/Footer/Footer";

import s from "./AuthPage.module.css"

const AuthPage: React.FC = () => { 
    const [formData, setFormData] = useState({
        user: '',
        password: ''
    })

    const [tab, setTab] = useState('login')

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };


    return (
        <div className="wrapper">
            <div className={s.wrapper__auth}>
                <Header />
                <main className={s.main}>
                    <div className={`${s.main__container} container`}>

                        <h1 className={ s.main__title }>Для оформления подписки на тариф, необходимо авторизоваться.</h1>
                        

                        <form className={ `${s.main__authForm} ${s.authForm}` } action="">
                            <section className={s.authForm__tabs}>
                                <label className={s.authForm__tabsLabel}>
                                    Войти
                                    <input className={s.authForm__tab} id="1" type="radio" name="tab" value="login" checked={ tab === 'login' } onChange={(e) => setTab(e.target.value)} />
                                </label>
                                <label className={s.authForm__tabsLabel}>
                                    Зарегистрироваться
                                    <input className={s.authForm__tab} id="2" type="radio" name="tab" value="register" checked={ tab === 'register' } onChange={(e) => setTab(e.target.value)} />
                                </label>
                            </section>
                            <label>
                                Логин или номер телефона:
                                <input className={ s.authForm__input } name="user" value={formData.user} onChange={handleChange} type="text" />
                            </label>
                            <label>
                                Пароль:
                                <input className={ s.authForm__input } name="password" value={formData.password} onChange={handleChange} type="password" />
                            </label>
                            <button className={s.authForm__button} type="submit" disabled={!(formData.user && formData.password)} >Войти</button>
                            <a className={s.authForm__passwordReset} href="#">Восстановить пароль</a>
                            <p>Войти через: </p>
                            <section className={s.authForm__loginSocials}>
                                <a href="#" className={ s.authForm__social }>
                                    <img src="/pictures/google.svg" alt="" />
                                </a>
                                <a href="#" className={ s.authForm__social }>
                                    <img src="/pictures/facebook.svg" alt="" />
                                </a>
                                <a href="#" className={ s.authForm__social }>
                                    <img src="/pictures/yandex.svg" alt="" />
                                </a>
                            </section>
                        </form>

                        <img className={ s.main__image } src="/pictures/decorative/auth-img.png" alt="" />
                    </div>
                </main>
                <Footer />
            </div>
            
        </div>
    )
}

export default AuthPage;