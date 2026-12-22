import {AuthUtils} from "../utils/auth-utils";
import {HttpUtils} from "../utils/http-utils";
import {BalanceResponseType} from "../types/balance-response.type";
import {ResultResponseType} from "../types/result-response.type";

export class Layout {

    public openNewRoute: (route: string) => void;
    balance: HTMLElement | null = <HTMLElement>document.getElementById('dashboard-balance-p');
    userName: HTMLElement | null = <HTMLElement>document.getElementById("user");

    constructor(openNewRoute: (route: string) => void) {
        this.openNewRoute = openNewRoute;
        // AuthUtils.removeAuthInfo();
        // const hasAccess: boolean = AuthUtils.getAuthInfo(AuthUtils.accessTokenKey) === null && AuthUtils.getAuthInfo(AuthUtils.accessTokenKey) === undefined;
        // const hasRefresh: boolean = AuthUtils.getAuthInfo(AuthUtils.refreshTokenKey) === null && AuthUtils.getAuthInfo(AuthUtils.refreshTokenKey) === undefined;
        // if (hasAccess || hasRefresh) {
        //     this.openNewRoute('/login');
        //     return;
        // }

        if (AuthUtils.getAuthInfo(AuthUtils.userInfoTokenKey)) {
            this.getUserInfo();
        }
        this.getBalance().then();


        const path: string = window.location.pathname;
        const toggle: HTMLElement | null = document.getElementById('category-button');
        const collapse: HTMLElement | null = document.getElementById('category-collapse');
        const arrow: HTMLElement | null = toggle?.querySelector('.fa-chevron-right') ?? null;

        // Ссылки главная/доходы&расходы
        document.querySelectorAll('.nav-item.nav-style > .nav-link, #category-collapse .nav-link, #category-collapse .list-group-item').forEach(link => {
            const href: string | null = link.getAttribute('href');
            if (href && href !== 'javascript:void(0);' && (path === href || path.startsWith(href + '/'))) {
                link.classList.add('active');
            } else {
                link.classList.remove('active');
            }
        });

        //"категории"
        const subActive: Element | null = collapse?.querySelector('.list-group-item.active') ?? null;
        if (subActive && toggle && collapse) {
            toggle.style.borderRadius = '5px 5px 0 0 ';
            collapse.classList.add('show');
            collapse.style.color = 'white';
            toggle.classList.add('active');
            toggle.classList.remove('collapsed');
            if (arrow) {
                arrow.style.transform = 'rotate(90deg)';
            }

        }

        if (subActive || toggle?.classList.contains('active')) {
            document.querySelectorAll('.nav-item.nav-style > .nav-link').forEach(link => {
                if (link.id !== 'category-button') link.classList.remove('active');
            });
        }

        //скругление нижнего бордера у "категории" и подменюшки "категории"
        collapse?.addEventListener('show.bs.collapse', () => {
            if (toggle && collapse) {
                toggle.classList.add('active-sublink');
                collapse.classList.add('active');
                toggle.style.borderRadius = '5px 5px 0 0';
            }
        });

        collapse?.addEventListener('hide.bs.collapse', () => {
            if (toggle && !collapse.querySelector('.list-group-item.active')) {
                toggle.classList.remove('active');
                toggle.style.borderRadius = '5px 5px 5px 5px ';
            } else {
                if (toggle) {
                    toggle.style.borderRadius = '5px 5px 5px 5px ';
                }
            }
        });

        //когда "категории" и подменюшки активны, "главная/доходы и расходы" нет.
        toggle?.addEventListener('click', () => {
            document.querySelectorAll('.nav-item.nav-style > .nav-link').forEach(link => {
                if (link.id !== 'category-button') link.classList.remove('active');
            });
            toggle.classList.add('active');
            if (arrow) arrow.style.transform = arrow.style.transform === 'rotate(90deg)' ? '' : 'rotate(90deg)';
        });
    }

    private getUserInfo(): void {
        const info = AuthUtils.getAuthInfo(AuthUtils.userInfoTokenKey);
        if (typeof info === 'string') {
            const userInfo = JSON.parse(info) as { name?: string; lastName?: string };
            const userName: string | undefined = userInfo.name;
            const userLastName: string | undefined = userInfo.lastName;

            if (userName && userLastName && this.userName) {
                this.userName.innerText = `${userName} ${userLastName}`


            }
        }
    }

    private async getBalance(): Promise<void> {
        const resultBalance: ResultResponseType<BalanceResponseType> | null = await HttpUtils.request('/balance');
        console.log(resultBalance);
        if (resultBalance === null) {
            if (this.balance !== null) {
                this.balance.innerText = 'Неизвестно';
            }
            alert('Ошибка при получении баланса. Обратитесь в поддержку!');
            return;
        }

        if (resultBalance.redirect !== undefined && resultBalance.redirect !== null && resultBalance.redirect !== '') {
            this.openNewRoute(resultBalance.redirect);
            return;
        }

        if (resultBalance.response === null || resultBalance.response === undefined) {
            if (this.balance !== null) {
                this.balance.innerText = 'Неизвестно';
            }
            alert('Ошибка при получении баланса. Обратитесь в поддержку!');
            return;
        }

        if (this.balance !== null) {
            this.balance.innerText = resultBalance.response.balance + ' $ ';
        }
    }
}







