import React from "react";
import styles from './HomePage.module.css';

import Header from '../../Components/Header/Header';
import { mockAuthData } from "../../mockData";

const HomePage: React.FC = () => { 
    return (
        <>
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
                            {mockAuthData.isAuth && (
                                <button className={ styles.main__requestBtn }>Запросить данные</button>
                            )}
                        </div>
                        
                    </section>
                    
                </div>
            </main>
            
        </>
    )
}

export default HomePage;