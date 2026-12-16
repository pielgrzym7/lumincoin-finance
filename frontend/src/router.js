import {Dashboard} from "./components/dashboard";
import {Layout} from "./components/layout.js";
import {Login} from "./components/auth/login";
import {SignUp} from "./components/auth/sign-up";
import {Logout} from "./components/auth/logout";
import {Income} from "./components/income/income";
import {CreateIncome} from "./components/income/create-income";
import {EditIncome} from "./components/income/edit-income";
// import {DeleteIncome} from "./components/income/delete-income";
import {Expenses} from "./components/expenses/expenses";
import {CreateExpenses} from "./components/expenses/create-expenses";
import {EditExpenses} from "./components/expenses/edit-expenses";
import {IncomeExpenses} from "./components/income-expenses/income-expenses";
import {CreateIncomeExpenses} from "./components/income-expenses/create-income-expenses";
import {EditIncomeExpenses} from "./components/income-expenses/edit-income-expenses";
import {CheckAuth} from "./utils/check-auth";
// import {DeleteExpenses} from "./components/expenses/delete-expenses";
// import {DeleteIncomeExpenses} from "./components/income-expenses/delete-income-expenses";


export class Router {
    constructor() {
        this.titlePageElement = document.getElementById('title-page');
        this.contentPageElement = document.getElementById('content');
        this.initEvents();

        this.routes = [
            {
                route: '/',
                title: 'Дашборд',
                filePathTemplate: '/templates/dashboard.html',
                useLayout: '/templates/layout.html', //использование универс. шаблона для всех страниц(кроме login/sign-up)
                load: () => {
                    new CheckAuth(this.openNewRoute.bind(this));
                    new Dashboard(this.openNewRoute.bind(this));
                    new Layout(this.openNewRoute.bind(this));

                },
            },
            {
                route: '/404',
                title: 'Страница не найдена',
                filePathTemplate: '/templates/404.html',
                useLayout: false
            },
            {
                route: '/login',
                title: 'Логин',
                filePathTemplate: '/templates/pages/auth/login.html',
                useLayout: false,
                load: () => {
                    new Login(this.openNewRoute.bind(this));
                },
            },
            {
                route: '/sign-up',
                title: 'Регистрация',
                filePathTemplate: '/templates/pages/auth/sign-up.html',
                useLayout: false,
                load: () => {
                    new SignUp(this.openNewRoute.bind(this));
                },
            },
            {
                route: '/logout',
                load: () => {
                    new Logout(this.openNewRoute.bind(this))
                },
            },
            {
                route: '/income',
                title: 'Доходы',
                filePathTemplate: '/templates/pages/income/income.html',
                useLayout: '/templates/layout.html',
                load: () => {
                    new CheckAuth(this.openNewRoute.bind(this));
                    new Income(this.openNewRoute.bind(this));
                    new Layout(this.openNewRoute.bind(this));

                },
            },
            {
                route: '/income/create-income', //правильный вариант роута
                title: 'Создать категорию доходов',
                filePathTemplate: '/templates/pages/income/create-income.html',
                useLayout: '/templates/layout.html',
                load: () => {
                    new CheckAuth(this.openNewRoute.bind(this));
                    new CreateIncome(this.openNewRoute.bind(this));
                    new Layout(this.openNewRoute.bind(this));

                },
            },
            {
                route: '/income/edit-income',
                title: 'Редактирование категории доходов',
                filePathTemplate: '/templates/pages/income/edit-income.html',
                useLayout: '/templates/layout.html',
                load: () => {
                    new CheckAuth(this.openNewRoute.bind(this));
                    new EditIncome(this.openNewRoute.bind(this));
                    new Layout(this.openNewRoute.bind(this));

                },
            },
            // {
            //     route: '/income/delete-income',
            //     load: () => {
            //         new DeleteIncome(this.openNewRoute.bind(this));
            //
            //     },
            // },
            {
                route: '/expenses',
                title: 'Расходы',
                filePathTemplate: '/templates/pages/expenses/expenses.html',
                useLayout: '/templates/layout.html',
                load: () => {
                    new CheckAuth(this.openNewRoute.bind(this));
                    new Expenses(this.openNewRoute.bind(this));
                    new Layout(this.openNewRoute.bind(this));

                },
            },
            {
                route: '/expenses/create-expenses',
                title: 'Создать категорию расходов',
                filePathTemplate: '/templates/pages/expenses/create-expenses.html',
                useLayout: '/templates/layout.html',
                load: () => {
                    new CheckAuth(this.openNewRoute.bind(this));
                    new CreateExpenses(this.openNewRoute.bind(this));
                    new Layout(this.openNewRoute.bind(this));

                },
            },
            {
                route: '/expenses/edit-expenses',
                title: 'Редактирование категории расходов',
                filePathTemplate: '/templates/pages/expenses/edit-expenses.html',
                useLayout: '/templates/layout.html',
                load: () => {
                    new CheckAuth(this.openNewRoute.bind(this));
                    new EditExpenses(this.openNewRoute.bind(this));
                    new Layout(this.openNewRoute.bind(this));

                },
            },
            // {
            //     route: '/expenses/delete-expenses',
            //     load: () => {
            //         new DeleteExpenses(this.openNewRoute.bind(this));
            //
            //     },
            // },
            {
                route: '/income-expenses/income-expenses',
                title: 'Доходы и Расходы',
                filePathTemplate: '/templates/pages/income-expenses/income-expenses.html',
                useLayout: '/templates/layout.html',
                load: () => {
                    new CheckAuth(this.openNewRoute.bind(this));
                    new IncomeExpenses(this.openNewRoute.bind(this));
                    new Layout(this.openNewRoute.bind(this));

                },
            },
            {
                route: '/income-expenses/create-income-expenses',
                title: 'Создание доходов и расходов',
                filePathTemplate: '/templates/pages/income-expenses/create-income-expenses.html',
                useLayout: '/templates/layout.html',
                load: () => {
                    new CheckAuth(this.openNewRoute.bind(this));
                    new CreateIncomeExpenses(this.openNewRoute.bind(this));
                    new Layout(this.openNewRoute.bind(this));

                },
            },
            {
                route: '/income-expenses/edit-income-expenses',
                title: 'Редактирование доходов и расходов',
                filePathTemplate: '/templates/pages/income-expenses/edit-income-expenses.html',
                useLayout: '/templates/layout.html',
                load: () => {
                    new CheckAuth(this.openNewRoute.bind(this));
                    new EditIncomeExpenses(this.openNewRoute.bind(this));
                    new Layout(this.openNewRoute.bind(this));

                },
            },
            // {
            //     route: '/income-expenses/delete-income-expenses',
            //     load: () => {
            //         new DeleteIncomeExpenses(this.openNewRoute.bind(this));
            //
            //     },
            // },

        ]
    }

