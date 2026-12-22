import {AuthUtils} from "../../utils/auth-utils";
import {HttpUtils} from "../../utils/http-utils";

export class Logout {
    public openNewRoute: (route: string) => void;

    constructor(openNewRoute: (route: string) => void) {

        console.log('logout')
        this.openNewRoute = openNewRoute;

        this.logout().then();

    }

    async logout(): Promise<void> {
        await HttpUtils.request('/logout', 'POST', false, {
            refreshToken: AuthUtils.getAuthInfo(AuthUtils.refreshTokenKey)
        });

        AuthUtils.removeAuthInfo();
        this.openNewRoute('/login');

    }
}

























