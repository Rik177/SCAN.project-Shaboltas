import React from "react"

import { useState } from "react";

import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

import Header from "../../Components/Header/Header";
import Footer from "../../Components/Footer/Footer";

import Select from "../../Components/Select/Select";

import s from './DataSearchPage.module.css'

const parameters = [
    'Признак максимальной полноты',
    'Упоминания в бизнес-контексте',
    'Главная роль в публикации',
    'Публикации только с риск-факторами',
    'Включать технические новости рынков',
    'Включать анонсы и календари',
    'Включать сводки новостей'
]

const tones = [
    'Любая',
    'Пример номер 1',
    'Пример номер 2'
]

const DataSearchPage: React.FC = () => {
    const [startDate, setStartDate] = useState(null);
    const [endDate, setEndDate] = useState(null);

    return (
        <div className="wrapper">
            <Header />
            <main className={ s.main }>
                <div className={`${ s.main__container } container`}>
                    <section className={ s.main__info }>
                        <h1 className={ s.main__title }>Найдите необходимые данные в пару кликов.</h1>
                        <p className={ s.main__description }>Задайте параметры поиска. Чем больше заполните, тем точнее поиск</p>
                        <form className={ `${s.main__form} ${s.form}` }>
                            <label className={ s.form__label }>
                                ИНН компании*
                                <input className={ s.form__input } type="text" placeholder="10 цифр" required />
                            </label>
                            <label className={ s.form__label }>
                                Тональность
                                <Select
                                    options={tones}
                                    placeholder='Выберите тональность'
                                />
                            </label>
                            <label className={ s.form__label }>
                                Количество документов в выдаче*
                                <input className={ s.form__input } type="text" placeholder="от 1 до 1000" required />
                            </label>
                            <label className={ s.form__label }>
                                Диапазон поиска*
                                <div className={s.form__dates}>
                                    <div><DatePicker className={ s.form__datePicker } selected={startDate} onChange={(date) => setStartDate(date)} dateFormat="dd.MM.yy" placeholderText="Дата начала"/></div>
                                    <div><DatePicker className={ s.form__datePicker } selected={endDate} onChange={(date) => setEndDate(date)} dateFormat="dd.MM.yy" placeholderText="Дата конца"/></div>
                                </div>
                                
                            </label>
                            <div className={ s.form__parameters }>
                                {parameters.map((param, i) => (
                                    <label key={i} className={ s.form__param }>
                                        <input className={ s.form__paramInput } type="checkbox" name="" id={`${i}`} />
                                        <span className={ s.form__customInput }></span>
                                        <span className={ s.form__paramText }>{param}</span>
                                    </label>
                                ))}
                            </div>
                            <section className={ s.form__bottom }>
                                <button className={ s.form__button }>Поиск</button>
                                <span className={ s.form__mark }>* Обязательные к заполнению поля</span>
                            </section>
                        </form>
                    </section>
                            <section>
                                <img src="/pictures/decorative/Document.svg" alt="" />
                                <img src="/pictures/decorative/Folders.svg" alt="" />
                                <img src="/pictures/decorative/search-decoratie.svg" alt="" />
                            </section>
                </div>
            </main>
            <Footer />
        </div>
    )
}

export default DataSearchPage;