import React from "react"

import { useState } from "react";
import { useNavigate } from "react-router-dom";

import histograms from "../../api/histogramsApi";
import type { IHistogramsRequest } from "../../types";

import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

import Header from "../../Components/Header/Header";
import Footer from "../../Components/Footer/Footer";
import Notification from "../../Components/Notification/Notification";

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
    'Положительная',
    'Отрицательная',
    'Нейтральная'
]

type FieldValues = {
    inn: string;
    documentCount: string;
    startDate: Date | null;
    endDate: Date | null;
}

type FieldKey = keyof FieldValues;

type FieldErrors = Record<FieldKey, string>;




const DataSearchPage: React.FC = () => {
    const navigate = useNavigate();
    const [startDate, setStartDate] = useState<Date | null>(null);
    const [endDate, setEndDate] = useState<Date | null>(null);
    const [inn, setInn] = useState<string>('');
    const [tonality, setTonality] = useState<string>('');
    const [documentCount, setDocumentCount] = useState<string>('');
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [fieldErrors, setFieldErrors] = useState<FieldErrors>({
        inn: '',
        documentCount: '',
        startDate: '',
        endDate: ''
    });
    const [touchedFields, setTouchedFields] = useState<Record<FieldKey, boolean>>({
        inn: false,
        documentCount: false,
        startDate: false,
        endDate: false
    });
    const [submitAttempted, setSubmitAttempted] = useState<boolean>(false);
    
    const [maxFullness, setMaxFullness] = useState<boolean>(false);
    const [inBusinessNews, setInBusinessNews] = useState<boolean>(false);
    const [onlyMainRole, setOnlyMainRole] = useState<boolean>(false);
    const [onlyWithRiskFactors, setOnlyWithRiskFactors] = useState<boolean>(false);
    const [excludeTechNews, setExcludeTechNews] = useState<boolean>(false);
    const [excludeAnnouncements, setExcludeAnnouncements] = useState<boolean>(false);
    const [excludeDigests, setExcludeDigests] = useState<boolean>(false);

    const filterGroup = {
        and: [],
        or: [],
        not: []
    }

    const validateFields = (overrides: Partial<FieldValues> = {}) => {
        const values: FieldValues = {
            inn,
            documentCount,
            startDate,
            endDate,
            ...overrides
        } as FieldValues;

        const today = new Date();
        today.setHours(23, 59, 59, 999);

        const newErrors: FieldErrors = {
            inn: '',
            documentCount: '',
            startDate: '',
            endDate: ''
        };

        const trimmedInn = values.inn.trim();
        if (!trimmedInn) {
            newErrors.inn = 'Введите корректные данные';
        } else if (!/^\d{10}$/.test(trimmedInn)) {
            newErrors.inn = 'ИНН должен содержать 10 цифр';
        }

        const trimmedDocumentCount = values.documentCount.trim();
        if (!trimmedDocumentCount) {
            newErrors.documentCount = 'Введите корректные данные';
        } else {
            const parsedCount = Number(trimmedDocumentCount);
            if (!Number.isInteger(parsedCount) || parsedCount < 1 || parsedCount > 1000) {
                newErrors.documentCount = 'Число должно быть от 1 до 1000';
            }
        }

        if (!values.startDate) {
            newErrors.startDate = 'Введите корректные данные';
        } else if (values.startDate > today) {
            newErrors.startDate = 'Дата не может быть в будущем';
        }

        if (!values.endDate) {
            newErrors.endDate = 'Введите корректные данные';
        } else if (values.endDate > today) {
            newErrors.endDate = 'Дата не может быть в будущем';
        }

        if (!newErrors.startDate && !newErrors.endDate && values.startDate && values.endDate && values.startDate > values.endDate) {
            newErrors.startDate = 'Дата начала не может быть позже даты окончания';
            newErrors.endDate = 'Дата окончания не может быть раньше даты начала';
        }

        setFieldErrors(newErrors);

        return Object.values(newErrors).every((message) => !message);
    };

    const handleBlur = (field: FieldKey) => {
        setTouchedFields((prev) => ({
            ...prev,
            [field]: true
        }));
        validateFields();
    };

    const shouldShowError = (field: FieldKey) => {
        return Boolean(fieldErrors[field]) && (touchedFields[field] || submitAttempted);
    };

    const formatDate = (date: Date | null): string => {
        if (!date) return '';
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setSubmitAttempted(true);
        setError(null);

        const isValid = validateFields();

        if (!isValid) {
            return;
        }

        setLoading(true);

        try {
            const limit = parseInt(documentCount.trim(), 10);
            const innNumber = parseInt(inn.trim(), 10);

            const requestData: IHistogramsRequest = {
                issueDateInterval: {
                    startDate: formatDate(startDate),
                    endDate: formatDate(endDate)
                },
                searchContext: {
                    targetSearchEntitiesContext: {
                        targetSearchEntities: [{
                            type: 'company',
                            sparkId: null,
                            entityId: null,
                            inn: innNumber,
                            maxFullness: maxFullness,
                            inBusinessNews: inBusinessNews || null
                        }],
                        onlyMainRole: onlyMainRole,
                        ...(tonality && tonality !== 'Любая' ? (() => {
                            const toneValue = tonality.toLowerCase().includes('положительная') ? 'positive' :
                                            tonality.toLowerCase().includes('отрицательная') ? 'negative' :
                                            tonality.toLowerCase().includes('нейтральная') ? 'neutral' : undefined;
                            return toneValue ? { tonality: toneValue } : {};
                        })() : {}),
                        onlyWithRiskFactors: onlyWithRiskFactors,
                        riskFactors: filterGroup,
                        themes: filterGroup
                    },
                    themesFilter: filterGroup
                },
                searchArea: {
                    includedSources: [],
                    excludedSources: [],
                    includedSourceGroups: [],
                    excludedSourceGroups: []
                },
                attributeFilters: {
                    excludeTechNews: excludeTechNews,
                    excludeAnnouncements: excludeAnnouncements,
                    excludeDigests: excludeDigests
                },
                similarMode: 'duplicates',
                limit: limit,
                sortType: 'issueDate',
                sortDirectionType: 'desc',
                intervalType: 'month',
                histogramTypes: ['totalDocuments', 'riskFactors']
            };

            const response = await histograms(requestData);
            
            localStorage.setItem('histogramsData', JSON.stringify(response));
            localStorage.setItem('searchParams', JSON.stringify({
                inn,
                tonality,
                documentCount: limit,
                startDate: formatDate(startDate),
                endDate: formatDate(endDate)
            }));
            localStorage.setItem('searchRequest', JSON.stringify(requestData));

            navigate('/results');
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Произошла ошибка при выполнении запроса';
            console.error('Ошибка при запросе к histograms API:', err);
            setError(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="wrapper">
            <Header />
            <main className={ s.main }>
                <div className={`${ s.main__container } container`}>
                    <section className={ s.main__info }>
                        <h1 className={ s.main__title }>Найдите необходимые данные в пару кликов.</h1>
                        <p className={ s.main__description }>Задайте параметры поиска. Чем больше заполните, тем точнее поиск</p>
                        <form className={ `${s.main__form} ${s.form}` } onSubmit={handleSubmit} noValidate>
                            <label className={ s.form__label }>
                                ИНН компании*
                                <div className={ s.form__control }>
                                    <input 
                                        className={`${ s.form__input } ${ shouldShowError('inn') ? s.form__inputError : '' }`} 
                                        type="text" 
                                        placeholder="10 цифр" 
                                        required 
                                        value={inn}
                                        onChange={(e) => {
                                            setInn(e.target.value);
                                            validateFields({ inn: e.target.value });
                                        }}
                                        onBlur={() => handleBlur('inn')}
                                        maxLength={10}
                                    />
                                    {shouldShowError('inn') && (
                                        <span className={ s.form__errorText }>{fieldErrors.inn}</span>
                                    )}
                                </div>
                            </label>
                            <label className={ s.form__label }>
                                Тональность
                                <Select
                                    options={tones}
                                    placeholder='Выберите тональность'
                                    value={tonality}
                                    onChange={setTonality}
                                />
                            </label>
                            <label className={ s.form__label }>
                                Количество документов в выдаче*
                                <div className={ s.form__control }>
                                    <input 
                                        className={`${ s.form__input } ${ shouldShowError('documentCount') ? s.form__inputError : '' }`} 
                                        type="number" 
                                        placeholder="от 1 до 1000" 
                                        required 
                                        min="1"
                                        max="1000"
                                        value={documentCount}
                                        onChange={(e) => {
                                            setDocumentCount(e.target.value);
                                            validateFields({ documentCount: e.target.value });
                                        }}
                                        onBlur={() => handleBlur('documentCount')}
                                    />
                                    {shouldShowError('documentCount') && (
                                        <span className={ s.form__errorText }>{fieldErrors.documentCount}</span>
                                    )}
                                </div>
                            </label>
                            <label className={ s.form__label }>
                                Диапазон поиска*
                                <div className={s.form__dates}>
                                    <div className={s.form__control}>
                                        <div className={s.form__datePickerWrapper}>
                                            <DatePicker 
                                                className={`${ s.form__datePicker } ${ shouldShowError('startDate') ? s.form__inputError : '' }`} 
                                                selected={startDate} 
                                                onChange={(date: Date | null) => {
                                                    setStartDate(date);
                                                    validateFields({ startDate: date });
                                                }} 
                                                onBlur={() => handleBlur('startDate')}
                                                dateFormat="dd.MM.yy" 
                                                placeholderText="Дата начала"
                                                required
                                            />
                                        </div>
                                        {shouldShowError('startDate') && (
                                            <span className={ s.form__errorText }>{fieldErrors.startDate}</span>
                                        )}
                                    </div>
                                    <div className={s.form__control}>
                                        <div className={s.form__datePickerWrapper}>
                                            <DatePicker 
                                                className={`${ s.form__datePicker } ${ shouldShowError('endDate') ? s.form__inputError : '' }`} 
                                                selected={endDate} 
                                                onChange={(date: Date | null) => {
                                                    setEndDate(date);
                                                    validateFields({ endDate: date });
                                                }} 
                                                onBlur={() => handleBlur('endDate')}
                                                dateFormat="dd.MM.yy" 
                                                placeholderText="Дата конца"
                                                required
                                            />
                                        </div>
                                        {shouldShowError('endDate') && (
                                            <span className={ s.form__errorText }>{fieldErrors.endDate}</span>
                                        )}
                                    </div>
                                </div>
                                
                            </label>
                            <div className={ s.form__parameters }>
                                <label className={ s.form__param }>
                                    <input 
                                        className={ s.form__paramInput } 
                                        type="checkbox" 
                                        checked={maxFullness}
                                        onChange={(e) => setMaxFullness(e.target.checked)}
                                    />
                                    <span className={ s.form__customInput }></span>
                                    <span className={ s.form__paramText }>{parameters[0]}</span>
                                </label>
                                <label className={ s.form__param }>
                                    <input 
                                        className={ s.form__paramInput } 
                                        type="checkbox" 
                                        checked={inBusinessNews}
                                        onChange={(e) => setInBusinessNews(e.target.checked)}
                                    />
                                    <span className={ s.form__customInput }></span>
                                    <span className={ s.form__paramText }>{parameters[1]}</span>
                                </label>
                                <label className={ s.form__param }>
                                    <input 
                                        className={ s.form__paramInput } 
                                        type="checkbox" 
                                        checked={onlyMainRole}
                                        onChange={(e) => setOnlyMainRole(e.target.checked)}
                                    />
                                    <span className={ s.form__customInput }></span>
                                    <span className={ s.form__paramText }>{parameters[2]}</span>
                                </label>
                                <label className={ s.form__param }>
                                    <input 
                                        className={ s.form__paramInput } 
                                        type="checkbox" 
                                        checked={onlyWithRiskFactors}
                                        onChange={(e) => setOnlyWithRiskFactors(e.target.checked)}
                                    />
                                    <span className={ s.form__customInput }></span>
                                    <span className={ s.form__paramText }>{parameters[3]}</span>
                                </label>
                                <label className={ s.form__param }>
                                    <input 
                                        className={ s.form__paramInput } 
                                        type="checkbox" 
                                        checked={excludeTechNews}
                                        onChange={(e) => setExcludeTechNews(e.target.checked)}
                                    />
                                    <span className={ s.form__customInput }></span>
                                    <span className={ s.form__paramText }>{parameters[4]}</span>
                                </label>
                                <label className={ s.form__param }>
                                    <input 
                                        className={ s.form__paramInput } 
                                        type="checkbox" 
                                        checked={excludeAnnouncements}
                                        onChange={(e) => setExcludeAnnouncements(e.target.checked)}
                                    />
                                    <span className={ s.form__customInput }></span>
                                    <span className={ s.form__paramText }>{parameters[5]}</span>
                                </label>
                                <label className={ s.form__param }>
                                    <input 
                                        className={ s.form__paramInput } 
                                        type="checkbox" 
                                        checked={excludeDigests}
                                        onChange={(e) => setExcludeDigests(e.target.checked)}
                                    />
                                    <span className={ s.form__customInput }></span>
                                    <span className={ s.form__paramText }>{parameters[6]}</span>
                                </label>
                            </div>
                            <section className={ s.form__bottom }>
                                <button 
                                    className={ s.form__button } 
                                    type="submit"
                                    disabled={loading}
                                >
                                    {loading ? 'Поиск...' : 'Поиск'}
                                </button>
                                <span className={ s.form__mark }>* Обязательные к заполнению поля</span>
                            </section>
                        </form>
                    </section>
                    <section className={ s.main__decorativeImages }>
                                <img className={ s.main__decorativeImage } src="/pictures/decorative/Document.svg" alt="" />
                                <img className={ s.main__decorativeImage } src="/pictures/decorative/Folders.svg" alt="" />
                                <img className={ s.main__decorativeImage } src="/pictures/decorative/search-decoratie.svg" alt="" />
                            </section>
                </div>
            </main>
            <Footer />
            {error && (
                <Notification 
                    message={error}
                    type="error"
                    onClose={() => setError(null)}
                    duration={5000}
                />
            )}
        </div>
    )
}

export default DataSearchPage;