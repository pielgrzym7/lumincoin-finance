import {AuthUtils} from "../utils/auth-utils";
import {HttpUtils} from "../utils/http-utils";

export class Layout {

    constructor(openNewRoute) {
        this.openNewRoute = openNewRoute;
        this.balance = document.getElementById('dashboard-balance-p');
        this.userName = document.getElementById("user");
        if (AuthUtils.getAuthInfo(AuthUtils.userInfoTokenKey)) {
            this.getUserInfo();
            // this.getBalance().then();
        }
        // this.getBalance().then();


        const path = window.location.pathname;
        const toggle = document.getElementById('category-button');
        const collapse = document.getElementById('category-collapse');
        const arrow = toggle.querySelector('.fa-chevron-right');

        // Ссылки главная/доходы&расходы
        document.querySelectorAll('.nav-item.nav-style > .nav-link, #category-collapse .nav-link, #category-collapse .list-group-item').forEach(link => {
            const href = link.getAttribute('href');
            if (href && href !== 'javascript:void(0);' && (path === href || path.startsWith(href + '/'))) {
                link.classList.add('active');
            } else {
                link.classList.remove('active');
            }
        });

        //подменюшки "категории"
        const subActive = collapse.querySelector('.list-group-item.active');
        if (subActive) {
            toggle.style.borderRadius = '5px 5px 0 0 ';
            collapse.classList.add('show');
            collapse.style.color = 'white';
            toggle.classList.add('active');
            toggle.classList.remove('collapsed');
            if (arrow) arrow.style.transform = 'rotate(90deg)';

        }

        if (subActive || toggle.classList.contains('active')) {
            document.querySelectorAll('.nav-item.nav-style > .nav-link').forEach(link => {
                if (link.id !== 'category-button') link.classList.remove('active');
            });
        }

        //скругление нижнего бордера у "категории" и подменю
        collapse.addEventListener('show.bs.collapse', () => {
            toggle.classList.add('active-sublink');
            collapse.classList.add('active');
            collapse.style.color = 'pink';
            toggle.style.outline = '1px solid var(--bs-primary)';
            toggle.style.borderRadius = '5px 5px 0 0';
        });

        collapse.addEventListener('hide.bs.collapse', () => {
            if (!collapse.querySelector('.list-group-item.active')) {
                toggle.classList.remove('active');
                toggle.style.borderRadius = '5px 5px 5px 5px ';
            } else {
                toggle.style.borderRadius = '5px 5px 5px 5px ';
            }
        });


        //когда "категории" и подменюшки активны, "главная/доходы и расходы" нет.
        toggle.addEventListener('click', () => {
            document.querySelectorAll('.nav-item.nav-style > .nav-link').forEach(link => {
                if (link.id !== 'category-button') link.classList.remove('active');
            });
            toggle.classList.add('active');
            if (arrow.style.transform === 'rotate(90deg)') {
                arrow.style.transform = '';
            } else {
                arrow.style.transform = 'rotate(90deg)';
            }

        });
    }

    getUserInfo() {
        let userInfo = JSON.parse(AuthUtils.getAuthInfo(AuthUtils.userInfoTokenKey));
        let userName = userInfo.name;
        let userLastName = userInfo.lastName;
        if (userName && userLastName) {
            this.userName.innerText = `${userName} ${userLastName}`
        }
    }

    // async getBalance() {
    //     await AuthUtils.getAuthInfo(AuthUtils.accessTokenKey);
    //     await AuthUtils.getAuthInfo(AuthUtils.refreshTokenKey);
    //      await AuthUtils.updateRefreshToken();
    //     const resultBalance = await HttpUtils.request('/balance');
    //     console.log(resultBalance)
    //     if (resultBalance.error || !resultBalance.response) {
    //         // this.balance.innerText = 'Неизвестно';
    //         console.log(resultBalance)
    //         // alert('Ошибка при получении баланса. Обратитесь в поддержку!')
    //         return;
    //     }
    //     if (resultBalance) {
    //         const result = await resultBalance.json();
    //         this.balance.innerText = result.balance;
    //     }
    //
    // }


}



