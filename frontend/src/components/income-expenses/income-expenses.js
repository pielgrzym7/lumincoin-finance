import {HttpUtils} from "../../utils/http-utils";
import {AuthUtils} from "../../utils/auth-utils";

export class IncomeExpenses {
    constructor(openNewRoute) {

        console.log('income-expenses')
        this.openNewRoute = openNewRoute;
        if (!AuthUtils.getAuthInfo(AuthUtils.accessTokenKey) || !AuthUtils.getAuthInfo(AuthUtils.refreshTokenKey)) {
            return this.openNewRoute('/login');
        }
        // this.getIncomeExpenses().then();
    }

    // async getIncomeExpenses() {
    //     const result = await HttpUtils.request('/operations?period=all')
    //     if (result.redirect) {
    //         return this.openNewRoute(result.redirect);
    //     }
    //     // const result = await response.json();
    //     if (result.error || !result.response || (result.response && result.response.error)) {
    //         // return alert('Возникла ошибка при запросе Доходов и Расходов. Обратитесь в поддержку!');
    //     }
    //     this.showRecords(result.response); //всн доходы и расходы
    // }
    //
    // showRecords(allRecords) {
    //     console.log(allRecords)
    // }
}