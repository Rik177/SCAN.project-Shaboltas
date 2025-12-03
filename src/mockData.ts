export const mockAuthData = {
    isAuth: false,
    tarif: "beginner"
}

export const mockUsageData = {
    usedCompanies: 34,
    companyLimit: 100
}

export const mockUserData = {
    name: "Алексей А.",
    avatarUrl: "/pictures/user-avatar.png"
}

export const mockTarifsData = [
    {
        name: "Beginner",
        description: "Для небольшого исследования",
        picture: "/pictures/decorative/beginner-pic.svg",
        price: "799 ₽",
        discount: "1 200 ₽",
        installment: "или 150 ₽/мес. при рассрочке на 24 мес.",
        features: ["Безлимитная история запросов", "Безопасная сделка", "Поддержка 24/7"],
        color: "#FFB64F"
    },
    {
        name: "Pro",
        description: "Для HR и фрилансеров",
        picture: "/pictures/decorative/pro-pic.svg",
        price: "1 299 ₽",
        discount: "2 600 ₽",
        installment: "или 279 ₽/мес. при рассрочке на 24 мес.",
        features: ["Все пункты тарифа Beginner", "Экспорт истории", "Рекомендации по приоритетам"],
        color: "#7CE3E1"
    },
    {
        name: "Business",
        description: "Для корпоративных клиентов",
        picture: "/pictures/decorative/business-pic.svg",
        price: "2 379 ₽",
        discount: "3 700 ₽",
        features: ["Все пункты тарифа Pro", "Безлимитное количество запросов", "Приоритетная поддержка"],
        color: "#000000"
    }
]