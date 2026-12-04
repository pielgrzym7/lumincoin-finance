import {AuthUtils} from "../../utils/auth-utils";

export class EditExpenses{
    constructor(openNewRoute) {

        console.log('edit-expenses')
        this.openNewRoute = openNewRoute;

        if (!AuthUtils.getAuthInfo(AuthUtils.accessTokenKey) || !AuthUtils.getAuthInfo(AuthUtils.refreshTokenKey)) {
            return this.openNewRoute('/login');
        }
    }
}