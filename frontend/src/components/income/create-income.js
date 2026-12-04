import {AuthUtils} from "../../utils/auth-utils";

export class CreateIncome{
    constructor(openNewRoute) {

        console.log('create-income')
        this.openNewRoute = openNewRoute;
        if (!AuthUtils.getAuthInfo(AuthUtils.accessTokenKey) || !AuthUtils.getAuthInfo(AuthUtils.refreshTokenKey)) {
            return this.openNewRoute('/login');
        }
    }
}