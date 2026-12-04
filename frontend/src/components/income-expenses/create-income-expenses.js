import {AuthUtils} from "../../utils/auth-utils";

export class CreateIncomeExpenses{
    constructor(openNewRoute) {

        console.log('create-income-expenses')
        this.openNewRoute = openNewRoute;
        if (!AuthUtils.getAuthInfo(AuthUtils.accessTokenKey) || !AuthUtils.getAuthInfo(AuthUtils.refreshTokenKey)) {
            return this.openNewRoute('/login');
        }
    }
}