import { DEMO } from '../demo/flag';
import AboutMe from "../components/AboutMe";
import CategoryConstructor from "../components/admin/constructors/CategoryConstructor";
import FilterConstructor from "../components/admin/constructors/FilterConstructor";
import IngredientConstructor from "../components/admin/constructors/IngredientConstructor";
import OptionConstructor from "../components/admin/constructors/OptionConstructor";
import ProductConstructor from "../components/admin/constructors/ProductConstructor";
import SectionConstructor from "../components/admin/constructors/SectionConstructor";
import SizeConstructor from "../components/admin/constructors/SizeConstructor";
import OrderManagement from "../components/admin/OrderManagement";
import AdminPanel from "../components/admin/AdminPanel";
import Catalog from "../components/catalog/Catalog";
import Profile from "../components/Profile";

export const ORDER_STATUSES = {
    CREATED: 'Created',
    VIEWED: 'Viewed',
    AGREED: 'Agreed',
    PAYED: 'Payed',
    IN_WORK: 'InWork',
    READY: 'Ready',
    IN_DELIVERY: 'InDelivery',
    HAND_OVER: 'HandOver',
    FINISHED: 'Finished',
    HAS_PROBLEM: 'HasProblem',
    PROBLEM_SOLVED: 'ProblemSolved',
    CANCELED_BY_USER: 'CanceledByUser',
    CANCELED_BY_ADMIN: 'CanceledByAdmin'
};

export const ORDER_STATUS_GROUPS = {
    NEW: [ORDER_STATUSES.CREATED],
    CANCELED: [ORDER_STATUSES.CANCELED_BY_USER, ORDER_STATUSES.CANCELED_BY_ADMIN],
    AWAITING: [ORDER_STATUSES.VIEWED, ORDER_STATUSES.HAS_PROBLEM, ORDER_STATUSES.IN_DELIVERY],
    IN_PROCESS: [ORDER_STATUSES.VIEWED, ORDER_STATUSES.AGREED, ORDER_STATUSES.PAYED, ORDER_STATUSES.IN_WORK, ORDER_STATUSES.READY, ORDER_STATUSES.PROBLEM_SOLVED],
    COMPLETED: [ORDER_STATUSES.HAND_OVER, ORDER_STATUSES.FINISHED]
};

const allNavItems = [
    { tKey: 'catalog', path: '/catalog', page: Catalog },
    { tKey: 'aboutMe', path: '/about', page: AboutMe },
    { tKey: 'sections', path: '/sections', page: null },
    { tKey: 'policy', path: '/policy', page: null },
    { tKey: 'adminPanel', path: '/admin*', page: AdminPanel },
    { tKey: 'profile', path: '/profile', page: Profile },
];

// Demo only: hide the unfinished placeholder entries (no page behind them).
export const navItems = DEMO ? allNavItems.filter((i) => i.page) : allNavItems;

export const adminNavItems = [
    {
        title: 'Заказы',
        path: '/orders',
        constructor: OrderManagement,
        columns: [
            "id",
            "customer",
            "phone",
            "date",
            "total",
            "status"
        ],
        deletable: false
    },
    {
        title: 'Разделы',
        path: '/sections',
        constructor: SectionConstructor,
        columns: [
            "id",
            "title_de",
            "title_ru",
            "description_de",
            "description_ru",
            "image",
            "isActive"
        ],
        deletable: false
    },
    {
        title: 'Категории',
        path: '/categories',
        constructor: CategoryConstructor,
        columns: [
            "id",
            "sectionid",
            "title_de",
            "title_ru",
            "description_de",
            "description_ru",
            "image",
            "isActive"
        ],
        deletable: false
    },
    {
        title: 'Продукты',
        path: '/products',
        constructor: ProductConstructor,
        columns: [
            "id",
            "categoryid",
            "title_de",
            "title_ru",
            "description_de",
            "description_ru",
            "isActive"
        ],
        deletable: false
    },
    {
        title: 'Опции',
        path: '/options',
        constructor: OptionConstructor,
        columns: [
            "id",
            "title_de",
            "title_ru",
            "description_de",
            "description_ru",
            "image",
            "sizeId",
            "price",
            "isActive"
        ],
        deletable: false
    },
    {
        title: 'Размеры',
        path: '/sizes',
        constructor: SizeConstructor,
        columns: [
            "id",
            "title_de",
            "title_ru",
            "mass",
            "diameter",
            "persons"
        ],
        deletable: null
    },
    {
        title: 'Фильтры',
        path: '/filters',
        constructor: FilterConstructor,
        columns: [
            "id",
            "title_de",
            "title_ru"
        ],
        deletable: true
    },
    {
        title: 'Начинки',
        path: '/ingredients',
        constructor: IngredientConstructor,
        columns: [
            "id",
            "sizeid",
            "title_de",
            "title_ru",
            "description_de",
            "description_ru",
            "image_de",
            "image_ru"
        ],
        deletable: null
    },
]