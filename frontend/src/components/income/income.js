import {AuthUtils} from "../../utils/auth-utils";

export class Income{
    constructor(openNewRoute) {
        console.log('income')
        this.openNewRoute = openNewRoute;
        if (!AuthUtils.getAuthInfo(AuthUtils.accessTokenKey) || !AuthUtils.getAuthInfo(AuthUtils.refreshTokenKey)) {
            return this.openNewRoute('/login');
        }
    }
}