import { useState, useEffect } from "react";
import Header from "../../Components/Header/Header";
import Footer from "../../Components/Footer/Footer";
import type { 
    IHistogramsResponse, 
    IHistogramItem, 
    IHistogramPoint,
    IHistogramsRequest,
    IObjectSearchRequest,
    ScanDoc,
    DocumentResponseItem
} from "../../types";
import objectsearch from "../../api/objectsearchApi";
import documents from "../../api/documentsApi";

import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";

import s from './SearchResultsPage.module.css'

import Slider from "react-slick";

interface SliderBlock {
    date: string;
    total: string;
    risk: string;
}


const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}.${month}.${year}`;
};


const transformHistogramData = (response: IHistogramsResponse | null): SliderBlock[] => {
    if (!response || !response.data || response.data.length === 0) {
        return [];
    }


    const totalDocumentsHistogram = response.data.find(
        (item: IHistogramItem) => item.histogramType === 'totalDocuments'
    );
    const riskFactorsHistogram = response.data.find(
        (item: IHistogramItem) => item.histogramType === 'riskFactors'
    );

    if (!totalDocumentsHistogram || !totalDocumentsHistogram.data) {
        return [];
    }


    const riskMap = new Map<string, number>();
    if (riskFactorsHistogram && riskFactorsHistogram.data) {
        riskFactorsHistogram.data.forEach((point: IHistogramPoint) => {
            riskMap.set(point.date, point.value);
        });
    }


    const sliderBlocks: SliderBlock[] = totalDocumentsHistogram.data.map((point: IHistogramPoint) => ({
        date: formatDate(point.date),
        total: point.value.toString(),
        risk: (riskMap.get(point.date) || 0).toString()
    }));

    return sliderBlocks;
};

const calculateTotalDocuments = (response: IHistogramsResponse | null): number => {
    if (!response || !response.data) {
        return 0;
    }

    const totalDocumentsHistogram = response.data.find(
        (item: IHistogramItem) => item.histogramType === 'totalDocuments'
    );

    if (!totalDocumentsHistogram || !totalDocumentsHistogram.data) {
        return 0;
    }

    return totalDocumentsHistogram.data.reduce((sum, point) => sum + point.value, 0);
};

const extractTextFromMarkup = (markup: string): string => {
    if (!markup) return '';
    
    try {
        const tempDiv = document.createElement('div');
        const decodedMarkup = markup
            .replace(/&nbsp;/g, ' ')
            .replace(/&amp;/g, '&')
            .replace(/&lt;/g, '<')
            .replace(/&gt;/g, '>')
            .replace(/&quot;/g, '"')
            .replace(/&apos;/g, "'")
            .replace(/&#39;/g, "'")
            .replace(/&#8217;/g, "'")
            .replace(/&#8211;/g, '–')
            .replace(/&#8212;/g, '—')
            .replace(/&mdash;/g, '—')
            .replace(/&ndash;/g, '–');
        
        tempDiv.innerHTML = decodedMarkup;
        
        let text = tempDiv.textContent || tempDiv.innerText || '';
        
        if (!text || text.trim().length === 0) {
            text = decodedMarkup
                .replace(/<br\s*\/?>/gi, ' ')
                .replace(/<[^>]*>/g, ' ')
                .replace(/\s+/g, ' ')
                .trim();
        } else {
            text = text
                .replace(/\s+/g, ' ')
                .trim();
        }
        
        return text;
    } catch (error) {
        console.error('Ошибка при извлечении текста из markup:', error);
        return markup
            .replace(/<br\s*\/?>/gi, ' ')
            .replace(/<[^>]*>/g, ' ')
            .replace(/&nbsp;/g, ' ')
            .replace(/&amp;/g, '&')
            .replace(/&lt;/g, '<')
            .replace(/&gt;/g, '>')
            .replace(/&quot;/g, '"')
            .replace(/&apos;/g, "'")
            .replace(/&#39;/g, "'")
            .replace(/\s+/g, ' ')
            .trim();
    }
};

const extractImageFromMarkup = (markup: string, docId?: string): string | null => {
    if (!markup) {
        return null;
    }
    
    try {

        const decodedMarkup = markup
            .replace(/&lt;/g, '<')
            .replace(/&gt;/g, '>')
            .replace(/&quot;/g, '"')
            .replace(/&apos;/g, "'")
            .replace(/&amp;/g, '&');
        
        const patterns = [
            /<img[^>]+src\s*=\s*["']([^"']+)["']/i,
            /<img[^>]+src\s*=\s*([^\s>]+)/i,
            /<img[^>]*src\s*=\s*["']?([^"'\s>]+)["']?/i,
            /src\s*=\s*["']([^"']*storage\.scan-interfax\.ru[^"']*)["']/i,
            /src\s*=\s*["']([^"']*\.(jpg|jpeg|png|gif|webp|svg|bmp|JPG|JPEG|PNG|GIF))["']?/i
        ];
        
        for (let i = 0; i < patterns.length; i++) {
            const pattern = patterns[i];
            const match = decodedMarkup.match(pattern);
            if (match && match[1]) {
                let imageUrl = match[1].trim();
                
                imageUrl = imageUrl.replace(/["']+$/, '');
                
                if (imageUrl.startsWith('//')) {
                    imageUrl = 'https:' + imageUrl;
                }
                
                try {
                    if (imageUrl.includes('%')) {
                        imageUrl = decodeURIComponent(imageUrl);
                    }
                } catch (e) {
                    console.error(e);
                    try {
                        imageUrl = imageUrl.replace(/%([0-9A-F]{2})/gi, (_match, hex) => {
                            return String.fromCharCode(parseInt(hex, 16));
                        });
                    } catch (e2) {
                        console.error(e2)
                    }
                }
                
                return imageUrl;
            }
        }
        
        try {
            const tempDiv = document.createElement('div');
            tempDiv.innerHTML = decodedMarkup;
            const imgElement = tempDiv.querySelector('img');
            
            if (imgElement) {
                let imageUrl = imgElement.src || 
                            imgElement.getAttribute('src') || 
                            imgElement.getAttribute('data-src');
                
                if (imageUrl && imageUrl !== '') {
                    if (imageUrl.startsWith('//')) {
                        imageUrl = 'https:' + imageUrl;
                    }
                    
                    try {
                        if (imageUrl.includes('%')) {
                            imageUrl = decodeURIComponent(imageUrl);
                        }
                    } catch (e) {
                        console.error(e)
                    }
                    
                    return imageUrl;
                }
            }
        } catch (domError) {
            console.error(domError)
        }
        
        return null;
    } catch (error) {
        console.error(`[${docId || 'unknown'}] Ошибка при извлечении изображения из markup:`, error);
        return null;
    }
};



const SearchResultsPage: React.FC = () => {
    const [sliderBlocks, setSliderBlocks] = useState<SliderBlock[]>([]);
    const [totalDocuments, setTotalDocuments] = useState<number>(0);
    const [documentsList, setDocumentsList] = useState<ScanDoc[]>([]);
    const [allDocumentIds, setAllDocumentIds] = useState<string[]>([]);
    const [loadingDocuments, setLoadingDocuments] = useState<boolean>(false);
    const [loadingMoreDocuments, setLoadingMoreDocuments] = useState<boolean>(false);
    const [errorDocuments, setErrorDocuments] = useState<string | null>(null);
    const [loadedDocumentsCount, setLoadedDocumentsCount] = useState<number>(0);
    const [isSummaryLoading, setIsSummaryLoading] = useState<boolean>(true);
    const [summaryError, setSummaryError] = useState<string | null>(null);

    useEffect(() => {
        const savedData = localStorage.getItem('histogramsData');
        if (savedData) {
            try {
                const parsedData: IHistogramsResponse = JSON.parse(savedData);
                const transformedBlocks = transformHistogramData(parsedData);
                setSliderBlocks(transformedBlocks);
                const total = calculateTotalDocuments(parsedData);
                setTotalDocuments(total);
                setSummaryError(null);
            } catch (error) {
                console.error('Ошибка при парсинге данных из localStorage:', error);
                setSummaryError('Не удалось загрузить общую сводку');
                setSliderBlocks([]);
                setTotalDocuments(0);
            } finally {
                setIsSummaryLoading(false);
            }
        } else {
            setIsSummaryLoading(false);
        }

        const loadInitialDocuments = async () => {
            const savedRequest = localStorage.getItem('searchRequest');
            if (!savedRequest) {
                console.warn('Запрос поиска не найден в localStorage');
                return;
            }

            try {
                setLoadingDocuments(true);
                setErrorDocuments(null);

                const requestData: IHistogramsRequest = JSON.parse(savedRequest);
                const objectSearchRequest: IObjectSearchRequest = {
                    ...requestData,
                    histogramTypes: []
                };


                const searchResponse = await objectsearch(objectSearchRequest);
                
                if (!searchResponse.items || searchResponse.items.length === 0) {
                    setLoadingDocuments(false);
                    return;
                }

                const documentIds = searchResponse.items.map(item => item.encodedId);

                setAllDocumentIds(documentIds);


                const initialBatchSize = 10;
                const initialBatch = documentIds.slice(0, initialBatchSize);

                const documentsResponse = await documents({ ids: initialBatch });
                const loadedDocs: ScanDoc[] = [];
                
                documentsResponse.forEach((item: DocumentResponseItem) => {
                    if (item.ok) {
                        loadedDocs.push(item.ok);
                    } else if (item.fail) {
                        console.warn('Ошибка загрузки документа:', item.fail.errorMessage);
                    }
                });


                setDocumentsList(loadedDocs);
                setLoadedDocumentsCount(loadedDocs.length);
            } catch (error) {
                const errorMessage = error instanceof Error ? error.message : 'Произошла ошибка при загрузке документов';
                console.error('Ошибка при загрузке документов:', error);
                setErrorDocuments(errorMessage);
            } finally {
                setLoadingDocuments(false);
            }
        };

        loadInitialDocuments();
    }, []);

    function NextArrow(props: { className?: string; style?: React.CSSProperties; onClick?: () => void }) {
        const { className, style, onClick } = props;
        const isDisabled = className?.includes('slick-disabled');
        return (
            <div
                className={`${s.slider__nextArrow} ${!isDisabled ? s.slider__nextArrow_active : ''}`}
                style={{ ...style, display: "block" }}
                onClick={onClick}
            />
        );
    }

    function PrevArrow(props: { className?: string; style?: React.CSSProperties; onClick?: () => void }) {
        const { className, style, onClick } = props;
        const isDisabled = className?.includes('slick-disabled');
        return (
            <div
                className={`${s.slider__prevArrow} ${!isDisabled ? s.slider__prevArrow_active : ''}`}
                style={{ ...style, display: "block"}}
                onClick={onClick}
            />
        );
    }

    const loadMoreDocuments = async () => {
        if (loadingMoreDocuments || loadedDocumentsCount >= allDocumentIds.length) {
            return;
        }

        try {
            setLoadingMoreDocuments(true);
            const nextBatchSize = 10;
            const startIndex = loadedDocumentsCount;
            const endIndex = Math.min(startIndex + nextBatchSize, allDocumentIds.length);
            const nextBatch = allDocumentIds.slice(startIndex, endIndex);
            

            
            const documentsResponse = await documents({ ids: nextBatch });
            const newDocs: ScanDoc[] = [];
            
            documentsResponse.forEach((item: DocumentResponseItem) => {
                if (item.ok) {
                    newDocs.push(item.ok);
                } else if (item.fail) {
                    console.warn('Ошибка загрузки документа:', item.fail.errorMessage);
                }
            });

            setDocumentsList(prev => [...prev, ...newDocs]);
            setLoadedDocumentsCount(prev => prev + newDocs.length);

        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Произошла ошибка при загрузке документов';
            console.error('Ошибка при загрузке документов:', error);
            setErrorDocuments(errorMessage);
        } finally {
            setLoadingMoreDocuments(false);
        }
    };

    const sliderSettings = {
        infinite: false,
        speed: 500,
        slidesToShow: 8,
        slidesToScroll: 3,
        nextArrow: <NextArrow />,
        prevArrow: <PrevArrow />,
        responsive: [
            {
                breakpoint: 1200,
                settings: {
                    slidesToShow: 3,
                    slidesToScroll: 2,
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

    const renderSliderRowNames = () => (
        <section className={ s.main__rowNames }>
            <div className={ s.main__rowName }>Период</div>
            <div className={ s.main__rowName }>Всего</div>
            <div className={ s.main__rowName }>Риски</div>
        </section>
    );


    return (
        <div className="wrapper">
            <Header />
            <main>
                <div className={`${s.main__container} container`}>
                    <section className={s.main__upper}>
                        <div>
                            <h1 className={ s.main__title }>Ищем. Скоро будут результаты</h1>
                            <p className={s.main__text}>Поиск может занять некоторое время, просим сохранять терпение.</p>
                        </div>
                        <img className={ s.main__decorative } src="/pictures/decorative/results-decorative.png" alt="" />
                    </section>
                    <section className={ s.main__data }>
                        <h2 className={ s.main__dataTitle }>Общая сводка</h2>
                        <p className={ s.main__count }>
                            Найдено {totalDocuments.toLocaleString('ru-RU')} {totalDocuments === 1 ? 'вариант' : totalDocuments < 5 ? 'варианта' : 'вариантов'}
                        </p>
                        {isSummaryLoading? (
                            <div className={`${s.slider} ${s.main__slider}`}>
                                <div className={s.slider__loader}>
                                    {renderSliderRowNames()}
                                    <div className={s.slider__loaderContent}>
                                        <img className={s.slider__spinner} aria-label="Загрузка данных" src="/pictures/spinner.svg" />
                                        <p className={s.slider__loaderText}>Загружаем данные</p>
                                    </div>
                                </div>
                            </div>
                        ) : sliderBlocks.length > 0 ? (
                                <div className={ s.main__info }>
                                    {renderSliderRowNames()}
                                    <Slider className={`${s.slider} ${s.main__slider}`} {...sliderSettings}>
                                        {sliderBlocks.map((block: SliderBlock, index: number) => (
                                            <div key={index} className={ s.slider__block }>
                                                <span className={ s.slider__blockItem }>{ block.date }</span>
                                                <span className={ s.slider__blockItem }>{ block.total }</span>
                                                <span className={ s.slider__blockItem }>{ block.risk }</span>
                                            </div>
                                        )) }
                                    </Slider>
                                </div>
                        ) : summaryError ? (
                            <p className={s.main__error}>{summaryError}</p>
                        ) : (
                            <p>Данные не найдены</p>
                        )}
                    </section>
                    <section className={s.main__documents}>
                        <h2 className={ s.main__documentsTitle }>Список документов</h2>
                        {loadingDocuments && (
                            <p>Загрузка документов...</p>
                        )}
                        {errorDocuments && (
                            <p style={{ color: 'red' }}>Ошибка: {errorDocuments}</p>
                        )}
                        {!loadingDocuments && !errorDocuments && documentsList.length === 0 && (
                            <p>Документы не найдены</p>
                        )}
                        {!loadingDocuments && documentsList.length > 0 && (
                            <>
                                <div className={s.main__articles}>
                                    {documentsList.map((doc, index) => {
                                        const contentText = extractTextFromMarkup(doc.content.markup);

                                        let imageUrl = extractImageFromMarkup(doc.content.markup, doc.id || `doc-${index}`);
                                        if (!imageUrl && doc.title.markup) {
                                            imageUrl = extractImageFromMarkup(doc.title.markup, doc.id || `doc-${index}-title`);
                                        }
                                        const isTechNews = doc.attributes?.isTechNews === true;
                                        const isAnnouncement = doc.attributes?.isAnnouncement === true;
                                        const isDigest = doc.attributes?.isDigest === true;
                                        
                                        return (
                                            <article key={doc.id || index} className={s.article}>
                                                <div className={s.article__header}>
                                                    <div className={s.article__meta}>
                                                        <span className={s.article__date}>
                                                            {formatDate(doc.issueDate)}
                                                        </span>
                                                        <span className={s.article__source}>
                                                            {doc.source.name}
                                                        </span>
                                                    </div>
                                                </div>
                                                <h3 className={s.article__title}>
                                                    {doc.title.text}
                                                </h3>
                                                {(isTechNews || isAnnouncement || isDigest) && (
                                                    <div className={s.article__tags}>
                                                        {isTechNews && (
                                                            <span className={s.article__tag}>
                                                                Технические новости
                                                            </span>
                                                        )}
                                                        {isAnnouncement && (
                                                            <span className={s.article__tag}>
                                                                Анонсы и события
                                                            </span>
                                                        )}
                                                        {isDigest && (
                                                            <span className={s.article__tag}>
                                                                Сводки новостей
                                                            </span>
                                                        )}
                                                    </div>
                                                )}
                                                {imageUrl && (
                                                    <div className={s.article__image}>
                                                        <img 
                                                            src={imageUrl} 
                                                            alt={doc.title.text}
                                                            onError={(e) => {
                                                                console.error('Ошибка загрузки изображения:', imageUrl);
                                                                (e.target as HTMLImageElement).style.display = 'none';
                                                            }}
                                                        />
                                                    </div>
                                                )}
                                                <div className={s.article__summary}>
                                                    {contentText ? (
                                                        <p>{contentText.substring(0, 800)}{contentText.length > 800 ? '...' : ''}</p>
                                                    ) : (
                                                        <p>{doc.title.text}</p>
                                                    )}
                                                </div>
                                                <div className={s.article__footer}>
                                                    <a 
                                                        href={doc.url} 
                                                        target="_blank" 
                                                        rel="noopener noreferrer"
                                                        className={s.article__link}
                                                    >
                                                        Читать в источнике
                                                    </a>
                                                    <span className={s.article__wordCount}>
                                                        {doc.attributes.wordCount.toLocaleString('ru-RU')} {doc.attributes.wordCount === 1 ? 'слово' : doc.attributes.wordCount < 5 ? 'слова' : 'слов'}
                                                    </span>
                                                </div>
                                            </article>
                                        );
                                    })}
                                </div>
                                {loadedDocumentsCount < allDocumentIds.length && (
                                    <button 
                                        className={s.main__showMoreButton}
                                        onClick={loadMoreDocuments}
                                        disabled={loadingMoreDocuments}
                                    >
                                        {loadingMoreDocuments ? 'Загрузка...' : 'Показать еще'}
                                    </button>
                                )}
                            </>
                        )}
                    </section>
                </div>
            </main>
            <Footer />
        </div>
    )
}

export default SearchResultsPage;