import {HttpUtils} from "../../utils/http-utils";
import {AuthUtils} from "../../utils/auth-utils";

export class Income {
    constructor(openNewRoute) {
        console.log('income')
        this.openNewRoute = openNewRoute;
        this.getAllIncomes().then();

    }

    async getAllIncomes() {
        // const newTokens = AuthUtils.updateRefreshToken();
        // if (newTokens) {
            const result = await HttpUtils.request('/categories/income')
            if (result.redirect) {
                return this.openNewRoute(result.redirect)
            }
            // const result = await response.json();
            if (result.error || !result.response || (result.response && result.response.error)) {
                return alert('Возникла ошибка при запросе Категории Доходов!');
            }

            this.showRecords(result.response);
        }
        // else {
        //    return alert('токенов нет')
        // }
    // }


    showRecords(incomes) {
        console.log(incomes)
    }
}


