import {AuthUtils} from "../../utils/auth-utils";

export class Expenses {
    constructor(openNewRoute) {

        console.log('expenses')
        this.openNewRoute = openNewRoute;
        if (!AuthUtils.getAuthInfo(AuthUtils.accessTokenKey) || !AuthUtils.getAuthInfo(AuthUtils.refreshTokenKey)) {
            return this.openNewRoute('/login');
        }
    }
}