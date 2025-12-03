import React from "react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import Header from "../../Components/Header/Header";
import Footer from "../../Components/Footer/Footer";

import s from "./AuthPage.module.css"
import { login } from "../../api/authApi";

type AuthFields = {
    user: string;
    password: string;
}

type AuthFieldKey = keyof AuthFields;

type AuthFieldErrors = Record<AuthFieldKey, string>;

const PHONE_ERROR_MESSAGE = 'Введите корректный номер телефона';
const PHONE_ALLOWED_CHARS_REGEX = /^[\d+\s()-]*$/;
const PHONE_REQUIRED_DIGITS = 11;

const isPhoneCandidate = (value: string) => {
    const trimmed = value.trim();
    if (!trimmed) return false;
    if (trimmed.includes('@')) return false;

    const firstChar = trimmed[0];
    if (!(firstChar === '+' || /\d/.test(firstChar))) return false;

    const digitsCount = (trimmed.match(/\d/g) || []).length;
    if (digitsCount < 7) return false;

    const letterCount = (trimmed.match(/[a-zA-Zа-яА-Я]/g) || []).length;
    return digitsCount >= letterCount;
};

const getLoginFieldError = (value: string) => {
    const trimmed = value.trim();
    if (!trimmed) {
        return 'Введите корректные данные';
    }

    if (isPhoneCandidate(trimmed)) {
        if (!PHONE_ALLOWED_CHARS_REGEX.test(trimmed)) {
            return PHONE_ERROR_MESSAGE;
        }

        const digitsOnly = trimmed.replace(/\D/g, '');
        if (digitsOnly.length !== PHONE_REQUIRED_DIGITS) {
            return PHONE_ERROR_MESSAGE;
        }

        const firstDigit = digitsOnly[0];
        if (firstDigit !== '7' && firstDigit !== '8') {
            return PHONE_ERROR_MESSAGE;
        }
    }

    return '';
};

const AuthPage: React.FC = () => { 
    const navigate = useNavigate();
    const [formData, setFormData] = useState<AuthFields>({
        user: '',
        password: ''
    })

    const [tab, setTab] = useState('login')
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [fieldErrors, setFieldErrors] = useState<AuthFieldErrors>({
        user: '',
        password: ''
    });
    const [touchedFields, setTouchedFields] = useState<Record<AuthFieldKey, boolean>>({
        user: false,
        password: false
    });
    const [submitAttempted, setSubmitAttempted] = useState<boolean>(false);

    const validateFields = (overrides: Partial<AuthFields> = {}) => {
        const values: AuthFields = {
            ...formData,
            ...overrides
        };

        const newErrors: AuthFieldErrors = {
            user: '',
            password: ''
        };

        const loginError = getLoginFieldError(values.user);
        if (loginError) {
            newErrors.user = loginError;
        }

        if (!values.password.trim()) {
            newErrors.password = 'Введите корректные данные';
        }

        setFieldErrors(newErrors);

        return Object.values(newErrors).every((message) => !message);
    };

    const handleBlur = (field: AuthFieldKey) => {
        setTouchedFields((prev) => ({
            ...prev,
            [field]: true
        }));
        validateFields();
    };

    const shouldShowError = (field: AuthFieldKey) => {
        return Boolean(fieldErrors[field]) && (touchedFields[field] || submitAttempted);
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        const fieldName = name as AuthFieldKey;
        setFormData(prev => ({
            ...prev,
            [fieldName]: value
        }));
        if (error) {
            setError(null);
        }
        validateFields({ [fieldName]: value });
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        

        if (tab !== 'login') {
            return;
        }

        setSubmitAttempted(true);
        setError(null);

        const isValid = validateFields();

        if (!isValid) {
            return;
        }

        setIsLoading(true);

        try {
            const response = await login({
                login: formData.user.trim(),
                password: formData.password
            });


            localStorage.setItem('accessToken', response.accessToken);
            localStorage.setItem('tokenExpire', response.expire);

            window.dispatchEvent(new Event('authStateChanged'));
            
            navigate('/');
        } catch (err) {

            if (err instanceof Error) {
                setError(err.message);
            } else {
                setError('Произошла ошибка при авторизации. Попробуйте еще раз.');
            }
        } finally {
            setIsLoading(false);
        }
    };


    return (
        <div className="wrapper">
            <div className={s.wrapper__auth}>
                <Header />
                <main className={s.main}>
                    <div className={`${s.main__container} container`}>

                        <h1 className={ s.main__title }>Для оформления подписки на тариф, необходимо авторизоваться.</h1>
                        

                        <form className={ `${s.main__authForm} ${s.authForm}` } onSubmit={handleSubmit} noValidate>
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
                            <label className={s.authForm__label}>
                                Логин или номер телефона:
                                <div className={s.authForm__control}>
                                    <input 
                                        className={`${ s.authForm__input } ${ shouldShowError('user') ? s.authForm__inputError : '' }`} 
                                        name="user" 
                                        value={formData.user} 
                                        onChange={handleChange} 
                                        onBlur={() => handleBlur('user')}
                                        type="text"
                                        placeholder="example@mail.ru"
                                    />
                                    {shouldShowError('user') && (
                                        <span className={s.authForm__errorText}>{fieldErrors.user}</span>
                                    )}
                                </div>
                            </label>
                            <label className={s.authForm__label}>
                                Пароль:
                                <div className={s.authForm__control}>
                                    <input 
                                        className={`${ s.authForm__input } ${ shouldShowError('password') ? s.authForm__inputError : '' }`} 
                                        name="password" 
                                        value={formData.password} 
                                        onChange={handleChange} 
                                        onBlur={() => handleBlur('password')}
                                        type="password"
                                        placeholder="********"
                                    />
                                    {shouldShowError('password') && (
                                        <span className={s.authForm__errorText}>{fieldErrors.password}</span>
                                    )}
                                </div>
                            </label>
                            {error && (
                                <div className={s.authForm__serverError}>
                                    {error}
                                </div>
                            )}
                            <button 
                                className={s.authForm__button} 
                                type="submit" 
                                disabled={isLoading}
                            >
                                {isLoading ? 'Вход...' : 'Войти'}
                            </button>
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