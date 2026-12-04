import {AuthUtils} from "../../utils/auth-utils";

export class CreateExpenses{
    constructor(openNewRoute) {

        console.log('create-expenses')

        this.openNewRoute = openNewRoute;

        if (!AuthUtils.getAuthInfo(AuthUtils.accessTokenKey) || !AuthUtils.getAuthInfo(AuthUtils.refreshTokenKey)) {
            return this.openNewRoute('/login');
        }
    }
}