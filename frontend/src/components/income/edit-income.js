import {AuthUtils} from "../../utils/auth-utils";

export class EditIncome{
    constructor(openNewRoute) {

        console.log('edit-income')
        this.openNewRoute = openNewRoute;
        if (!AuthUtils.getAuthInfo(AuthUtils.accessTokenKey) || !AuthUtils.getAuthInfo(AuthUtils.refreshTokenKey)) {
            return this.openNewRoute('/login');
        }
    }
}