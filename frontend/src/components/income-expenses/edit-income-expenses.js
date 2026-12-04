import {AuthUtils} from "../../utils/auth-utils";

export class EditIncomeExpenses{
    constructor(openNewRoute) {

        console.log('edit-income-expenses')
        this.openNewRoute = openNewRoute;
        if (!AuthUtils.getAuthInfo(AuthUtils.accessTokenKey) || !AuthUtils.getAuthInfo(AuthUtils.refreshTokenKey)) {
            return this.openNewRoute('/login');
        }

    }
}