    initEvents() {
        window.addEventListener('DOMContentLoaded', this.activateRoute.bind(this)); //ф-ция сработает  когда пользователь впервые вошел на стр
        window.addEventListener('popstate', this.activateRoute.bind(this)); //когда пользователь уже на стр и переходит по страницам нашего веб-прил
        document.addEventListener('click', this.clickHandler.bind(this));
    }

    async openNewRoute(url) {
        history.pushState({}, '', url);
        await this.activateRoute();
    }

    async clickHandler(event) {

        let element = null;
        if (event.target.nodeName === 'A') {
            element = event.target;
        } else if (event.target.parentNode.nodeName === 'A') {
            element = event.target.parentNode;
        }

        if (element) {
            event.preventDefault();

            const url = element.href.replace(window.location.origin, '')
            if (!url || element.href === '/#' || url.startsWith('javascript:void(0);')) {
                return;
            }

            await this.openNewRoute(url);
        }


    }

    async activateRoute() {
        const urlRoute = window.location.pathname;
        const newRoute = this.routes.find(item => item.route === urlRoute);

        if (!newRoute) {
            history.pushState({}, '', '/404');
            return this.activateRoute();
        }
        if (newRoute.title === undefined || !newRoute.title) {
            history.pushState({}, '', '/404');
        }
        if (newRoute.title) {
            this.titlePageElement.innerText = newRoute.title + ' | LuminCoin Finance';
        }


        if (newRoute.filePathTemplate) {
            let contentBlock = this.contentPageElement;
            if (newRoute.useLayout) {
                //рендер лояута в #content, и в лояут filePathTemplate
                this.contentPageElement.innerHTML = await fetch(newRoute.useLayout).then(response => response.text());
                contentBlock = document.getElementById('main-content'); //.content-layout
            }
            contentBlock.innerHTML = await fetch(newRoute.filePathTemplate).then(response => response.text());

        }


        if (newRoute.load && typeof newRoute.load === 'function') {
            newRoute.load();
        }


        if (newRoute) {

        } else {
            console.log('нет стр')
            history.pushState({}, '', '/404');
            // await this.activateRoute();

        }
    }

}