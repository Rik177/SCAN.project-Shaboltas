import React from "react";
import styles from './HomePage.module.css';

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";

import Slider from "react-slick";

import Header from '../../Components/Header/Header';
import Footer from "../../Components/Footer/Footer";
import { mockAuthData, mockTarifsData } from "../../mockData";
import { isAuthenticated } from "../../api/authApi";

const sliderBlocks = [
    {
        icon: '/pictures/decorative/slider-block-item.svg',
        text: 'Высокая и оперативная скорость обработки заявки'
    },
    {
        icon: '/pictures/decorative/slider-block-item-2.svg',
        text: 'Огромная комплексная база данных, обеспечивающая объективный ответ на запрос'
    },
    {
        icon: '/pictures/decorative/slider-block-item-3.svg',
        text: 'Защита конфеденциальных сведений, не подлежащих разглашению по федеральному законодательству'
    },
    {
        icon: '/pictures/decorative/slider-block-item.svg',
        text: 'Высокая и оперативная скорость обработки заявки'
    },
    {
        icon: '/pictures/decorative/slider-block-item-2.svg',
        text: 'Огромная комплексная база данных, обеспечивающая объективный ответ на запрос'
    }
]

const HomePage: React.FC = () => { 
    const [isAuth, setIsAuth] = useState(false);

    useEffect(() => {
        const checkAuth = () => {
            setIsAuth(isAuthenticated());
        };

        checkAuth();

        window.addEventListener('storage', checkAuth);
        
        window.addEventListener('authStateChanged', checkAuth);

        return () => {
            window.removeEventListener('storage', checkAuth);
            window.removeEventListener('authStateChanged', checkAuth);
        };
    }, []);

    function NextArrow(props: { className?: string; style?: React.CSSProperties; onClick?: () => void }) {
    const { style, onClick } = props;
    return (
        <div
            className={styles.slider__nextArrow}
            style={{ ...style, display: "block" }}
            onClick={onClick}
        />
    );
    }

    function PrevArrow(props: { className?: string; style?: React.CSSProperties; onClick?: () => void }) {
    const { style, onClick } = props;
    return (
        <div
            className={styles.slider__prevArrow}
            style={{ ...style, display: "block"}}
            onClick={onClick}
        />
    );
    }

    const sliderSettings = {
        infinite: true,
        speed: 500,
        slidesToShow: 3,
        slidesToScroll: 1,
        nextArrow: <NextArrow />,
        prevArrow: <PrevArrow />,
        responsive: [
            {
                breakpoint: 1200,
                settings: {
                    slidesToShow: 2,
                    slidesToScroll: 1,
                }
            },
            {
                breakpoint: 768,
                settings: {
                    slidesToShow: 1,
                    slidesToScroll: 1,
                }
            }
        ]
    };

    



    return (
        <div className="wrapper">
            <Header />
            <main className={styles.main} >
                <div className={`${ styles.main__container } container`}>
                    <section className={styles.main__hero}>
                        <div className={  styles.main__heroContent }>
                            <h1 className={styles.main__title}>
                                сервис по поиску публикаций<br />о компании<br />по его ИНН
                            </h1>
                            <p className={styles.main__heroText}>
                                Комплексный анализ публикаций, получение данных в формате PDF на электронную почту.
                            </p>
                            {isAuth && (
                                <Link to='/search' className={ styles.main__requestBtn }>Запросить данные</Link>
                            )}
                        </div>
                        <img className={ styles.main__heroImage } src="/pictures/decorative/hero-image.svg" alt="" />
                    </section>
                    <section className={`${styles.main__about} ${styles.about}`}>
                        <h2 className={ styles.about__title }>Почему именно мы</h2>
                        <Slider className={ styles.slider } {...sliderSettings}>
                            {sliderBlocks.map((block, index) => (
                                <div key={`${block.text}-${index}`} className={ styles.slider__block }>
                                    <img className={ styles.slider__icon } src={ block.icon } alt="" />
                                    <p className={ styles.slider__text }>{ block.text }</p>
                                </div>
                            )) }
                        </Slider>
                        <img className={ styles.about__image } src="/pictures/decorative/about-image.svg" alt="" />
                    </section>
                    <section className={ `${styles.main__tarifs} ${styles.tarifs}`}>
                        <h2 className={styles.tarifs__title}>наши тарифы</h2>
                        <section className={styles.tarifs__articles}>
                            {mockTarifsData.map((tarif) => { 
                                const textColor = tarif.color === '#000000' ? '#FFFFFF' : '#000000';

                                return (
                                <article className={`${styles.tarifs__tarif} ${styles.tarif}`}>
                                    <section className={styles.tarif__upper} style={{ backgroundColor: tarif.color, color: textColor }}>
                                        <h3 className={styles.tarif__title}>{ tarif.name }</h3>
                                        <p className={styles.tarif__description}>{tarif.description}</p>
                                        <img className={ styles.tarif__image } src={ tarif.picture } alt="" />
                                    </section>
                                        <section className={styles.tarif__main}>
                                            {(tarif.name.toLowerCase() === mockAuthData.tarif) && isAuth ? (
                                                <div className={ styles.tarif__bage }>Текущий тариф</div>
                                            ): '' }
                                        <div className={ styles.tarif__payment }>
                                            <span className={styles.tarif__price}>{tarif.price}</span>
                                            {tarif.installment && (
                                                <p className={styles.tarif__installmentInfo}>{ tarif.installment }</p>
                                            )}
                                        </div>
                                        <div className={ styles.tarif__info }>
                                            <h4 className={ styles.tarif__infoTitle }>В тариф входит:</h4>
                                            <ul className={ styles.tarif__list }>
                                                {tarif.features.map((feature) => (
                                                    <li className={ styles.tarif__listItem }>
                                                        { feature }
                                                    </li>
                                                )) }
                                            </ul>
                                        </div>
                                        {(tarif.name.toLowerCase() === mockAuthData.tarif) && isAuth ? (
                                            <button className={ `${styles.tarif__button} ${styles.tarif__button_auth}` }>Перейти в личный кабинет</button>
                                        ): (
                                            <button className={ styles.tarif__button }>Подробнее</button>
                                        )}
                                        
                                    </section>
                                </article>
                                )
                            } 
                            ) }
                        </section>
                    </section>
                </div>
            </main>
            <Footer />
        </div>
    )
}

export default HomePage;